import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { router } from "expo-router";
import CustomModal from "react-native-modal";
import Places from "./places";

const details = () => {
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [days, setDays] = useState([
    { day: 1, date: "14 Feb 2023", attractions: [1] },
  ]);
  const [currentDay, setCurrentDay] = useState(1);

  const handleNextPress = (place) => {
    setSelectedPlace(place);
    setModalVisible(true);
  };

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const addNewDay = () => {
    if (days.length < 7) {
      const newDayNumber = days.length + 1;
      const newDay = {
        day: newDayNumber,
        date: `Day ${newDayNumber} Date`,
        attractions: [],
      };
      setDays([...days, newDay]);
      setCurrentDay(newDayNumber);
    }
  };

  const removeDay = (dayNumber) => {
    const updatedDays = days.filter((item) => item.day !== dayNumber);
    const reassignedDays = updatedDays.map((item, index) => ({
      ...item,
      day: index + 1,
      date: `Day ${index + 1} Date`,
    }));
    setDays(reassignedDays);
    if (reassignedDays.length > 0) {
      setCurrentDay(reassignedDays[0].day);
    }
  };

  const addMoreAttraction = () => {
    if (days[currentDay - 1].attractions.length < 10) {
      const updatedDays = [...days];
      updatedDays[currentDay - 1].attractions.push(
        updatedDays[currentDay - 1].attractions.length + 1
      );
      setDays(updatedDays);
    }
  };

  const removeAttraction = (index) => {
    const updatedDays = [...days];
    if (updatedDays[currentDay - 1].attractions.length > 1) {
      updatedDays[currentDay - 1].attractions = updatedDays[
        currentDay - 1
      ].attractions.filter((_, i) => i !== index);
      setDays(updatedDays);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white px-4">
      {/* Day Selector */}
      <ScrollView horizontal className="flex-row mb-4">
        {days.map((item, index) => (
          <View key={index} className="flex-row items-center">
            <TouchableOpacity
              className={`items-center border-b-[3px] ${
                currentDay === item.day
                  ? "border-primary"
                  : "border-transparent"
              } px-4 py-2`}
              onPress={() => setCurrentDay(item.day)}
            >
              <Text className="text-lg font-sbold">{`Day ${item.day}`}</Text>
              <Text className="text-gray-500 font-sregular text-xs">
                {item.date}
              </Text>
            </TouchableOpacity>

            {/* X button */}
            {item.day !== 1 && (
              <TouchableOpacity
                onPress={() => removeDay(item.day)}
                className="ml-2 rounded-full bg-[#0883AA] p-1"
                style={{
                  width: 20,
                  height: 20,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <Text
                  className="text-white text-xs font-bold"
                  style={{ color: "#ffff", textAlign: "center" }}
                >
                  x
                </Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        {/* Plus Icon to Add New Day */}
        <TouchableOpacity
          className="p-2 bg-gray-200 rounded-full ml-2"
          onPress={addNewDay}
          style={{
            width: 40,
            height: 40,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 5,
            opacity: days.length >= 7 ? 0.5 : 1,
          }}
          disabled={days.length >= 7}
        >
          <FontAwesome6 name="plus" size={24} color="black" />
        </TouchableOpacity>
      </ScrollView>

      {/* Attraction Cards */}
      <View className="flex items-end">
        {days[currentDay - 1].attractions.map((_, index) => (
          <View key={index} className="flex-row">
            <View className="flex items-center justify-center">
              <Text className="font-sbold text-white bg-gray-500 p-1 px-2.5 my-1 rounded-full">
                {index + 1}
              </Text>
              <View
                style={{
                  borderRightWidth: 2,
                  borderRightColor: "#d1d5db",
                  borderStyle: "dashed",
                  flex: 1,
                }}
              />
            </View>
            <View className="flex-1 mx-4 py-4">
              {/* Card content */}
              <TouchableOpacity
                className="rounded-lg p-6 mb-3 shadow-2xl"
                onPress={toggleModal}
              >
                <View className="flex items-center justify-center">
                  <FontAwesome6 name="plus" size={30} color="gray" />
                  <Text className="text-gray-600 font-smedium">
                    Add New Attractions
                  </Text>
                </View>
              </TouchableOpacity>

              {/* Trash icon to remove the card */}
              <TouchableOpacity
                onPress={() => removeAttraction(index)}
                style={{
                  position: "absolute",
                  top: 10,
                  right: 10,
                }}
                disabled={days[currentDay - 1].attractions.length === 1} // Disable if it's the only card
              >
                <FontAwesome6
                  name="trash"
                  size={20}
                  color={
                    days[currentDay - 1].attractions.length === 1
                      ? "lightgray"
                      : "gray"
                  } // Change color if it's the only card
                />
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* Add More / Max Limit Notice */}
        <View className="flex justify-center items-center w-11/12 mb-16">
          {days[currentDay - 1].attractions.length < 10 ? (
            <TouchableOpacity
              className="flex items-center gap-2 bg-primary py-5 px-[125px] mt-3 rounded-lg"
              onPress={addMoreAttraction}
            >
              <FontAwesome6 name="plus" size={30} color="white" />
              <Text className="font-smedium text-white">Add More</Text>
            </TouchableOpacity>
          ) : (
            <Text className="text-gray-500 font-smedium mt-3">
              Max limit of 10 attractions reached!
            </Text>
          )}
          <TouchableOpacity
            className="border border-primary rounded-lg items-center mt-5 py-5 px-[142px] mr-2"
            onPress={() => router.push("/places")}
          >
            <Text className="font-sbold text-primary">Done</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Render the modal */}
      <Places
        isModalVisible={isModalVisible}
        toggleModal={toggleModal}
        handleNextPress={handleNextPress}
      />
    </ScrollView>
  );
};

export default details;
