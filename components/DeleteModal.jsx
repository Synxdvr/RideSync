import React, { useContext } from "react";
import { Modal, View, Text, TouchableOpacity } from "react-native";
import { DarkModeContext } from "../context/Darkmode";

const DeleteModal = ({ visible, onCancel, onDelete }) => {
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
          className={`p-6 mx-5 rounded-3xl ${darkMode ? "bg-darkmode-lightgray" : "bg-white"}`}
        >
          <Text
            className={`text-2xl text-center mb-7 font-sbold ${darkMode ? "text-white" : "text-black"}`}
          >
            Are you sure you want to delete this?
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
              onPress={onDelete}
            >
              <Text className="text-center text-white font-sbold">Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default DeleteModal;
