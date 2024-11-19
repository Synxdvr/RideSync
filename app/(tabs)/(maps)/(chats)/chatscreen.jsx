import React, { useContext, useEffect, useState, useRef } from "react";
import {
  Image,
  Text,
  TouchableOpacity,
  View,
  Button,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { DarkModeContext } from "../../../../context/Darkmode";
import {
  ref,
  push,
  onValue,
  off,
  query,
  orderByChild,
  limitToLast,
  update,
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
  const menuRefs = useRef({}); // Store refs for menus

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

  useEffect(() => {
    if (!userId) return;

    const groupChatsRef = ref(database, "groupChats/");

    const unsubscribe = onValue(groupChatsRef, async (snapshot) => {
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

    return () => off(groupChatsRef);
  }, [userId]);

  const handleCardClick = (groupId, groupName) => {
    navigation.navigate("chatpage", {
      groupId,
      groupName,
    });
  };

  const createGroupChat = () => {
    if (!userId) {
      console.warn("No user ID available to create a group chat.");
      return;
    }

    const groupChatRef = ref(database, "groupChats/");
    const newGroupChat = {
      groupName: "I just wanna be part of your symphony!!",
      groupImg:
        "https://i.pinimg.com/736x/44/f8/f4/44f8f464f13dee0ee77aac571d7158b9.jpg",
      members: [
        "OjN6AoLViZWgtlt8gGOcL1C2yy72",
        "1ZTR0BQcfNQz8leXzBfOaPCVPt82",
        "GLhIlZZAGOPUlUM0eRXb3GJ2Ajv2",
        "W4x59bDnfJSpXsB3VQoVF7GrFb63",
        "hwzVKCNa8oS01J9L63NNDtkxPNg2",
        "ouHeE8kimngUzc2CLtTcF3AcEJT2",
        "xfEgxW9sD8QRDNtONByfoYPuIMC3",
      ],
    };

    push(groupChatRef, newGroupChat);
  };

  const leaveGroupChat = (groupId) => {
    const groupRef = ref(database, `groupChats/${groupId}/members`);
    onValue(
      groupRef,
      (snapshot) => {
        const members = snapshot.val();
        if (members && members.includes(userId)) {
          const updatedMembers = members.filter((member) => member !== userId);
          update(ref(database, `groupChats/${groupId}`), {
            members: updatedMembers,
          });
        }
      },
      { onlyOnce: true }
    );
  };

  const confirmLeaveGroup = (groupId, groupName) => {
    Alert.alert("Leave Group", `Are you sure you want to leave ${groupName}?`, [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Leave",
        onPress: () => leaveGroupChat(groupId),
        style: "destructive",
      },
    ]);
  };

  const openMenu = (id) => {
    menuRefs.current[id]?.open();
  };

  return (
    <View
      className={`flex-1 p-5 ${darkMode ? "bg-darkmode" : "bg-white"}`}
      style={{ position: "relative" }}
    >
      <Button title="Create Test Group Chat" onPress={createGroupChat} />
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
  );
};

export default Chatscreen;
