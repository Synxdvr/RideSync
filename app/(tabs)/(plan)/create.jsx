import React, { useState, useContext } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import CheckBox from "@react-native-community/checkbox";
import firestore from "@react-native-firebase/firestore";
import storage from "@react-native-firebase/storage"; // Firebase Storage import
import { DarkModeContext } from "../../../context/Darkmode";

const Create = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [tripName, setTripName] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isEvent, setIsEvent] = useState(false);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const navigation = useNavigation();

  // Handle Image Upload
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri); // Corrected image URI access
    }
  };

  // Upload Image to Firebase Storage
  const uploadImage = async (uri) => {
    const fileName = uri.substring(uri.lastIndexOf("/") + 1); // Extract file name from URI
    const reference = storage().ref(fileName); // Create a reference to Firebase Storage

    await reference.putFile(uri); // Upload image to Firebase Storage
    const url = await reference.getDownloadURL(); // Get download URL for the uploaded image
    return url;
  };

  // Date picker handlers
  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setShowEndDatePicker(false);
    setEndDate(currentDate);
  };

  // Create Trip with days in Firestore
  const createTrip = async () => {
    try {
      let imageUrl = null;
      if (image) {
        imageUrl = await uploadImage(image);
      }

      const tripData = {
        tripName,
        startDate: startDate,
        endDate: endDate,
        isEvent,
        description: isEvent ? description : "",
        image: imageUrl,
        createdAt: firestore.FieldValue.serverTimestamp(),
      };

      const tripRef = await firestore().collection("trips").add(tripData);

      // Create days subcollection and add days between start and end dates
      const start = new Date(startDate);
      const end = new Date(endDate);
      let dayCounter = 1;

      while (start <= end) {
        const dayRef = tripRef.collection("days").doc();
        await dayRef.set({
          dayDate: start,
          createdAt: firestore.FieldValue.serverTimestamp(),
          [`day_${dayCounter}`]: true,
        });
        start.setDate(start.getDate() + 1); // Increment to next day
        dayCounter++;
      }

      navigation.navigate("details", { tripId: tripRef.id });
    } catch (error) {
      console.error("Error creating trip:", error);
    }
  };

  return (
    <View className={`flex-1 p-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <ScrollView className="flex-1">
        {/* Image Uploader */}
        <TouchableOpacity
          onPress={pickImage}
          className="items-center justify-center mb-5 overflow-hidden border border-gray-300 rounded-lg h-52"
        >
          {image ? (
            <Image source={{ uri: image }} className="w-full h-full" />
          ) : (
            <View
              className={`items-center justify-center w-full h-full ${
                darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
              }`}
            >
              <Text
                className={`font-smedium ${
                  darkMode ? "text-white" : "text-black"
                }`}
              >
                Upload Image
              </Text>
            </View>
          )}
        </TouchableOpacity>
        {/* Trip Name Input */}
        <Text
          className={`mb-2 font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          Trip Name
        </Text>
        <TextInput
          className="h-10 px-3 mb-4 border border-gray-300 rounded-lg"
          value={tripName}
          onChangeText={setTripName}
        />
        {/* Start Date Input */}
        <Text
          className={`mb-2 font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          Start Date
        </Text>
        <TouchableOpacity
          className="justify-center h-10 px-3 mb-4 border border-gray-300 rounded-lg font-sregular"
          onPress={() => setShowStartDatePicker(true)}
        >
          <Text className="font-sregular">{startDate.toDateString()}</Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartDateChange}
            className="font-sregular"
          />
        )}
        {/* End Date Input */}
        <Text
          className={`mb-2 font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          End Date
        </Text>
        <TouchableOpacity
          className="justify-center h-10 px-3 mb-4 border border-gray-300 rounded-lg font-sregular"
          onPress={() => setShowEndDatePicker(true)}
        >
          <Text className="font-sregular">{endDate.toDateString()}</Text>
        </TouchableOpacity>
        {showEndDatePicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndDateChange}
            className="font-sregular"
          />
        )}
        {/* Checkbox */}
        <View className="flex-row items-center mb-4">
          <CheckBox
            value={isEvent}
            onValueChange={setIsEvent}
            tintColors={{
              true: darkMode ? "#fff" : "#000",
              false: darkMode ? "#fff" : "#000",
            }}
          />
          <Text
            className={`ml-2 font-smedium ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Set as Event
          </Text>
        </View>
        {/* Conditionally Show Description Input */}
        {isEvent && (
          <View>
            <Text
              className={`mb-2 font-smedium ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Description
            </Text>
            <TextInput
              className="px-3 mb-4 border border-gray-300 rounded-lg h-28 text-top"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>
        )}
        {/* Buttons */}
        <View className="items-center w-full">
          <TouchableOpacity
            className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center"
            onPress={createTrip}
          >
            <Text className="text-black font-sbold">Next</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border border-[#0883AA] p-4 rounded-lg w-[90%] items-center"
            onPress={() => navigation.navigate("plan")}
          >
            <Text className="font-sbold text-[#0883AA]">Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default Create;
