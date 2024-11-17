import { View, Text, TouchableOpacity } from "react-native";
import { router } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from "react-native-popup-menu";

const LiveLocHeader = () => {
  return (
    <View className="flex-row items-start justify-between px-4">
      <View className="items-center flex-1 ml-14">
        <Menu>
          <MenuTrigger>
            <View className="flex-row items-center px-4 py-1 rounded-full bg-primary">
              <Text className="mr-4 text-base text-white font-sbold">
                Baguio Trip
              </Text>
              <FontAwesome6 name="angle-down" size={15} color="white" />
            </View>
          </MenuTrigger>
          <MenuOptions
            customStyles={{
              optionsContainer: {
                borderRadius: 10,
                backgroundColor: "#0883AA",
                padding: 10,
                marginTop: 30,
              },
              optionText: {
                color: "white",
                fontFamily: "Satoshi-Bold",
              },
            }}
          >
            <MenuOption
              onSelect={() => alert("Option 1 selected")}
              text="Baguio Trip"
            />
            <MenuOption
              onSelect={() => alert("Option 2 selected")}
              text="Luzon Loop"
            />
            <MenuOption
              onSelect={() => alert("Option 3 selected")}
              text="Family Vacation"
            />
          </MenuOptions>
        </Menu>
      </View>
      <View className="flex-col ml-3">
        <TouchableOpacity
          className="p-2 mb-2 rounded-full bg-primary"
          onPress={() => router.push("/notif")}
        >
          <Ionicons name="notifications-outline" size={30} color="white" />
        </TouchableOpacity>
        <TouchableOpacity
          className="p-2 rounded-full bg-primary"
          onPress={() => router.push("/chatscreen")}
        >
          <Entypo name="chat" size={30} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default LiveLocHeader;
