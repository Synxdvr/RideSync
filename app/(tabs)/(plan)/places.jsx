import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  Animated,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";

const Places = () => {
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const slideAnim = new Animated.Value(-300);
  const placesData = [
    { name: "Nine Arch Bridge", location: "Ella, Sri Lanka" },
    { name: "Ella Rock", location: "Ella, Sri Lanka" },
    { name: "Flying Ravana", location: "Ella, Sri Lanka" },
    { name: "ATV Bike", location: "Ella, Sri Lanka" },
  ];

  const handleNextPress = (place) => {
    setSelectedPlace(place);
    setModalVisible(true);
    Animated.spring(slideAnim, {
      toValue: 0,
      useNativeDriver: true,
    }).start();
  };

  const handleCloseModal = () => {
    Animated.spring(slideAnim, {
      toValue: -300,
      useNativeDriver: true,
    }).start(() => setModalVisible(false));
  };

  return (
    <SafeAreaView className="flex-1">
      <ScrollView className="p-4">
        <Text className="font-bold text-xl mb-4">Top Places</Text>
        <View className="flex-row flex-wrap justify-between">
          {placesData.map((place, index) => (
            <View
              key={index}
              className="w-[45%] mb-4 bg-white shadow-lg rounded-lg p-3"
            >
              <Text className="font-medium text-lg">{place.name}</Text>
              <Text className="text-gray-500">{place.location}</Text>
              <TouchableOpacity
                className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                onPress={() => handleNextPress(place)}
              >
                <Text className="text-white font-bold">Add to trip</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View className="items-center w-full mt-8">
          <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center">
            <Text className="text-white font-bold">Next</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border border-[#0883AA] p-4 rounded-lg w-[90%] items-center"
            onPress={() => router.push("/plan")}
          >
            <Text className="text-[#0883AA] font-bold">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Modal for selected place */}
      <Modal
        transparent={true}
        visible={modalVisible}
        onRequestClose={handleCloseModal}
      >
        <View className="flex-1 justify-end bg-black bg-opacity-50">
          <Animated.View
            style={[
              { transform: [{ translateY: slideAnim }] },
              "w-full",
              "bg-white",
              "rounded-t-lg",
              "p-4",
              "shadow-lg",
            ]}
          >
            <Text className="font-bold text-xl mb-4">Selected Place</Text>
            {selectedPlace && (
              <View>
                <Text className="font-medium text-lg">
                  {selectedPlace.name}
                </Text>
                <Text className="text-gray-500 mb-4">
                  {selectedPlace.location}
                </Text>
              </View>
            )}
            <TouchableOpacity
              className="bg-[#0883AA] p-4 rounded-lg items-center"
              onPress={handleCloseModal}
            >
              <Text className="text-white font-bold">Close</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Places;
