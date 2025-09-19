// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAZBj1ODcf-uxk9QyInmOD9XRM4TAQb9lc",
  authDomain: "circleup-511cf.firebaseapp.com",
  projectId: "circleup-511cf",
  storageBucket: "circleup-511cf.firebasestorage.app",
  messagingSenderId: "732845313480",
  appId: "1:732845313480:web:eac665ebc1ca03039644fd"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app)
export const db = getFirestore(app)