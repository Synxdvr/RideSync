import { firebase } from "@react-native-firebase/app";
import auth from "@react-native-firebase/auth";

if (!firebase.apps.length) {
  firebase.initializeApp({
    apiKey: "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY",
    authDomain: "ridesync-f5397.firebaseapp.com",
    projectId: "ridesync-f5397",
    storageBucket: "ridesync-f5397.appspot.com",
    messagingSenderId: "841794754183",
    appId: "1:841794754183:android:a463c55993224466894a22",
  });
}

export { auth };
