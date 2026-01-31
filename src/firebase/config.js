import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCX4NmoTsfsKcjHmmxhifSxe_8bsemC9Fg",
  authDomain: "dev-tracking-1e925.firebaseapp.com",
  projectId: "dev-tracking-1e925",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
