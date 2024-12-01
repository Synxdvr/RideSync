import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { Places } from "../../../components";
import firestore from "@react-native-firebase/firestore";
import { router, useLocalSearchParams } from "expo-router";
import { DarkModeContext } from "../../../context/Darkmode";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import auth from "@react-native-firebase/auth";
import { ref, push } from "firebase/database";
import { database } from "../../../lib/firebase";

const Details = () => {
  const { tripData } = useLocalSearchParams();
  const [loading, setLoading] = useState(false);
  const userId = auth().currentUser.uid;

  if (!tripData) {
    console.error("Route or tripData is missing");
    return null;
  }

  let parsedTripData;
  try {
    parsedTripData = JSON.parse(tripData);
  } catch (error) {
    console.error("Error parsing tripData:", error);
    return null;
  }

  const startDate = parsedTripData.startDate
    ? new Date(parsedTripData.startDate)
    : undefined;
  const endDate = parsedTripData.endDate
    ? new Date(parsedTripData.endDate)
    : undefined;

  if (!startDate || !endDate || isNaN(startDate) || isNaN(endDate)) {
    console.error("Invalid startDate or endDate");
    return null;
  }

  const totalDays =
    Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;

  const [tempDays, setTempDays] = useState(() => {
    const initialDays = [];
    for (let i = 0; i < totalDays; i++) {
      initialDays.push({
        day: i + 1,
        date: new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000),
        attractions: [],
      });
    }
    return initialDays;
  });

  const { darkMode } = useContext(DarkModeContext);
  const [currentDay, setCurrentDay] = useState(1);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedAttractionIndex, setSelectedAttractionIndex] = useState(null);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
  };

  const handleNextPress = (place) => {
    const updatedDays = [...tempDays];
    const dayIndex = currentDay - 1;

    // Filter out placeholder cards before adding a new place
    updatedDays[dayIndex].attractions = updatedDays[
      dayIndex
    ].attractions.filter((attraction) => !attraction.isPlaceholder);

    if (selectedAttractionIndex !== null) {
      updatedDays[dayIndex].attractions[selectedAttractionIndex] = {
        name: place.placeName || "",
        image: place.placeImage || null,
        address: place.placeAddress || "",
        createdAt: firestore.FieldValue.serverTimestamp(), // Add createdAt field
      };
    } else {
      updatedDays[dayIndex].attractions.push({
        name: place.placeName || "",
        image: place.placeImage || null,
        address: place.placeAddress || "",
        createdAt: firestore.FieldValue.serverTimestamp(), // Add createdAt field
      });
    }

    setTempDays(updatedDays);
    setSelectedAttractionIndex(null);
    toggleModal();
  };

  const calculateDateForDay = (dayNumber) => {
    return new Date(
      startDate.getTime() + (dayNumber - 1) * 24 * 60 * 60 * 1000
    );
  };

  const addNewDay = () => {
    const newDayNumber = tempDays.length + 1;
    const newDate = calculateDateForDay(newDayNumber);

    if (newDate <= endDate) {
      setTempDays((prevDays) => [
        ...prevDays,
        { day: newDayNumber, date: newDate, attractions: [] },
      ]);
      setCurrentDay(newDayNumber);
    }
  };

  const addAttractionCard = () => {
    const updatedDays = [...tempDays];
    const dayIndex = currentDay - 1;

    if (updatedDays[dayIndex].attractions.length < 10) {
      updatedDays[dayIndex].attractions.push({
        name: "Add New Attractions",
        isPlaceholder: true,
      });
      setTempDays(updatedDays);
    }
  };

  const removeDay = (dayNumber) => {
    if (dayNumber === 1) return;

    const updatedDays = tempDays.filter((item) => item.day !== dayNumber);
    const reindexedDays = updatedDays.map((item, index) => ({
      ...item,
      day: index + 1,
      date: calculateDateForDay(index + 1),
    }));
    setTempDays(reindexedDays);
    setCurrentDay((prev) =>
      prev > reindexedDays.length ? reindexedDays.length : prev
    );
  };

  const removeAttraction = (index) => {
    const updatedDays = [...tempDays];
    updatedDays[currentDay - 1].attractions.splice(index, 1);
    setTempDays(updatedDays);
  };

  const saveDaysToFirestore = async () => {
    if (loading) {
      console.log("Save process already in progress. Exiting function.");
      return; // Prevent duplicate saves
    }

    const day1 = tempDays.find((day) => day.day === 1);

    // Validate Day 1 attractions
    if (!day1 || day1.attractions.length === 0) {
      console.log("Validation failed: Day 1 does not have any attractions.");
      alert("Please add at least one attraction to Day 1 before proceeding.");
      return;
    }

    console.log("Validation passed: Day 1 has attractions.");
    setLoading(true); // Start loading state

    try {
      console.log("Parsed trip data:", parsedTripData);

      // Generate custom timestamp
      const customCreatedAt = new Date();
      console.log("Custom timestamp generated:", customCreatedAt);

      // Create trip in Firestore and get the tripId
      console.log("Creating trip document in Firestore...");
      const tripRef = firestore().collection("trips").doc();
      const tripId = tripRef.id; // Retrieve the generated tripId
      console.log("Generated tripId:", tripId);

      // Save trip data
      await tripRef.set({
        createdAt: firestore.FieldValue.serverTimestamp(), // Firebase timestamp
        tripName: parsedTripData.tripName || "",
        startDate: firestore.Timestamp.fromDate(
          new Date(parsedTripData.startDate)
        ),
        endDate: firestore.Timestamp.fromDate(new Date(parsedTripData.endDate)),
        isEvent: parsedTripData.isEvent || false,
        description: parsedTripData.description || "",
        image: parsedTripData.image || null,
        userId: parsedTripData.userId || userId, // Ensure userId is saved
      });
      console.log("Trip data saved successfully to Firestore.");

      // Create Group Chat
      console.log("Creating group chat...");
      const groupChatRef = ref(database, "groupChats/");
      const newGroupChat = {
        groupName: parsedTripData.tripName || "",
        members: [userId],
        tripId: tripId, // Link trip ID to the group
        createdAt: customCreatedAt.toISOString(),
      };

      // Iterate over each day in tempDays
      for (let i = 0; i < tempDays.length; i++) {
        const day = tempDays[i];

        // Check if the day document exists to avoid duplicates
        const dayQuery = await tripRef
          .collection("days")
          .where("dayNumber", "==", day.day)
          .get();
        let dayRef;
        if (!dayQuery.empty) {
          dayRef = dayQuery.docs[0].ref; // Use the existing document
        } else {
          dayRef = await tripRef.collection("days").add({
            createdAt: firestore.FieldValue.serverTimestamp(),
            dayDate: firestore.Timestamp.fromDate(day.date),
            dayNumber: day.day,
          });
        }

        // Fetch and order existing attractions by 'createdAt'
        const attractionsQuery = await dayRef
          .collection("attractions")
          .orderBy("createdAt", "asc")
          .get();

        // Get existing attractions and sort them by 'createdAt'
        let attractions = attractionsQuery.docs.map((doc) => doc.data());

        if (parsedTripData.image) {
          newGroupChat.groupImg = parsedTripData.image;
        }

        // Push to Firebase Realtime Database
        const newGroupChatRef = await push(groupChatRef, newGroupChat);
        const groupId = newGroupChatRef.key; // Retrieve the group chat ID
        console.log("Group chat created successfully with ID:", groupId);

        // Link Group Chat ID to the Trip in Firestore
        console.log("Linking group chat ID to the trip in Firestore...");
        await tripRef.update({ groupChatId: groupId });
        console.log("Group chat ID linked successfully to the trip.");

        // Iterate over each day in tempDays
        console.log("Starting to save days and attractions...");
        for (let i = 0; i < tempDays.length; i++) {
          const day = tempDays[i];
          console.log(`Processing Day ${day.day}...`);

          const dayRef = await tripRef.collection("days").add({
            createdAt: firestore.FieldValue.serverTimestamp(),
            dayDate: firestore.Timestamp.fromDate(day.date),
            dayNumber: day.day,
          });
        }

        console.log(`Day ${day.day} saved successfully.`);

        for (let j = 0; j < day.attractions.length; j++) {
          const attraction = day.attractions[j];
          console.log(`Saving attraction ${j + 1} for Day ${day.day}...`);
          await dayRef.collection("attractions").add({
            placeName: attraction.name || "",
            placeImage: attraction.image || null,
            placeAddress: attraction.address || "",
            createdAt: firestore.FieldValue.serverTimestamp(), // Firebase timestamp
          });
          console.log(
            `Attraction ${j + 1} saved for Day ${day.day}:`,
            attraction
          );
        }
      }
      console.log("All days and attractions saved successfully.");

      // Pass the group chat ID to preview map
      console.log("Navigating to preview map...");
      router.push({
        pathname: "/previewmap",
        params: {
          attractions: JSON.stringify(
            day1.attractions.map((attraction) => ({
              name: attraction.name,
              address: attraction.address || "",
            }))
          ),
          tripName: parsedTripData.tripName,
          tripImage: parsedTripData.image,
        },
      });
      console.log("Navigation to preview map initiated.");
    } catch (error) {
      console.error("Error saving to Firestore:", error);
    } finally {
      console.log("Resetting loading state.");
      setLoading(false); // Stop loading state
    }
  };

  return (
    <ScrollView
      className={`flex-1 px-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}
    >
      <ScrollView horizontal className="flex-row mb-4">
        {tempDays.map((item) => (
          <View key={item.day} className="flex-row items-center">
            <TouchableOpacity
              className={`items-center border-b-[3px] ${
                currentDay === item.day
                  ? "border-primary"
                  : "border-transparent"
              } px-4 py-2`}
              onPress={() => setCurrentDay(item.day)}
            >
              <Text
                className={`text-lg font-sbold ${
                  darkMode ? "text-white" : "text-black"
                }`}
              >{`Day ${item.day}`}</Text>
              <Text
                className={`text-xs font-sregular ${
                  darkMode ? "text-gray-400" : "text-gray-600"
                }`}
              >
                {item.date.toDateString()}
              </Text>
            </TouchableOpacity>
            {item.day !== 1 && (
              <TouchableOpacity
                onPress={() => removeDay(item.day)}
                className="ml-2 w-5 h-5 justify-center items-center rounded-full bg-[#0883AA]"
              >
                <FontAwesome name="close" size={15} color="white" />
              </TouchableOpacity>
            )}
          </View>
        ))}
        <TouchableOpacity
          className="p-2 ml-2 bg-gray-200 rounded-full"
          onPress={addNewDay}
          disabled={
            tempDays.length >= 7 ||
            calculateDateForDay(tempDays.length + 1) > endDate
          }
          style={{
            width: 40,
            height: 40,
            justifyContent: "center",
            alignItems: "center",
            marginTop: 5,
            opacity: tempDays.length >= totalDays ? 0.5 : 1,
          }}
        >
          <FontAwesome6 name="plus" size={24} color="black" />
        </TouchableOpacity>
      </ScrollView>

      <View className="flex items-end">
        {currentDay <= tempDays.length &&
          tempDays[currentDay - 1]?.attractions.map((attraction, index) => (
            <View key={index} className="flex-row mb-4">
              <View className="flex items-center justify-center mr-2">
                <Text className="font-sbold text-white bg-gray-500 p-1 px-2.5 rounded-full">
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
              <View className="flex-1">
                {attraction.isPlaceholder ? (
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
                ) : (
                  <TouchableOpacity
                    className="rounded-lg overflow-hidden shadow-md"
                    onPress={() => {
                      setSelectedAttractionIndex(index);
                      toggleModal();
                    }}
                  >
                    {attraction.image && (
                      <Image
                        source={{ uri: attraction.image }}
                        style={{ width: "100%", height: 115 }}
                        className="rounded-t-lg"
                      />
                    )}
                    <View
                      className={`bg-white p-3 rounded-b-lg ${
                        darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
                      }`}
                    >
                      <Text
                        className={`text-lg font-sbold ${
                          darkMode ? "text-white" : "text-black"
                        }`}
                      >
                        {attraction.name}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  onPress={() => removeAttraction(index)}
                  style={{
                    position: "absolute",
                    top: 10,
                    right: 10,
                    opacity:
                      tempDays[currentDay - 1].attractions.length === 1 ? 0 : 1,
                  }}
                >
                  <FontAwesome6
                    name="trash"
                    size={20}
                    color={darkMode ? "white" : "black"}
                  />
                </TouchableOpacity>
              </View>
            </View>
          ))}

        <View className="flex items-center justify-center w-11/12 mb-16">
          {tempDays[currentDay - 1]?.attractions.length < 10 ? (
            <TouchableOpacity
              className="flex items-center gap-2 bg-primary py-5 px-[125px] mt-3 rounded-lg"
              onPress={addAttractionCard}
            >
              <FontAwesome6 name="plus" size={30} color="white" />
              <Text className="text-white font-smedium">Add More</Text>
            </TouchableOpacity>
          ) : (
            <Text className="mt-3 text-gray-500 font-smedium">
              Max limit of 10 attractions reached!
            </Text>
          )}
          <TouchableOpacity
            className="items-center py-5 mt-5 mr-2 border rounded-lg px-28 border-primary"
            onPress={saveDaysToFirestore}
            disabled={loading}
          >
            <Text className="font-sbold text-primary">Save and Next</Text>
          </TouchableOpacity>
        </View>
      </View>

      <Places
        isModalVisible={isModalVisible}
        toggleModal={toggleModal}
        handleNextPress={handleNextPress}
      />
    </ScrollView>
  );
};

export default Details;
