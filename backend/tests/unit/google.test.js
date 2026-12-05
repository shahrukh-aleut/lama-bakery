const mockVerifyIdToken = jest.fn();

jest.mock("firebase-admin/app", () => ({
  getApps: () => [{}],
  initializeApp: jest.fn(),
}));
jest.mock("firebase-admin/auth", () => ({
  getAuth: () => ({ verifyIdToken: mockVerifyIdToken }),
}));

process.env.FIREBASE_PROJECT_ID = "test-project";
const { verifyGoogleToken } = require("../../src/services/google.service");

const googlePayload = (overrides = {}) => ({
  uid: "firebase-uid",
  email: "john@gmail.com",
  email_verified: true,
  name: "John Doe",
  firebase: { sign_in_provider: "google.com", identities: { "google.com": ["google-123"] } },
  ...overrides,
});

describe("Firebase Google token", () => {
  it("returns the Google profile for a valid token", async () => {
    mockVerifyIdToken.mockResolvedValue(googlePayload());
    await expect(verifyGoogleToken("token")).resolves.toMatchObject({
      googleId: "google-123",
      email: "john@gmail.com",
      name: "John Doe",
    });
  });

  it("rejects a token Firebase cannot verify", async () => {
    mockVerifyIdToken.mockRejectedValue(new Error("bad signature"));
    await expect(verifyGoogleToken("token")).rejects.toMatchObject({ statusCode: 401 });
  });

  it("rejects other Firebase sign-in providers", async () => {
    mockVerifyIdToken.mockResolvedValue(
      googlePayload({ firebase: { sign_in_provider: "password", identities: {} } })
    );
    await expect(verifyGoogleToken("token")).rejects.toMatchObject({ statusCode: 401 });
  });

  it("rejects an unverified email", async () => {
    mockVerifyIdToken.mockResolvedValue(googlePayload({ email_verified: false }));
    await expect(verifyGoogleToken("token")).rejects.toMatchObject({ statusCode: 401 });
  });
});
