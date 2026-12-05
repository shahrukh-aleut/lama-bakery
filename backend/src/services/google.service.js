const db = require("../models");
const ApiError = require("../utils/ApiError");
const logger = require("../utils/logger");
const { generateToken } = require("../utils/generateToken");
const { safeUser } = require("./auth.service");

// Checking an ID token needs only the project id, not a service account key.
const firebaseAuth = () => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  if (!projectId) throw ApiError.internal("Google login is not configured");
  // Firebase is large: loaded at the first Google sign-in, not at server start
  const { initializeApp, getApps } = require("firebase-admin/app");
  const { getAuth } = require("firebase-admin/auth");
  const app = getApps()[0] || initializeApp({ projectId });
  return getAuth(app);
};

// Verifies the Firebase ID token the website receives after the Google popup.
const verifyGoogleToken = async (idToken) => {
  const auth = firebaseAuth();
  let payload;
  try {
    payload = await auth.verifyIdToken(idToken);
  } catch (err) {
    logger.warn(`Firebase token rejected: ${err.code || err.message}`);
    throw ApiError.unauthorized("Invalid Google token");
  }
  // Other Firebase sign-in methods in the same project must not be accepted here.
  if (payload.firebase?.sign_in_provider !== "google.com") {
    throw ApiError.unauthorized("Please sign in with Google");
  }
  if (!payload.email || !payload.email_verified) {
    throw ApiError.unauthorized("Google account email is not verified");
  }
  return {
    googleId: payload.firebase.identities?.["google.com"]?.[0] || payload.uid,
    email: payload.email,
    name: payload.name || payload.email.split("@")[0],
    picture: payload.picture,
  };
};

const googleLogin = async ({ idToken }) => {
  const profile = await verifyGoogleToken(idToken);

  const email = profile.email.toLowerCase();
  const assertCustomer = (found) => {
    if (found.role !== "CUSTOMER") {
      throw ApiError.forbidden("Admin accounts must use the admin login");
    }
  };

  let user = await db.User.findOne({ where: { googleId: profile.googleId } });
  if (user) assertCustomer(user);
  if (!user) {
    user = await db.User.findOne({ where: { email } });
    if (user) {
      assertCustomer(user);
      user.googleId = profile.googleId;
      if (!user.emailVerified) user.emailVerified = true;
      if (!user.profileImage && profile.picture) user.profileImage = profile.picture;
      await user.save();
    }
  }

  if (!user) {
    user = await db.User.create({
      name: profile.name,
      email,
      googleId: profile.googleId,
      profileImage: profile.picture || null,
      role: "CUSTOMER",
      status: "ACTIVE",
      emailVerified: true,
    });
  }

  if (user.status !== "ACTIVE") {
    throw ApiError.forbidden("Account is not active");
  }

  return { user: safeUser(user), token: generateToken(user) };
};

module.exports = { googleLogin, verifyGoogleToken };