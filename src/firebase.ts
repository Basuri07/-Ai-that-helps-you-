import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCW0F0JtTdSZs_8twDUowIB5iOXwFQPGqI",
  authDomain: "windy-signer-474w7.firebaseapp.com",
  projectId: "windy-signer-474w7",
  storageBucket: "windy-signer-474w7.firebasestorage.app",
  messagingSenderId: "498789310252",
  appId: "1:498789310252:web:de618df6a71a9b7c589689"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// In Firebase v9+, custom database ID is passed as the second argument to getFirestore
export const db = getFirestore(app, "ai-studio-clutchai-1544d215-c8e2-4682-992a-6599f50ed814");
