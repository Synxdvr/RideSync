import { useContext, useState } from "react";
import { View, TouchableOpacity, Text, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { DarkModeContext } from "../../../context/Darkmode";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { router } from "expo-router";
import xample from "../../../assets/images/exampleimage/xample.jpeg";

const Plan = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [selectedTab, setSelectedTab] = useState("ongoing");
  const [isClick, setIsClick] = useState(false);
  const [isBookmark, setIsBookmark] = useState(false);
  const [isDownload, setIsDownload] = useState(false);

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <View className="flex-row mx-6 my-4">
        <TouchableOpacity
          className={`flex-1 items-center py-4 rounded-l-xl ${
            selectedTab === "ongoing" ? "bg-primary" : "bg-gray-300"
          }`}
          onPress={() => setSelectedTab("ongoing")}
        >
          <Text
            className={`font-sblack ${darkMode ? "text-white" : "text-black"} ${
              selectedTab === "ongoing" ? "text-white" : "text-black"
            }`}
          >
            Ongoing Trips
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 items-center py-4 rounded-r-xl ${
            selectedTab === "past" ? "bg-primary" : "bg-gray-300"
          }`}
          onPress={() => setSelectedTab("past")}
        >
          <Text
            className={`font-sblack ${darkMode ? "text-white" : "text-black"} ${
              selectedTab === "past" ? "text-white" : "text-black"
            }`}
          >
            Past Trips
          </Text>
        </TouchableOpacity>
      </View>
      <View className="flex-1 px-6">
        {selectedTab === "ongoing" ? (
          // Ongoing Trips
          <TouchableOpacity
            className={`rounded-xl ${
              darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
            }`}
          >
            <Image source={xample} className="w-full h-32 rounded-t-xl" />
            <View className="flex-row items-center justify-between">
              <View className="left-0 p-3">
                <Text
                  className={`text-lg font-sbold ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                >
                  Ongoing Trip Name
                </Text>
                <Text
                  className={`font-smedium ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Ongoing Trip Date
                </Text>
              </View>
              <View className="right-0 flex-row gap-4 p-3">
                <TouchableOpacity onPress={() => setIsDownload(!isDownload)}>
                  <MaterialCommunityIcons
                    name={
                      isDownload ? "download-circle" : "download-circle-outline"
                    }
                    size={30}
                    color="#0883AA"
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsBookmark(!isBookmark)}>
                  <FontAwesome
                    name={isBookmark ? "bookmark" : "bookmark-o"}
                    size={30}
                    color="#0883AA"
                  />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ) : (
          // Past Trips
          <TouchableOpacity
            className={`rounded-xl ${
              darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
            }`}
          >
            <Image source={xample} className="w-full h-32 rounded-t-xl" />
            <View className="flex-row items-center justify-between">
              <View className="left-0 p-3">
                <Text
                  className={`text-lg font-sbold ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                >
                  Past Trip Name
                </Text>
                <Text
                  className={`font-smedium ${
                    darkMode ? "text-gray-400" : "text-gray-600"
                  }`}
                >
                  Past Trip Date
                </Text>
              </View>
              <View className="right-0 flex-row gap-4 p-3">
                <TouchableOpacity onPress={() => setIsDownload(!isDownload)}>
                  <MaterialCommunityIcons
                    name={
                      isDownload ? "download-circle" : "download-circle-outline"
                    }
                    size={30}
                    color="#0883AA"
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsBookmark(!isBookmark)}>
                  <FontAwesome
                    name={isBookmark ? "bookmark" : "bookmark-o"}
                    size={30}
                    color="#0883AA"
                  />
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        )}
      </View>
      {isClick && (
        <View className="absolute right-0 p-2 bottom-20">
          <TouchableOpacity
            className="flex-row items-center gap-5 px-4 py-2"
            onPress={() => router.push("suggest")}
          >
            <Text className="text-primary font-sregular">Get Suggestions</Text>
            <View className="items-center justify-center w-10 h-10 rounded-full bg-primary">
              <Text className="text-white font-sblack">AI</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center gap-5 px-4 py-2"
            onPress={() => router.push("create")}
          >
            <Text className="text-primary font-sregular">Create New Trip</Text>
            <View className="items-center justify-center w-10 h-10 rounded-full bg-primary">
              <FontAwesome5 name="plus" size={16} color="white" />
            </View>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        className="absolute items-center justify-center rounded-full bottom-4 right-4 bg-primary w-14 h-14"
        onPress={() => setIsClick(!isClick)}
      >
        <FontAwesome5
          name={isClick ? "times" : "plus"}
          size={24}
          color="white"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default Plan;
