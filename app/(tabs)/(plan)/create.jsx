import React, { useState } from "react";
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

const Create = () => {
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
    <View className="flex-1 p-4">
      <ScrollView className="flex-1">
        {/* Image Uploader */}
        <TouchableOpacity
          onPress={pickImage}
          className="mb-5 items-center justify-center h-52 border border-gray-300 rounded-lg overflow-hidden"
        >
          {image ? (
            <Image source={{ uri: image }} className="w-full h-full" />
          ) : (
            <View className="items-center justify-center h-full w-full bg-gray-200">
              <Text className="font-smedium">Upload Image</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Trip Name Input */}
        <Text className="font-smedium mb-2">Trip Name</Text>
        <TextInput
          className="h-10 border border-gray-300 rounded-lg px-3 mb-4"
          value={tripName}
          onChangeText={setTripName}
        />

        {/* Start Date Input */}
        <Text className="font-smedium mb-2">Start Date</Text>
        <TouchableOpacity
          className="h-10 border border-gray-300 rounded-lg px-3 mb-4 justify-center font-sregular"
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
        <Text className="font-smedium mb-2">End Date</Text>
        <TouchableOpacity
          className="h-10 border border-gray-300 rounded-lg px-3 mb-4 justify-center font-sregular"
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
          <CheckBox value={isEvent} onValueChange={setIsEvent} />
          <Text className="ml-2 font-smedium">Set as Event</Text>
        </View>

        {/* Conditionally Show Description Input */}
        {isEvent && (
          <View>
            <Text className="font-smedium mb-2">Description</Text>
            <TextInput
              className="h-28 border border-gray-300 rounded-lg px-3 mb-4 text-top"
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>
        )}

        {/* Next and Cancel Buttons */}
        <View className="flex-row justify-between">
          <TouchableOpacity
            className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center"
            onPress={createTrip}
          >
            <Text className="font-sbold text-black">Next</Text>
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
