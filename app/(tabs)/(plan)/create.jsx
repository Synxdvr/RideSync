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

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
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

  const prepareTripData = async () => {
    console.log("Start Date before navigating:", startDate);
    console.log("End Date before navigating:", endDate);

    let imageUrl = null;
    if (image) {
      imageUrl = await uploadImage(image);
    }

    const tripData = {
      tripName,
      startDate: startDate.toISOString(), // Convert to ISO string
      endDate: endDate.toISOString(),
      isEvent,
      description: isEvent ? description : "",
      image: imageUrl,
    };

    console.log("Navigating with tripData:", tripData); // Log the data being sent

    navigation.navigate("details", {
      tripData: {
        tripName,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        isEvent,
        description: isEvent ? description : "",
        image: imageUrl,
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
            className="bg-[#0883AA] p-4 rounded-lg w-[45%] items-center"
            onPress={prepareTripData}
          >
            <Text className="font-sbold text-black">Next</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className="border border-[#0883AA] p-4 rounded-lg w-[45%] items-center"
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
