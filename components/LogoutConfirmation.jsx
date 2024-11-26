import React, { useContext } from "react";
import { Modal, View, Text, TouchableOpacity } from "react-native";
import { DarkModeContext } from "../context/Darkmode";

const LogoutConfirmation = ({ visible, onCancel, onConfirm }) => {
  const { darkMode } = useContext(DarkModeContext);

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onCancel}
    >
      <View className="items-center justify-center flex-1">
        <View
          className={`${darkMode ? "bg-darkmode-lightgray" : "bg-darkmode-lightblue"} rounded-3xl p-6 mx-5`}
        >
          <Text
            className={`mb-7 text-2xl text-center font-sbold ${darkMode ? "text-white" : "text-black"}`}
          >
            Are you sure you want to logout?
          </Text>
          <View className="flex-row justify-evenly">
            <TouchableOpacity
              className="p-3 px-5 bg-blue-500 rounded-2xl"
              onPress={onCancel}
            >
              <Text className="text-center text-white font-sbold">Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="p-3 px-5 bg-red-500 rounded-2xl"
              onPress={onConfirm}
            >
              <Text className="text-center text-white font-sbold">Logout</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default LogoutConfirmation;
