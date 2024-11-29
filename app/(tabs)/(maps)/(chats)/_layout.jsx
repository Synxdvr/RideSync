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
  FlatList,
  Image,
} from "react-native";
import { ref, get, set } from "firebase/database";
import Ionicons from "@expo/vector-icons/Ionicons";
import { DarkModeContext } from "../../../../context/Darkmode";
import { useNavigation } from "expo-router";
import * as Clipboard from "expo-clipboard";
import auth from "@react-native-firebase/auth";
import { database } from "../../../../lib/firebase";
import firestore from "@react-native-firebase/firestore";
import { Menu } from "react-native-paper";
import List from "../../(plan)/list";

const ChatLayout = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const [modalVisible, setModalVisible] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [inviteModalVisible, setInviteModalVisible] = useState(false);
  const [groupIdToShow, setGroupIdToShow] = useState("");
  const [membersModalVisible, setMembersModalVisible] = useState(false);
  const [members, setMembers] = useState([]);
  const tripId = tripId; // This is incorrect
  const [leaveModalVisible, setLeaveModalVisible] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState(null); // Track the selected group for leaving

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

  // Function to handle leaving the group
  const leaveGroupChat = async (groupId) => {
    const userId = auth().currentUser?.uid;
    if (!userId || !groupId) {
      Alert.alert("Error", "User or Group information is missing.");
      return;
    }

    try {
      // Reference to the group's members list
      const membersRef = ref(database, `groupChats/${groupId}/members`);
      const snapshot = await get(membersRef);
      const currentMembers = snapshot.val();

      if (Array.isArray(currentMembers)) {
        const updatedMembers = currentMembers.filter((id) => id !== userId);

        if (updatedMembers.length === 0) {
          // If no members are left, delete the group chat
          const groupChatRef = ref(database, `groupChats/${groupId}`);
          await set(groupChatRef, null); // Deletes the entire group chat
          Alert.alert(
            "Success",
            "You have left the group, and the group has been deleted."
          );
        } else {
          // Update the members list in the database
          await set(membersRef, updatedMembers);
          Alert.alert("Success", "You have left the group.");
        }
        navigation.navigate("chatscreen");
      } else {
        Alert.alert("Error", "You are not part of this group.");
      }
    } catch (error) {
      console.error("Error leaving group chat:", error);
      Alert.alert("Error", "Failed to leave the group.");
    }
  };

  const fetchGroupMembers = async (groupId) => {
    if (!groupId) return;

    try {
      const membersRef = ref(database, `groupChats/${groupId}/members`);
      const snapshot = await get(membersRef);
      const memberIds = snapshot.val();

      if (Array.isArray(memberIds)) {
        const fetchedMembers = await Promise.all(
          memberIds.map(async (userId) => {
            const userDoc = await firestore()
              .collection("users")
              .doc(userId)
              .get();
            if (userDoc.exists) {
              const userData = userDoc.data();
              return {
                userId,
                userName: `${userData.firstName} ${userData.lastName}`,
                profileImage:
                  userData.profileImage || "https://via.placeholder.com/50",
              };
            }
            return { userId, userName: "Unknown User", profileImage: "" };
          })
        );
        setMembers(fetchedMembers);
      } else {
        setMembers([]);
      }
    } catch (error) {
      console.error("Error fetching group members:", error);
    }
  };

  const fetchTripId = async (groupId) => {
    try {
      if (!groupId) {
        console.error("Group ID is required");
        return null;
      }

      // Reference to the group chat in the database
      const groupChatRef = ref(database, `groupChats/${groupId}`);

      // Fetch group data
      const snapshot = await get(groupChatRef);

      if (snapshot.exists()) {
        const groupData = snapshot.val();

        // Extract tripId from the group data
        const tripId = groupData.tripId;

        if (tripId) {
          console.log("Trip ID fetched successfully:", tripId);
          return tripId;
        } else {
          console.error("No tripId found for the given group ID");
          return null;
        }
      } else {
        console.error("Group not found");
        return null;
      }
    } catch (error) {
      console.error("Error fetching tripId:", error);
      return null;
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
            headerRight: () => {
              const groupId = route.params?.groupId;
              const [menuVisible, setMenuVisible] = useState(false);

              return (
                <View>
                  <Menu
                    visible={menuVisible}
                    onDismiss={() => setMenuVisible(false)}
                    anchor={
                      <TouchableOpacity
                        onPress={() => setMenuVisible(true)}
                        style={{
                          marginRight: 10,
                          padding: 5,
                          backgroundColor: darkMode ? "#0D0D0D" : "white",
                        }}
                      >
                        <Ionicons
                          name="ellipsis-vertical"
                          size={24}
                          color={darkMode ? "white" : "black"}
                        />
                      </TouchableOpacity>
                    }
                  >
                    {/* Invite Option */}
                    <Menu.Item
                      onPress={() => {
                        showInviteCode(groupId);
                        setMenuVisible(false);
                      }}
                      title="Invite"
                      leadingIcon="key"
                    />
                    {/* View Plan Option */}
                    <Menu.Item
                      onPress={async () => {
                        const groupId = route.params?.groupId; // Get the groupId from the route
                        if (groupId) {
                          try {
                            // Fetch group data from Firebase
                            const snapshot = await get(
                              ref(database, `groupChats/${groupId}`)
                            );
                            if (snapshot.exists()) {
                              const groupData = snapshot.val();
                              const tripId = groupData.tripId;
                              if (tripId) {
                                console.log(
                                  "Navigating to list with tripId:",
                                  tripId
                                );
                                navigation.navigate("(tabs)", {
                                  screen: "(plan)",
                                  params: {
                                    screen: "list",
                                    params: { tripId: tripId },
                                  },
                                });
                              } else {
                                Alert.alert(
                                  "Error",
                                  "No trip associated with this group."
                                );
                              }
                            } else {
                              Alert.alert("Error", "Group not found.");
                            }
                          } catch (error) {
                            console.error("Error fetching group data:", error);
                            Alert.alert("Error", "Failed to fetch group data.");
                          }
                        } else {
                          Alert.alert("Error", "Invalid group ID.");
                        }
                        setMenuVisible(false); // Close the menu
                      }}
                      title="View Plan"
                      leadingIcon="map"
                    />
                    {/* Members Option */}
                    <Menu.Item
                      onPress={() => {
                        fetchGroupMembers(groupId);
                        setMembersModalVisible(true);
                        setMenuVisible(false);
                      }}
                      title="Members"
                      leadingIcon="account-multiple"
                    />
                    {/* Leave Group Option */}
                    <Menu.Item
                      onPress={() => {
                        setSelectedGroup({
                          id: groupId,
                          name: route.params?.groupName,
                        });
                        setLeaveModalVisible(true);
                        setMenuVisible(false);
                      }}
                      title="Leave Group"
                      leadingIcon="account-multiple-remove"
                    />
                  </Menu>
                </View>
              );
            },
          })}
        />
      </Stack>

      {/* Invite Code Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={inviteModalVisible}
        onRequestClose={() => setInviteModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
          <View
            className={`bg-white p-6 rounded-lg shadow-lg w-80 ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
          >
            <Text
              className={`text-lg font-bold mb-4 ${darkMode ? "text-white" : "primary"}`}
            >
              Invite Code
            </Text>
            <Text
              className={` text-base mb-6 ${darkMode ? "text-white" : "text-gray-700"}`}
            >
              {groupIdToShow}
            </Text>
            <TouchableOpacity
              onPress={() => setInviteModalVisible(false)}
              className="bg-blue-500 p-2 rounded-md"
            >
              <Text className="text-white text-center">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      {/* Leave Group Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={leaveModalVisible}
        onRequestClose={() => setLeaveModalVisible(false)}
      >
        <View className="flex-1 items-center justify-center bg-black bg-opacity-50">
          <View
            className={`p-6 mx-5 rounded-3xl ${
              darkMode ? "bg-darkmode-lightgray" : "bg-white"
            }`}
          >
            <Text
              className={`text-2xl text-center mb-7 font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Are you sure you want to leave {selectedGroup?.name}?
            </Text>
            <View className="flex-row justify-evenly">
              <TouchableOpacity
                className="p-3 px-5 bg-blue-500 rounded-2xl"
                onPress={() => setLeaveModalVisible(false)}
              >
                <Text className="text-center text-white font-sbold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="p-3 px-5 bg-red-500 rounded-2xl"
                onPress={() => {
                  leaveGroupChat(selectedGroup?.id);
                  setLeaveModalVisible(false);
                }}
              >
                <Text className="text-center text-white font-sbold">Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Join Chat Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-center items-center bg-black bg-opacity-50">
          <View
            className={`bg-white p-6 rounded-lg shadow-lg w-80 ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
          >
            <Text
              className={`text-lg font-bold mb-4 font-sbold ${darkMode ? "text-white" : "text-black"}`}
            >
              Join Chat
            </Text>
            <TextInput
              placeholder="Enter invite code"
              value={inviteCode}
              onChangeText={setInviteCode}
              className={`border border-gray-300 rounded-lg p-4 mb-4 ${darkMode ? "bg-white" : "bg-white"}`}
            />
            <View className="justify-evenly">
              <TouchableOpacity
                onPress={joinChat}
                className="p-3 px-5 bg-blue-500 rounded-2xl mb-4"
              >
                <Text className="text-white text-center">Join</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="p-3 px-5 bg-red-500 rounded-2xl"
              >
                <Text className="text-white text-center">Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      {/* Group Members Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={membersModalVisible}
        onRequestClose={() => setMembersModalVisible(false)}
      >
        <View
          className={`flex-1 justify-center items-center bg-black bg-opacity-50`}
        >
          <View
            className={`bg-white p-6 rounded-lg shadow-lg w-80 ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
          >
            <Text
              className={`text-lg font-bold mb-4 ${darkMode ? "text-white" : "text-black"}`}
            >
              Group Members
            </Text>
            <FlatList
              data={members}
              keyExtractor={(item) => item.userId}
              renderItem={({ item }) => (
                <View className="flex-row items-center mb-3">
                  <Image
                    source={{ uri: item.profileImage }}
                    className="w-10 h-10 rounded-full mr-3"
                  />
                  <Text
                    className={`text-base font-sregular ${darkMode ? "text-white" : "text-black"}`}
                  >
                    {item.userName}
                  </Text>
                </View>
              )}
              className="mb-4"
            />
            <TouchableOpacity
              onPress={() => setMembersModalVisible(false)}
              className="bg-blue-500 p-2 rounded-md"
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
