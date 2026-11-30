import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBXYnKqj8N6obhq5iUdRUx6AiYdFY_OrKg",
  authDomain: "week14-expense-log-auth.firebaseapp.com",
  projectId: "week14-expense-log-auth",
  storageBucket: "week14-expense-log-auth.firebasestorage.app",
  messagingSenderId: "574239185121",
  appId: "1:574239185121:web:5814f9f91d45b542f03fa0",
  measurementId: "G-QTX4KQJYYN",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);