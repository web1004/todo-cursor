import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJC_8wUcNMU-3BWKTxuhUI4jFvxjOe4WM",
  authDomain: "todo-cursor-688a8.firebaseapp.com",
  projectId: "todo-cursor-688a8",
  storageBucket: "todo-cursor-688a8.firebasestorage.app",
  messagingSenderId: "876243492956",
  appId: "1:876243492956:web:88622f51bcf744f53a4699",
  databaseURL: "https://todo-cursor-688a8-default-rtdb.firebaseio.com/",
};

export const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
