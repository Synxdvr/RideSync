import { initializeApp, getApps } from "firebase/app";
import { getDatabase, ref, set, push } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyCqdMsduX1ksoAAF0BnpJIC6oX7ic5vqwc",
  authDomain: "ridesync-f8670.firebaseapp.com",
  databaseURL: "https://ridesync-f8670-default-rtdb.asia-southeast1.firebasedatabase.app/",
  projectId: "ridesync-f8670",
  storageBucket: "ridesync-f8670.firebasestorage.app",
  messagingSenderId: "583115777421",
  appId: "1:583115777421:android:bdf40e49e67169d857c9c4",
};

let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const database = getDatabase(app);

export { database };
