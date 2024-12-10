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
import Icon from "react-native-vector-icons/FontAwesome";

const { width, height } = Dimensions.get("window");

const TAndC = ({ visible, onCancel }) => {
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
          <TouchableOpacity
            style={{ position: "absolute", top: 10, right: 10 }}
            onPress={onCancel}
          >
            <Icon name="times" size={24} color="primary" />
          </TouchableOpacity>
          <ScrollView contentContainerStyle={{ paddingBottom: 20 }}>
            <Text
              className={`text-2xl text-center mb-7 font-sbold text-primary`}
            >
              Terms of Service
            </Text>
            <Text
              className={`mb-4 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              By using RideSync, you agree to the following:
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Account Responsibility:</Text> You
              are responsible for maintaining the confidentiality of your
              account credentials.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Usage Restrictions:</Text> You may
              not use RideSync for illegal purposes or in ways that harm others.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Service Availability:</Text> We
              strive to provide uninterrupted service but do not guarantee the
              app will be error-free or always available.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Data Accuracy:</Text> While we aim
              for accurate information, RideSync is not liable for inaccuracies
              in navigation or other data.
            </Text>
            <Text
              className={`mb-2 ${darkMode ? "text-white" : "text-black"} font-sregular`}
            >
              <Text className="font-sbold">Modifications:</Text> We reserve the
              right to modify the app and these terms at any time. Continued use
              implies acceptance of changes.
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

export default TAndC;
