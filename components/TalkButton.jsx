import React, { useState, useEffect, useContext } from "react";
import { View, Pressable, ActivityIndicator, LogBox } from "react-native";
import Voice from "@react-native-voice/voice";
import { database } from "../lib/firebase"; // Adjust the path to match your file structure
import { ref, push, onChildAdded } from "firebase/database";
import { useRoute } from "@react-navigation/native";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import * as Speech from "expo-speech";
import auth from "@react-native-firebase/auth";

// Ignore specific warning message
LogBox.ignoreLogs([
  "new NativeEventEmitter() was called with a non-null argument without the required `removeListeners` method.",
  "new NativeEventEmitter() was called with a non-null argument without the required `addListener` method.",
]);

export default function TalkButton() {
  const route = useRoute();
  const { groupId } = route.params || {};

  const [isCapturing, setIsCapturing] = useState(false);
  const [voiceText, setVoiceText] = useState("");
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    // Add event listeners
    Voice.onSpeechStart = onSpeechStart;
    Voice.onSpeechEnd = onSpeechEnd;
    Voice.onSpeechResults = onSpeechResults;

    // Clean up event listeners
    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  useEffect(() => {
    const currentUser = auth().currentUser;

    if (groupId && currentUser) {
      const voiceTextsRef = ref(database, `groupChats/${groupId}/voiceTexts`);

      const unsubscribe = onChildAdded(voiceTextsRef, (snapshot) => {
        const data = snapshot.val();
        const messageTime = new Date(data.timestamp);
        const currentTime = new Date();
        const timeDifference = (currentTime - messageTime) / 60000; // Difference in minutes

        if (
          data &&
          data.text &&
          timeDifference <= 0.01 &&
          data.userId !== currentUser.uid
        ) {
          handleTranslateToSpeech(data.text);
        }
      });

      return () => unsubscribe();
    } else {
      console.warn("Group ID or current user is missing.");
    }
  }, [groupId]);

  const onSpeechStart = (e) => {
    console.log("onSpeechStart:", e);
  };

  const onSpeechEnd = (e) => {
    console.log("onSpeechEnd:", e);
    setIsCapturing(false);
    setIsListening(false);
  };

  const onSpeechResults = async (e) => {
    console.log("onSpeechResults:", e);
    const result = e.value[0]; // Get the recognized text
    setVoiceText(result);

    try {
      // Ensure `groupId` is available and valid
      if (!groupId) {
        throw new Error("Group ID is not defined.");
      }

      // Reference to the specific group's voiceTexts in Firebase
      const voiceTextsRef = ref(database, `groupChats/${groupId}/voiceTexts`);
      await push(voiceTextsRef, {
        text: result,
        userId: auth().currentUser.uid,
        timestamp: Date.now(),
      });

      console.log("Text saved to Firebase:", result);
    } catch (error) {
      console.error("Error saving to Firebase:", error);
    }
  };

  const startListening = async () => {
    try {
      setIsCapturing(true);
      setIsListening(true);
      setVoiceText("");
      await Voice.start("en-US"); // Start listening in English
    } catch (error) {
      console.error("Error starting voice recognition:", error);
    }
  };

  const stopListening = async () => {
    try {
      setIsCapturing(false);
      setIsListening(false);
      await Voice.stop(); // Stop listening
    } catch (error) {
      console.error("Error stopping voice recognition:", error);
    }
  };

  const handleTranslateToSpeech = (text) => {
    if (text) {
      Speech.speak(text, {
        onDone: () => console.log("Speech done"),
        onError: (error) => console.error("Speech error", error),
      });
    } else {
      console.warn("No text available to translate to speech.");
    }
  };

  return (
    <View>
      <Pressable
        onLongPress={startListening}
        onPressOut={stopListening}
        className="p-2.5 px-3.5 ml-2 rounded-full bg-primary"
      >
        <FontAwesome
          name={isListening ? "microphone" : "microphone-slash"}
          size={22}
          color="white"
        />
      </Pressable>
    </View>
  );
}
