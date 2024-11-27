import React, { useContext, useEffect, useState, useRef } from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ScrollView,
  RefreshControl,
  Modal,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DarkModeContext } from "../../../../context/Darkmode";
import {
  ref,
  onValue,
  off,
  query,
  orderByChild,
  limitToLast,
  update,
  remove,
} from "firebase/database";
import auth from "@react-native-firebase/auth";
import { database } from "../../../../lib/firebase";
import {
  Menu,
  MenuTrigger,
  MenuOptions,
  MenuOption,
} from "react-native-popup-menu";

const Chatscreen = () => {
  const { darkMode } = useContext(DarkModeContext);
  const navigation = useNavigation();
  const [groupChats, setGroupChats] = useState([]);
  const [userId, setUserId] = useState(null);
  const [refreshing, setRefreshing] = useState(false); // State for refresh
  const menuRefs = useRef({}); // Store refs for menus
  const [modalVisible, setModalVisible] = useState(false); // Modal visibility
  const [selectedGroup, setSelectedGroup] = useState(null); // Selected group for leaving

  useEffect(() => {
    const unsubscribe = auth().onAuthStateChanged((currentUser) => {
      if (currentUser) {
        setUserId(currentUser.uid);
      } else {
        console.warn("No user is signed in.");
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchGroupChats = () => {
    if (!userId) return;

    const groupChatsRef = ref(database, "groupChats/");
    onValue(groupChatsRef, async (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const parsedGroupChats = await Promise.all(
          Object.keys(data)
            .filter((key) => data[key].members.includes(userId))
            .map(async (key) => {
              const latestMessageRef = query(
                ref(database, `groupChats/${key}/messages`),
                orderByChild("timestamp"),
                limitToLast(1)
              );

              let latestMessage = {};
              const latestMessageSnapshot = await new Promise((resolve) =>
                onValue(latestMessageRef, resolve, { onlyOnce: true })
              );

              if (latestMessageSnapshot.exists()) {
                latestMessage = Object.values(latestMessageSnapshot.val())[0];
              }

              return {
                id: key,
                ...data[key],
                messageText: latestMessage.text || "Start the conversation...",
                messageTime: latestMessage.timestamp
                  ? new Date(latestMessage.timestamp).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    }) +
                    " " +
                    new Date(latestMessage.timestamp).toLocaleDateString()
                  : "No recent activity",
              };
            })
        );
        setGroupChats(parsedGroupChats);
      } else {
        setGroupChats([]);
      }
    });
  };

  useEffect(() => {
    fetchGroupChats();
    return () => off(ref(database, "groupChats/"));
  }, [userId]);

  const handleCardClick = (groupId, groupName) => {
    navigation.navigate("chatpage", {
      groupId,
      groupName,
    });
  };

  const leaveGroupChat = (groupId) => {
    const groupRef = ref(database, `groupChats/${groupId}/members`);
    onValue(
      groupRef,
      (snapshot) => {
        const members = snapshot.val();
        if (!members) {
          Alert.alert("Error", "Group members not found.");
          return;
        }
        if (Array.isArray(members) && members.includes(userId)) {
          const updatedMembers = members.filter((member) => member !== userId);
          if (updatedMembers.length === 0) {
            // No members left, delete the entire group
            const groupChatRef = ref(database, `groupChats/${groupId}`);
            remove(groupChatRef)
              .then(() => {
                console.log("Group chat deleted as no members are left.");
                Alert.alert(
                  "Group Deleted",
                  "The group has been deleted because no members are left."
                );
              })
              .catch((error) => {
                console.error("Error deleting group chat:", error);
              });
          } else {
            // Update the members list
            update(ref(database, `groupChats/${groupId}`), {
              members: updatedMembers,
            })
              .then(() => {
                console.log("User removed from group chat.");
              })
              .catch((error) => {
                console.error("Error updating group chat:", error);
              });
          }
        } else {
          console.warn("User is not part of this group.");
        }
      },
      { onlyOnce: true }
    );
  };

  const confirmLeaveGroup = (groupId, groupName) => {
    setSelectedGroup({ id: groupId, name: groupName });
    setModalVisible(true);
  };

  const openMenu = (id) => {
    menuRefs.current[id]?.open();
  };

  // Pull to Refresh Function
  const onRefresh = async () => {
    setRefreshing(true); // Start refreshing
    fetchGroupChats(); // Fetch group chats again
    setRefreshing(false); // End refreshing
  };

  return (
    <>
      <ScrollView
        className={`flex-1 p-5 ${darkMode ? "bg-darkmode" : "bg-white"}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View
          className={`flex-1 p-5 ${darkMode ? "bg-darkmode" : "bg-white"}`}
          style={{ position: "relative" }}
        >
          {groupChats.map((item) => (
            <Menu
              key={item.id}
              ref={(ref) => {
                menuRefs.current[item.id] = ref;
              }}
            >
              <MenuTrigger />
              <TouchableOpacity
                className={`flex-row p-2 mb-2 rounded-lg shadow-md ${
                  darkMode ? "bg-darkmode" : "bg-white"
                }`}
                onPress={() => handleCardClick(item.id, item.groupName)}
                onLongPress={() => openMenu(item.id)}
              >
                <Image
                  source={{
                    uri: item.groupImg || "https://via.placeholder.com/50",
                  }}
                  className="w-12 h-12 mr-3 rounded-full"
                />
                <View className="flex-1">
                  <Text
                    className={`text-lg font-sbold ${
                      darkMode ? "text-darkmode-lightgreen" : "text-black"
                    }`}
                    numberOfLines={1}
                    ellipsizeMode="tail"
                  >
                    {item.groupName}
                  </Text>
                  <Text
                    className={`text-xs font-sregular ${
                      darkMode ? "text-gray-400" : "text-gray-600"
                    }`}
                  >
                    {item.messageTime}
                  </Text>
                  <Text
                    className={`font-smedium ${
                      darkMode ? "text-white" : "text-black"
                    }`}
                    numberOfLines={1}
                  >
                    {item.messageText}
                  </Text>
                </View>
              </TouchableOpacity>
              <MenuOptions
                customStyles={{
                  optionsContainer: {
                    marginTop: 36,
                    marginLeft: 180,
                    alignSelf: "flex-start",
                    borderRadius: 10,
                    backgroundColor: "#0883AA",
                    paddingHorizontal: 10,
                    paddingVertical: 5,
                    maxWidth: 170,
                    flexShrink: 1,
                  },
                  optionText: {
                    color: "white",
                    fontFamily: "Satoshi-Bold",
                    textAlign: "center",
                  },
                }}
              >
                <MenuOption
                  onSelect={() => confirmLeaveGroup(item.id, item.groupName)}
                  text="Leave Group"
                />
              </MenuOptions>
            </Menu>
          ))}
        </View>
      </ScrollView>
      {/* Leave Group Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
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
                onPress={() => setModalVisible(false)}
              >
                <Text className="text-center text-white font-sbold">
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="p-3 px-5 bg-red-500 rounded-2xl"
                onPress={() => {
                  leaveGroupChat(selectedGroup?.id);
                  setModalVisible(false);
                }}
              >
                <Text className="text-center text-white font-sbold">Leave</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

export default Chatscreen;
