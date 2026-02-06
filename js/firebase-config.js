// Firebase 설정
const firebaseConfig = {
  apiKey: "AIzaSyAF7YPiWX5-WTI_LKTyygIEaHgMdUMlWB8",
  authDomain: "tat-together.firebaseapp.com",
  databaseURL: "https://tat-together-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "tat-together",
  storageBucket: "tat-together.firebasestorage.app",
  messagingSenderId: "942468544353",
  appId: "1:942468544353:web:4d41fa5e0b559c9c32f720"
};

// Firebase 초기화
firebase.initializeApp(firebaseConfig);

// Realtime Database 참조
const database = firebase.database();
