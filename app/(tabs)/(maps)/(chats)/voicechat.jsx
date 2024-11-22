import React, { useRef, useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Alert,
  PermissionsAndroid,
  Platform,
} from "react-native";
import { ref, push, update, onValue, get, set } from "firebase/database";
import { database } from "../../../../lib/firebase";
import {
  RTCPeerConnection,
  RTCSessionDescription,
  mediaDevices,
} from "react-native-webrtc";
import { useRoute } from "@react-navigation/native";
import auth from "@react-native-firebase/auth";

const VoiceChat = () => {
  const [isVoiceChatActive, setIsVoiceChatActive] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [isLobby, setIsLobby] = useState(false);
  const route = useRoute();
  const localStreamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const { groupId } = route.params || {};
  const userId = auth().currentUser?.uid;

  useEffect(() => {
    if (isLobby) {
      console.log("Listening for participant updates...");
      const voiceChatRef = ref(
        database,
        `groupChats/${groupId}/voiceChat/participants`
      );

      const unsubscribe = onValue(voiceChatRef, (snapshot) => {
        const data = snapshot.val() || [];
        console.log("Participants updated:", data);
        setParticipants(data);
      });

      return () => {
        console.log("Unsubscribing from participant updates...");
        unsubscribe();
      };
    }
  }, [isLobby]);

  const requestAudioPermission = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
          {
            title: "Audio Permission",
            message: "This app needs access to your microphone for voice chat.",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn("Error requesting audio permission:", err);
        return false;
      }
    }
    return true;
  };

  const servers = {
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  };

  const cleanupConnections = () => {
    console.log("Cleaning up WebRTC connections...");
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
  };

  const startVoiceChat = async () => {
    try {
      console.log("Requesting audio permission...");
      const hasPermission = await requestAudioPermission();
      if (!hasPermission) {
        console.log("Audio permission denied.");
        Alert.alert(
          "Permission Denied",
          "Microphone access is required to start a voice chat."
        );
        return;
      }
      console.log("Audio permission granted.");

      console.log("Checking if a voice chat already exists...");
      const voiceChatRef = ref(database, `groupChats/${groupId}/voiceChat`);
      const snapshot = await get(voiceChatRef);

      if (snapshot.exists()) {
        console.log("Voice chat already exists in this group.");
        Alert.alert("Error", "A voice chat is already active in this group.");
        return;
      }
      console.log("No existing voice chat found. Proceeding to create one.");

      console.log("Getting user media (microphone)...");
      const localStream = await mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = localStream;
      console.log("Local audio stream obtained:", localStream);

      console.log("Initializing RTCPeerConnection...");
      const peerConnection = new RTCPeerConnection(servers);
      peerConnectionRef.current = peerConnection;

      console.log("Adding local stream tracks to RTCPeerConnection...");
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
        console.log("Track added:", track);
      });

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("New ICE candidate generated:", event.candidate);
          push(ref(voiceChatRef, "iceCandidates"), event.candidate.toJSON());
        } else {
          console.log("ICE candidate gathering completed.");
        }
      };

      console.log("Creating offer SDP...");
      const offer = await peerConnection.createOffer();
      console.log("Offer SDP created:", offer);

      console.log("Setting local description with the offer...");
      await peerConnection.setLocalDescription(offer);
      console.log("Local description set successfully.");

      console.log("Saving voice chat to Firebase...");
      await set(voiceChatRef, {
        offer: {
          type: offer.type,
          sdp: offer.sdp,
        },
        participants: [userId],
      });
      console.log("Voice chat saved to Firebase successfully.");

      console.log("Setting up listener for remote answer...");
      onValue(ref(voiceChatRef, "answer"), async (snapshot) => {
        const answer = snapshot.val();
        if (answer) {
          console.log("Remote answer received:", answer);
          await peerConnection.setRemoteDescription(
            new RTCSessionDescription(answer)
          );
          console.log("Remote description set successfully with the answer.");
        }
      });

      console.log("Voice chat successfully created. Navigating to lobby...");
      setParticipants([userId]); // Initialize with the creator
      setIsLobby(true);
      setIsVoiceChatActive(true);
    } catch (error) {
      console.error("Error starting voice chat:", error);
      Alert.alert("Error", "Unable to start voice chat.");
    }
  };

  const joinVoiceChat = async () => {
    try {
      console.log("Requesting audio permission...");
      const hasPermission = await requestAudioPermission();
      if (!hasPermission) {
        console.log("Audio permission denied.");
        Alert.alert(
          "Permission Denied",
          "Microphone access is required to join a voice chat."
        );
        return;
      }

      console.log("Fetching voice chat data from Firebase...");
      const voiceChatRef = ref(database, `groupChats/${groupId}/voiceChat`);
      const snapshot = await get(voiceChatRef);
      const data = snapshot.val();

      if (!data || !data.offer) {
        console.log("No active voice chat found.");
        Alert.alert("Error", "No active voice chat to join.");
        return;
      }

      const currentParticipants = data.participants || [];
      console.log("Current participants:", currentParticipants);

      if (!currentParticipants.includes(userId)) {
        console.log("User not found in participants. Adding them...");
        await update(voiceChatRef, {
          participants: [...currentParticipants, userId],
        });
      } else {
        console.log("User already in participants. Proceeding to join...");
      }

      console.log("Getting local audio stream...");
      const localStream = await mediaDevices.getUserMedia({ audio: true });
      localStreamRef.current = localStream;

      console.log("Initializing RTCPeerConnection...");
      const peerConnection = new RTCPeerConnection(servers);
      peerConnectionRef.current = peerConnection;

      console.log("Adding local stream tracks to RTCPeerConnection...");
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
        console.log("Track added:", track);
      });

      peerConnection.onicecandidate = (event) => {
        if (event.candidate) {
          console.log("New ICE candidate generated:", event.candidate);
          push(ref(voiceChatRef, "iceCandidates"), event.candidate.toJSON());
        } else {
          console.log("ICE candidate gathering completed.");
        }
      };

      peerConnection.ontrack = (event) => {
        console.log("Remote track received:", event.track);
        const remoteStream = new MediaStream();
        remoteStream.addTrack(event.track);
        console.log("Remote stream created:", remoteStream);

        // Play remote audio
        const audioElement = new Audio();
        audioElement.srcObject = remoteStream;
        audioElement.play();
        console.log("Remote audio is playing.");
      };

      console.log("Setting remote description with the offer...");
      const remoteOffer = new RTCSessionDescription(data.offer);
      await peerConnection.setRemoteDescription(remoteOffer);

      console.log("Creating answer SDP...");
      const answer = await peerConnection.createAnswer();
      console.log("Answer SDP created:", answer);

      console.log("Setting local description with the answer...");
      await peerConnection.setLocalDescription(answer);

      console.log("Saving answer SDP to Firebase...");
      await update(voiceChatRef, {
        answer: {
          type: answer.type,
          sdp: answer.sdp,
        },
      });

      console.log("Voice chat joined successfully. Navigating to lobby...");
      setParticipants(
        currentParticipants.includes(userId)
          ? currentParticipants
          : [...currentParticipants, userId]
      );
      setIsLobby(true);
      setIsVoiceChatActive(true);
    } catch (error) {
      console.error("Error joining voice chat:", error);
      Alert.alert("Error", "Unable to join voice chat.");
    }
  };

  const leaveVoiceChat = async () => {
    try {
      console.log("Leaving voice chat...");
      const voiceChatRef = ref(database, `groupChats/${groupId}/voiceChat`);
      const snapshot = await get(voiceChatRef);
      const data = snapshot.val();

      if (data && data.participants) {
        const updatedParticipants = data.participants.filter(
          (id) => id !== userId
        );
        console.log("Updated participants after leaving:", updatedParticipants);

        await update(voiceChatRef, { participants: updatedParticipants });

        if (updatedParticipants.length === 0) {
          console.log("No participants remaining. Deleting voice chat...");
          await set(voiceChatRef, null);
        }
      }

      cleanupConnections();
      setIsLobby(false);
      setIsVoiceChatActive(false);
      Alert.alert("Voice Chat", "You have left the voice chat.");
    } catch (error) {
      console.error("Error leaving voice chat:", error);
      Alert.alert("Error", "Unable to leave voice chat.");
    }
  };

  const renderLobby = () => (
    <View className="flex-1 p-4 bg-gray-100">
      <Text className="text-lg font-bold mb-4">Voice Chat Lobby</Text>
      <Text className="mb-2">Active Participants:</Text>
      <FlatList
        data={participants}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item }) => <Text>{item}</Text>}
      />
      <TouchableOpacity
        onPress={leaveVoiceChat}
        className="p-4 mt-4 rounded bg-red-600"
      >
        <Text className="text-white font-bold">Leave Voice Chat</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLobby) {
    return renderLobby();
  }

  return (
    <View className="flex-1 items-center justify-center p-4 bg-gray-100">
      <Text className="text-lg font-bold mb-4">Voice Chat</Text>
      <TouchableOpacity
        onPress={startVoiceChat}
        className="p-4 mb-4 rounded bg-primary"
      >
        <Text className="text-white font-bold">Create Voice Chat</Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={joinVoiceChat}
        className="p-4 rounded bg-primary"
      >
        <Text className="text-white font-bold">Join Voice Chat</Text>
      </TouchableOpacity>
    </View>
  );
};

export default VoiceChat;
