import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from "react-native";
import CustomModal from "react-native-modal";

const places = ({ isModalVisible, toggleModal, handleNextPress }) => {
  const [searchText, setSearchText] = useState("");
  const placesData = [
    { name: "Nine Arch Bridge", location: "Ella, Sri Lanka" },
    { name: "Ella Rock", location: "Ella, Sri Lanka" },
    { name: "Flying Ravana", location: "Ella, Sri Lanka" },
    { name: "ATV Bike", location: "Ella, Sri Lanka" },
    // Add more places as necessary
  ];

  // Filter places based on the search text
  const filteredPlaces = placesData.filter((place) =>
    place.name.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <CustomModal
      isVisible={isModalVisible}
      onBackdropPress={toggleModal}
      style={{ justifyContent: "flex-end", margin: 0 }}
    >
      <View className="bg-white rounded-t-lg p-4 h-3/5">
        <SafeAreaView className="flex-1">
          {/* Search Bar */}
          <View className="px-4 mb-4">
            <TextInput
              placeholder="Search"
              value={searchText}
              onChangeText={(text) => setSearchText(text)}
              className="bg-gray-200 rounded-lg p-4"
            />
          </View>

          <ScrollView className="p-4">
            <Text className="font-sbold text-xl mb-4">Top Places</Text>
            <View className="flex-row flex-wrap justify-between">
              {filteredPlaces.length > 0 ? (
                filteredPlaces.map((place, index) => (
                  <View
                    key={index}
                    className="w-[45%] mb-4 bg-white shadow-lg rounded-lg p-3"
                  >
                    <Text className="font-smedium text-lg">{place.name}</Text>
                    <Text className="font-smedium text-gray-500">
                      {place.location}
                    </Text>
                    <TouchableOpacity
                      className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                      onPress={() => handleNextPress(place)}
                    >
                      <Text className="text-white font-sbold">Add to trip</Text>
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <Text className="font-smedium text-gray-500">
                  No places found.
                </Text>
              )}
            </View>

            <View className="items-center w-full mt-8">
              <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center">
                <Text className="text-white font-sbold">Next</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-[#0883AA] p-4 rounded-lg w-[90%] items-center"
                onPress={toggleModal}
              >
                <Text className="text-[#0883AA] font-sbold">Cancel</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </CustomModal>
  );
};

export default places;
