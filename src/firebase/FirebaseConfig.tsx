// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyBp5RbuJy75SvlpqYp8kV39YpJZTtN1sRE",
    authDomain: "navbharat-khadi.firebaseapp.com",
    projectId: "navbharat-khadi",
    storageBucket: "navbharat-khadi.firebasestorage.app",
    messagingSenderId: "1003683575185",
    appId: "1:1003683575185:web:76afe55f0f226cdb6bd630",
    measurementId: "G-0Z8Z2KSW70"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const fireDB = getFirestore(app);
const analytics = getAnalytics(app);

export {fireDB, auth, analytics};