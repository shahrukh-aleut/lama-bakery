import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";

// Firebase web config is public by design. Access is controlled by the
// authorized domains list in the Firebase console and by the backend.
const firebaseConfig = {
  apiKey: "AIzaSyDSCpmt21c-tFSMUSNxtwGEh3d9BlblCFI",
  authDomain: "lama-bakery.firebaseapp.com",
  projectId: "lama-bakery",
  storageBucket: "lama-bakery.firebasestorage.app",
  messagingSenderId: "56300659137",
  appId: "1:56300659137:web:cce5bf204d15423cd90f40",
  measurementId: "G-0701L509VS",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Firebase uses the OAuth client configured in the console, so none is set here.
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export { auth, googleProvider, signInWithPopup, signOut };
export default app;
