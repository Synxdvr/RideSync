import React, { useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  TextInput,
  Alert,
  BackHandler,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useFocusEffect } from "@react-navigation/native";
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
  const [isNextDisabled, setIsNextDisabled] = useState(true);
  const [errors, setErrors] = useState({});
  const navigation = useNavigation();
  const [selectedOption, setSelectedOption] = useState("");
  const [showTimePicker, setShowTimePicker] = useState(false);
  // Separate state for showing the date and time pickers for both start and end dates
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showStartTimePicker, setShowStartTimePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [showEndTimePicker, setShowEndTimePicker] = useState(false);
  const [showErrors, setShowErrors] = useState({
    tripName: false,
    selectedOption: false,
  });
  const [isFormDirty, setIsFormDirty] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    validateNextButton();
  }, [tripName, startDate, endDate, isEvent, description, selectedOption]);

  useEffect(() => {
    setIsFormDirty(
      tripName.trim() !== "" ||
        description.trim() !== "" ||
        image !== null ||
        selectedOption !== ""
    );
  }, [tripName, description, image, selectedOption]);

  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        if (isFormDirty) {
          Alert.alert(
            "Unsaved Changes",
            "You have unsaved changes. Are you sure you want to leave?",
            [
              { text: "Cancel", style: "cancel", onPress: () => {} },
              {
                text: "Discard",
                style: "destructive",
                onPress: () => navigation.goBack(),
              },
            ]
          );
          return true;
        }
        return false;
      };

      BackHandler.addEventListener("hardwareBackPress", onBackPress);

      return () =>
        BackHandler.removeEventListener("hardwareBackPress", onBackPress);
    }, [isFormDirty])
  );

  const handleNavigation = (route) => {
    if (isFormDirty) {
      Alert.alert(
        "Unsaved Changes",
        "You have unsaved changes. Are you sure you want to leave?",
        [
          { text: "Cancel", style: "cancel", onPress: () => {} },
          {
            text: "Leave",
            style: "destructive",
            onPress: () => navigation.navigate(route),
          },
        ]
      );
    } else {
      navigation.navigate(route);
    }
  };

  const validateNextButton = () => {
    let errors = {};

    if (!tripName.trim()) {
      errors.tripName = "Trip Name is required.";
    }

    if (!selectedOption) {
      errors.selectedOption = "Please select a vehicle option.";
    }

    // Compare dates ignoring time
    const normalizedStartDate = new Date(
      startDate.getFullYear(),
      startDate.getMonth(),
      startDate.getDate()
    );
    const normalizedEndDate = new Date(
      endDate.getFullYear(),
      endDate.getMonth(),
      endDate.getDate()
    );

    if (normalizedStartDate > normalizedEndDate) {
      errors.date = "Start Date must be earlier than or equal to End Date.";
    } else if (normalizedStartDate.getTime() === normalizedEndDate.getTime()) {
      if (endDate < startDate) {
        errors.time =
          "End Time must not be earlier than Start Time on the same day.";
      }
    }

    const differenceInTime = endDate.getTime() - startDate.getTime();
    const differenceInDays = differenceInTime / (1000 * 3600 * 24);
    if (differenceInDays >= 6) {
      errors.date =
        "End Date must not be more than 7 days after the Start Date.";
    }

    // Check if the event is more than 1 hour in the past
    if (isEvent) {
      const currentTime = new Date();
      const oneHourAgo = new Date(currentTime.getTime() - 60 * 60 * 1000);
      if (startDate < oneHourAgo) {
        errors.startDate = "Event cannot start more than 1 hour in the past.";
      }
    }

    if (isEvent && !description.trim()) {
      errors.description = "Description is required for events.";
    }

    setErrors(errors);
    setIsNextDisabled(Object.keys(errors).length > 0);
  };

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

  const prepareTripData = async () => {
    if (isNextDisabled) return;
    setIsLoading(true);

    let imageUrl = null;
    if (image) {
      imageUrl = await uploadImage(image);
    }

    // Set end date to the end of the day
    const adjustedEndDate = new Date(endDate);
    adjustedEndDate.setHours(23, 59, 59, 999);

    const tripData = {
      tripName,
      startDate: startDate.toISOString(),
      endDate: adjustedEndDate.toISOString(),
      isEvent,
      description: isEvent ? description : "",
      image: imageUrl,
      vehicle: selectedOption,
      createdAt: firestore.FieldValue.serverTimestamp(),
    };

    router.push({
      pathname: "/details",
      params: {
        tripData: JSON.stringify({ ...tripData }),
      },
    });

    setIsLoading(false);
  };

  const onStartDateChange = (event, selectedDate) => {
    console.log("Date picked:", selectedDate);
    setShowStartDatePicker(false);
    if (selectedDate) {
      setStartDate(selectedDate);
      setShowStartTimePicker(true);
    }
  };

  const onStartTimeChange = (event, selectedTime) => {
    console.log("Time picked:", selectedTime);
    setShowStartTimePicker(false);
    if (selectedTime) {
      const updatedDateTime = new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate(),
        selectedTime.getHours(),
        selectedTime.getMinutes()
      );
      setStartDate(updatedDateTime);
    }
  };

  const onEndDateChange = (event, selectedDate) => {
    console.log("Date picked:", selectedDate);
    setShowEndDatePicker(false);
    if (selectedDate) {
      setEndDate(selectedDate);
      setShowEndTimePicker(true);
    }
  };

  const onEndTimeChange = (event, selectedTime) => {
    console.log("Time picked:", selectedTime);
    setShowEndTimePicker(false);
    if (selectedTime) {
      const updatedDateTime = new Date(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate(),
        selectedTime.getHours(),
        selectedTime.getMinutes()
      );
      setEndDate(updatedDateTime);
    }
  };

  const handleTripNameChange = (text) => {
    setTripName(text);
    setShowErrors((prev) => ({ ...prev, tripName: true }));
    validateNextButton();
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    setShowErrors((prev) => ({ ...prev, selectedOption: true }));
    validateNextButton();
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
          className={`h-10 px-3 mb-1 border border-gray-300 rounded-lg ${
            darkMode ? " text-white" : "text-black"
          }`}
          value={tripName}
          onChangeText={handleTripNameChange}
          maxLength={30}
          onBlur={() => setShowErrors((prev) => ({ ...prev, tripName: true }))}
        />
        {showErrors.tripName && errors.tripName && (
          <Text className="text-red-500 text-xs mb-4">{errors.tripName}</Text>
        )}
        {/* Start Date Input */}
        <Text
          className={`mb-2 font-smedium ${
            darkMode ? "text-white" : "text-black"
          }`}
        >
          Start Date
        </Text>
        <TouchableOpacity
          className="justify-center h-10 px-3 mb-1 border border-gray-300 rounded-lg font-sregular"
          onPress={() => setShowStartDatePicker(true)}
        >
          <Text
            className={`font-sregular ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {startDate.toDateString()} at {startDate.toLocaleTimeString()}
          </Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartDateChange}
            minimumDate={today}
            maximumDate={maxDate}
          />
        )}
        {showStartTimePicker && (
          <DateTimePicker
            value={startDate}
            mode="time"
            display="default"
            onChange={onStartTimeChange}
          />
        )}

        {/* Display error for startDate if applicable */}
        {errors.startDate && (
          <Text className="text-red-500 text-xs mb-4">{errors.startDate}</Text>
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
          className="justify-center h-10 px-3 mb-1 border border-gray-300 rounded-lg font-sregular"
          onPress={() => setShowEndDatePicker(true)}
        >
          <Text
            className={`font-sregular ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            {endDate.toDateString()} at {endDate.toLocaleTimeString()}
          </Text>
        </TouchableOpacity>
        {showEndDatePicker && (
          <DateTimePicker
            value={endDate}
            mode="date"
            display="default"
            onChange={onEndDateChange}
            minimumDate={today}
            maximumDate={maxDate}
          />
        )}
        {showEndTimePicker && (
          <DateTimePicker
            value={endDate}
            mode="time"
            display="default"
            onChange={onEndTimeChange}
          />
        )}

        {errors.date && (
          <Text className="text-red-500 text-xs mb-4">{errors.date}</Text>
        )}

        {errors.time && (
          <Text className="text-red-500 text-xs mb-4">{errors.time}</Text>
        )}

        {/* Mode of Transportation */}
        <View className="mb-4">
          <Text
            className={`text-xl font-sbold ${
              darkMode ? "text-white" : "text-black"
            }`}
          >
            Preferred Vehicle
          </Text>

          {["Car", "Motorcycle", "Bicycle"].map((option) => (
            <TouchableOpacity
              key={option}
              onPress={() => handleOptionSelect(option)}
              className="flex-row items-center mt-2"
            >
              <View
                className={`w-5 h-5 rounded-full border-2 ${
                  selectedOption === option
                    ? "bg-primary border-primary"
                    : "border-gray-400"
                }`}
              />
              <Text
                className={`ml-2 font-sregular ${
                  darkMode ? "text-white" : "text-black"
                }`}
              >
                {option}
              </Text>
            </TouchableOpacity>
          ))}
          {showErrors.selectedOption && errors.selectedOption && (
            <Text className="text-red-500 text-xs mb-4">
              {errors.selectedOption}
            </Text>
          )}
        </View>

        {/* Checkbox */}
        <View className="flex-row items-center mb-4">
          <CheckBox
            value={isEvent}
            onValueChange={(value) => {
              setIsEvent(value);
              validateNextButton();
            }}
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
              className={`px-3 mb-1 border border-gray-300 rounded-lg h-28 text-top ${darkMode ? "text-white" : "text-black"}`}
              maxLength={500}
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                validateNextButton();
              }}
              multiline
            />
            <Text
              className={`text-right mb-4 ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              {description.length} / 500 characters
            </Text>
            {errors.description && (
              <Text className="text-red-500 text-xs mb-4">
                {errors.description}
              </Text>
            )}
          </View>
        )}
        {/* Next and Cancel Buttons */}
        <View className="flex-row justify-between">
          <TouchableOpacity
            className="border border-primary p-4 rounded-lg w-[45%] items-center"
            onPress={() => handleNavigation("plan")}
          >
            <Text className="font-sbold text-primary">Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            className={`p-4 rounded-lg w-[45%] items-center ${
              isNextDisabled || isLoading ? "bg-gray-400" : "bg-primary"
            }`}
            onPress={prepareTripData}
            disabled={isNextDisabled || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-sbold">Next</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

export default Create;
