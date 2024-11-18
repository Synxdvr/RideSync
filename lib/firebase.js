import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY",
  authDomain: "ridesync-f5397.firebaseapp.com",
  databaseURL: "https://ridesync-f5397.asia-southeast1.firebasedatabase.app/",
  projectId: "ridesync-f5397",
  storageBucket: "ridesync-f5397.appspot.com",
  messagingSenderId: "841794754183",
  appId: "1:841794754183:android:a463c55993224466894a22",
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const database = getDatabase(app);

export { database };
