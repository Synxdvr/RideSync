import React, { useState, useContext } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import * as ImagePicker from "expo-image-picker";
import DateTimePicker from "@react-native-community/datetimepicker";
import CheckBox from "@react-native-community/checkbox";
import storage from "@react-native-firebase/storage";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import { router } from "expo-router";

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

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    const fileName = uri.substring(uri.lastIndexOf("/") + 1);
    const reference = storage().ref(fileName);

    await reference.putFile(uri);
    const url = await reference.getDownloadURL();
    return url;
  };

  const validateInputs = () => {
    const currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0); // Set currentDate to midnight
    const normalizedStartDate = new Date(startDate);
    normalizedStartDate.setHours(0, 0, 0, 0); // Set startDate to midnight

    // Check if trip name is provided
    if (!tripName.trim()) {
      Alert.alert("Validation Error", "Trip Name is required.");
      return false;
    }

    // Check if the start date is before the current date
    if (normalizedStartDate < currentDate) {
      Alert.alert(
        "Validation Error",
        "Start Date must not be before the current date."
      );
      return false;
    }

    // Check if the start date is before or equal to the end date
    if (normalizedStartDate > endDate) {
      Alert.alert(
        "Validation Error",
        "Start Date must be earlier than or equal to End Date."
      );
      return false;
    }

    // Check if the end date is within 7 days of the start date
    const differenceInTime = endDate.getTime() - startDate.getTime();
    const differenceInDays = differenceInTime / (1000 * 3600 * 24);
    if (differenceInDays > 7) {
      Alert.alert(
        "Validation Error",
        "End Date must not be more than 7 days after the Start Date."
      );
      return false;
    }

    return true;
  };

  const prepareTripData = async () => {
    // Validate inputs before proceeding
    if (!validateInputs()) {
      return;
    }

    let imageUrl = null;
    if (image) {
      imageUrl = await uploadImage(image);
    }

    const tripData = {
      tripName,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      isEvent,
      description: isEvent ? description : "",
      image: imageUrl,
      createdAt: firestore.FieldValue.serverTimestamp(),
    };

    router.push({
      pathname: "/details",
      params: {
        tripData: JSON.stringify({ ...tripData }),
      },
    });
  };

  const onStartDateChange = (event, selectedDate) => {
    setShowStartDatePicker(false);
    if (selectedDate) setStartDate(selectedDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    setShowEndDatePicker(false);
    if (selectedDate) setEndDate(selectedDate);
  };

  const today = new Date();
  const maxDate = new Date();
  maxDate.setFullYear(today.getFullYear() + 1);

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
          className={`h-10 px-3 mb-4 border border-gray-300 rounded-lg ${
            darkMode ? " text-white" : "text-black"
          }`}
          value={tripName}
          onChangeText={setTripName}
          maxLength={30}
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
          <Text
            className={`font-sregular ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {startDate.toDateString()}
          </Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            minimumDate={today}
            maximumDate={maxDate}
            onChange={onStartDateChange}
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
          <Text
            className={`font-sregular ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {endDate.toDateString()}
          </Text>
        </TouchableOpacity>
        {showEndDatePicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            minimumDate={today}
            maximumDate={maxDate}
            onChange={onEndDateChange}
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
              className={`px-3 mb-4 border border-gray-300 rounded-lg h-28 text-top ${darkMode ? "text-white" : "text-black"}`}
              maxLength={500}
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>
        )}
        {/* Next and Cancel Buttons */}
        <View className="flex-row justify-between">
          <TouchableOpacity
            className="border border-primary p-4 rounded-lg w-[45%] items-center"
            onPress={() => navigation.navigate("plan")}
          >
            <Text className="font-sbold text-primary">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="bg-primary p-4 rounded-lg w-[45%] items-center"
            onPress={prepareTripData}
          >
            <Text className="text-black font-sbold">Next</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default Create;