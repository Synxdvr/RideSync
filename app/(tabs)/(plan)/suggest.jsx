import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";

const Suggest = () => {
  const [showNotify, setShowNotify] = useState(true); // Notify screen appears first
  const [selectedOptions, setSelectedOptions] = useState([]);
  const handleOptionClick = (option) => {
    // Toggle selection
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter((item) => item !== option));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  return (
    <SafeAreaView className="flex-1">
      {/* Suggest Screen (Always in the background) */}
      <ScrollView className="flex-1 p-5">
        <Text className="text-center text-2xl font-semibold mb-6">
          AISuggest
        </Text>

        {/* Input Fields */}
        <View className="w-full mb-4">
          <View className="bg-gray-200 rounded-full flex-row items-center px-4 py-3 mb-4 shadow">
            <TextInput
              placeholder="Where do you want to go?"
              placeholderTextColor="#A9A9A9"
              className="flex-1 text-gray-700"
            />
          </View>
          <View className="bg-gray-200 rounded-full flex-row items-center px-4 py-3 mb-4 shadow">
            <TextInput
              placeholder="What do you want to do?"
              placeholderTextColor="#A9A9A9"
              className="flex-1 text-gray-700"
            />
          </View>
        </View>

        {/* Options */}
        <View className="w-full mb-6">
          {[
            "Outdoor Dining",
            "Indoor Dining",
            "Takeout",
            "Delivery",
            "Curbside Pickup",
          ].map((option, index) => (
            <TouchableOpacity
              key={index}
              className="flex-row items-center mb-2"
              onPress={() => handleOptionClick(option)}
            >
              <View
                className={`w-5 h-5 mr-3 border border-gray-400 rounded-full ${
                  selectedOptions.includes(option) ? "bg-[#0883AA]" : "bg-white"
                }`}
              />
              <Text className="text-gray-700">{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Button */}
        <TouchableOpacity
          className="bg-[#0883AA] border-[#0883AA] py-3 px-8 rounded-lg self-center"
          onPress={() => setShowNotify(true)}
        >
          <Text className="text-white text-lg text-center">
            Get Suggestions
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Notify Screen (Overlay on top of the Suggest screen) */}
      {showNotify && (
        <View className="absolute top-20 left-0 right-0 bottom-0 flex justify-center items-center bg-[rgba(0,0,0,0.5)]">
          <ScrollView className="bg-white rounded-lg p-6 w-11/12 max-w-md shadow-lg">
            {/* Arrow Icon */}
            <View className="items-center mb-4">
              <TouchableOpacity onPress={() => setShowNotify(false)}>
                <Icon
                  name="chevron-down"
                  size={50}
                  color="#4a4a4a"
                  style={{ marginTop: 20 }}
                />
              </TouchableOpacity>
            </View>
            {/* What is? */}
            <View className="mb-6">
              <Text className="text-lg font-bold mb-2">What is?</Text>
              <Text className="text-gray-700">
                Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa loob
                ng aklatan. Siya ay nakaupo sa isang silya na malapit sa
                pintuan. Habang siya ay nagsusulat, ang kaniyang kaibigan ay
                naglalaro sa labas at sumisigaw nang malakas. Ang babae ay hindi
                makapag-concentrate dahil sa ingay at maraming mga tao sa
                paligid.
              </Text>
            </View>

            {/* What to do? */}
            <View className="mb-6">
              <Text className="text-lg font-bold mb-2">What to do?</Text>
              <View className="pl-4">
                <Text className="text-gray-700 mb-2">
                  • Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa
                  loob ng aklatan.
                </Text>
                <Text className="text-gray-700 mb-2">
                  • Siya ay nakaupo sa isang silya na malapit sa pintuan. Habang
                  siya ay nagsusulat, ang kaniyang kaibigan ay naglalaro sa
                  labas at sumisigaw nang malakas.
                </Text>
                <Text className="text-gray-700">
                  • Ang babae ay hindi makapag-concentrate dahil sa ingay at
                  maraming mga tao sa paligid.
                </Text>
              </View>
            </View>

            {/* Tips */}
            <View className="mb-6">
              <Text className="text-lg font-bold mb-2">Tips</Text>
              <View className="pl-4">
                <Text className="text-gray-700 mb-2">
                  • Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa
                  loob ng aklatan.
                </Text>
                <Text className="text-gray-700 mb-2">
                  • Siya ay nakaupo sa isang silya na malapit sa pintuan. Habang
                  siya ay nagsusulat, ang kaniyang kaibigan ay naglalaro sa
                  labas at sumisigaw nang malakas.
                </Text>
                <Text className="text-gray-700">
                  • Ang babae ay hindi makapag-concentrate dahil sa ingay at
                  maraming mga tao sa paligid.
                </Text>
              </View>
            </View>

            {/* Button */}
            <View className="items-center mb-14">
              <TouchableOpacity
                className="bg-[#0883AA] border-[#0883AA] py-3 px-8 rounded-lg"
                onPress={() => setShowNotify(false)}
              >
                <Text className="text-white text-lg">Get Suggestions</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Suggest;
