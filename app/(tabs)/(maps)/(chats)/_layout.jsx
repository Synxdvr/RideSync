import { Stack } from "expo-router";
import { useContext, useState } from "react";
import {
  TouchableOpacity,
  View,
  Alert,
  Modal,
  TextInput,
  Button,
  Text,
} from "react-native";
import { ref, get, set } from "firebase/database";
import Ionicons from "@expo/vector-icons/Ionicons";
import { DarkModeContext } from "../../../../context/Darkmode";
import { useNavigation } from "expo-router";
import * as Clipboard from "expo-clipboard";
import auth from "@react-native-firebase/auth";
import { database } from "../../../../lib/firebase";

const ChatLayout = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [groupIdToShow, setGroupIdToShow] = useState("");

  const joinChat = async () => {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.error("No authenticated user found");
      return;
    }

    if (!inviteCode) {
      Alert.alert("Error", "Please enter an invite code.");
      return;
    }

    try {
      const groupChatRef = ref(database, `groupChats/${inviteCode}`);

      // Check if the group chat exists
      const group = await get(groupChatRef);
      if (!group.exists()) {
        Alert.alert("Error", "Invalid invite code. Group chat does not exist.");
        return;
      }
      //fetch members
      const membersRef = ref(database, `groupChats/${inviteCode}/members`);
      const snapshot = await get(membersRef);
      let currentMembers = snapshot.val();

      if (!Array.isArray(currentMembers)) {
        currentMembers = [];
      }

      // Check if the group chat already has 10 members
      if (currentMembers.length >= 10) {
        Alert.alert("Error", "The group chat is full. Cannot join.");
        return;
      }

      // Check if the user is already a member
      if (!currentMembers.includes(userId)) {
        // Add the user to the group chat
        currentMembers.push(userId);

        await set(membersRef, currentMembers);

        setModalVisible(false);
        setInviteCode("");
        Alert.alert("Success", "You have joined the chat!");
      } else {
        Alert.alert("Info", "You are already a member of this chat.");
      }
    } catch (error) {
      console.error("Error joining chat: ", error);
      Alert.alert("Error", "Failed to join the chat.");
    }
  };

  const showInviteCode = async (groupId) => {
    if (!groupId || groupId === "Unknown ID") {
      setGroupIdToShow("Invalid group ID.");
    } else {
      await Clipboard.setStringAsync(groupId);
      setGroupIdToShow(
        `The invite code is: ${groupId}\n\nThe code has been copied to your clipboard.`
      );
    }
    setInviteModalVisible(true);
  };

  return (
    <>
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: darkMode ? "#0D0D0D" : "white",
          },
          headerTintColor: darkMode ? "white" : "black",
          headerTitleStyle: {
            color: darkMode ? "lightblue" : "black",
            textAlign: "center",
            fontSize: 26,
          },
          headerTitleAlign: "center",
          headerLeft: ({ canGoBack }) =>
            canGoBack ? (
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <View
                  style={{
                    backgroundColor: "#0997C2",
                    borderRadius: 20,
                    padding: 5,
                    marginLeft: 10,
                  }}
                >
                  <Ionicons name="chevron-back" size={24} color="white" />
                </View>
              </TouchableOpacity>
            ) : null,
        }}
      >
        <Stack.Screen
          name="voicechat"
          options={{
            headerTitle: "Voice Chat",
            headerTitleAlign: "center",
          }}
        />
        <Stack.Screen
          name="chatscreen"
          options={{
            title: "Messages",
            headerRight: () => (
              <TouchableOpacity
                onPress={() => setModalVisible(true)}
                style={{
                  marginRight: 15,
                  backgroundColor: "#0997C2",
                  borderRadius: 20,
                  padding: 5,
                }}
              >
                <Ionicons name="add" size={24} color="white" />
              </TouchableOpacity>
            ),
          }}
        />
        <Stack.Screen
          name="chatpage"
          options={({ route }) => ({
            title: route.params?.groupName || "Message",
            headerRight: () => (
              <TouchableOpacity
                onPress={() =>
                  showInviteCode(route.params?.groupId || "Unknown ID")
                }
                style={{
                  marginRight: 15,
                  backgroundColor: darkMode ? "#0D0D0D" : "#0997C2",
                  borderRadius: 20,
                  padding: 5,
                }}
              >
                <Ionicons name="key" size={24} color="white" />
              </TouchableOpacity>
            ),
          })}
        />
      </Stack>

      {/* Join Chat Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
          <View className="bg-white p-6 rounded-lg shadow-lg w-80">
            <Text className="text-lg font-bold mb-4">Join Chat</Text>
            <TextInput
              placeholder="Enter invite code"
              value={inviteCode}
              onChangeText={setInviteCode}
              className="border border-gray-300 rounded-lg p-4 mb-4"
            />
            <TouchableOpacity
              onPress={joinChat}
              className="bg-[#0883AA] p-2 rounded-md mb-2"
            >
              <Text className="text-white text-center">Join</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setModalVisible(false)}
              className="bg-[#0883AA] p-2 rounded-md"
            >
              <Text className="text-white text-center">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Invite Code Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={inviteModalVisible}
        onRequestClose={() => setInviteModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
          <View className="bg-white p-6 rounded-lg shadow-lg w-80">
            <Text className="text-lg font-bold mb-4">Invite Code</Text>
            <Text className="text-gray-700 text-base mb-6">
              {groupIdToShow}
            </Text>
            <TouchableOpacity
              onPress={() => setInviteModalVisible(false)}
              className="bg-[#0883AA] p-2 rounded-md"
            >
              <Text className="text-white text-center">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default ChatLayout;
