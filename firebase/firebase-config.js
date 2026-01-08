// Firebase Configuration
const firebaseConfig = {
    apiKey: "AIzaSyCdME3Nmf7BOW-15xQm1nqGCYE1KpvUsSA",
    authDomain: "resultsystem-54370.firebaseapp.com",
    databaseURL: "https://resultsystem-54370-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "resultsystem-54370",
    storageBucket: "resultsystem-54370.firebasestorage.app",
    messagingSenderId: "824092258308",
    appId: "1:824092258308:web:fd4db93f85e617a2c24551",
    measurementId: "G-JXGQFG1H86"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Note: Replace the above configuration with your actual Firebase project details
// To get this config:
// 1. Go to Firebase Console (https://console.firebase.google.com/)
// 2. Create a new project or select existing one
// 3. Enable Realtime Database
// 4. Go to Project Settings > General > Your apps > Web app
// 5. Copy the firebaseConfig object
