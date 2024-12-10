import React, { useContext } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Pressable,
  Dimensions,
} from "react-native";
import { DarkModeContext } from "../context/Darkmode";

const { width, height } = Dimensions.get("window");

const PrivacyPolicy = ({ visible, onCancel }) => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}
    >
      <View className="items-center justify-center flex-1">
        <Pressable
          onPress={onCancel}
          className="absolute top-0 bottom-0 left-0 right-0 bg-black opacity-50"
        />

        <View
          style={{ width: width * 0.9, height: height * 0.75 }}
          className={`p-6 rounded-lg shadow-lg ${darkMode ? "bg-darkmode" : "bg-white"}`}
        >
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            <Text
              className={`text-2xl text-center mb-7 font-sbold text-primary`}
            >
              Privacy Policy
            </Text>
            <Text
              className={`mb-4 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              We value your privacy and ensure compliance with the Philippines'
              Data Privacy Act (DPA).
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Data Collection:</Text> We collect
              personal data such as name, email, and location to provide our
              services.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Data Usage:</Text> Your data is used
              to enhance app functionality, such as trip planning, live location
              sharing, and notifications.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Data Sharing:</Text> Your data is not
              shared with third parties except for essential service providers
              (e.g., Google Maps API).
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Data Security:</Text> We implement
              encryption and secure protocols to protect your information.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">User Control:</Text> You can manage
              or delete your data through the app settings or by contacting us
              directly.
            </Text>
          </ScrollView>
          <TouchableOpacity
            className="mt-4 p-3 bg-primary rounded-2xl items-center"
            onPress={onCancel}
          >
            <Text className="text-white font-sbold">Close</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default PrivacyPolicy;
