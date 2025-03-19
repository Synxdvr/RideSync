import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyAcwzl6B8Je8KP0cWPtNnNZlKFYF-tRgPc",
  authDomain: "ridesync-453412.firebaseapp.com",
  databaseURL:
    "https://ridesync-453412-default-rtdb.asia-southeast2.firebasedatabase.app/",
  projectId: "ridesync-453412",
  storageBucket: "ridesync-453412.firebasestorage.app",
  messagingSenderId: "857386528383",
  appId: "1:857386528383:android:710998cc73f485cf89194a",
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const database = getDatabase(app);

export { database };
