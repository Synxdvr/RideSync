import { View, Text } from "react-native";
import React from "react";
import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { useTailwind } from "nativewind";
import DateTimePicker from "@react-native-community/datetimepicker";

const colors = {
  primary: {
    DEFAULT: "#0883AA",
    dark: "#0997C2",
  },
};

const create = () => {
  const [tripName, setTripName] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [isEvent, setIsEvent] = useState(false);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  // Handle Image Upload
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.All,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setImage(result.uri);
    }
  };

  // Date picker handlers
  const onStartDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || startDate;
    setShowStartDatePicker(Platform.OS === "ios");
    setStartDate(currentDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setShowEndDatePicker(Platform.OS === "ios");
    setEndDate(currentDate);
  };
  return (
    <View className="flex-1 p-4">
      <View className="flex-row justify-between items-center mb-5 mt-1">
        <TouchableOpacity onPress={() => router.push("/plan")}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text className="text-xl font-sbold">Create Trip</Text>
      </View>
      <ScrollView className="flex-1">
        {/* Image Uploader */}
        <TouchableOpacity
          onPress={pickImage}
          style={styles.imageUploadContainer}
        >
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text>Upload Image</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Trip Name Input */}
        <Text className="font-smedium">Trip Name</Text>
        <TextInput
          style={styles.input}
          placeholder="Trip Name"
          value={tripName}
          onChangeText={setTripName}
        />

        {/* Start Date Input */}
        <Text className="font-smedium">Start Dates</Text>
        <TouchableOpacity
          onPress={() => setShowStartDatePicker(true)}
          style={styles.input}
        >
          <Text>{startDate.toDateString()}</Text>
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
        <Text className="font-smedium">End Dates</Text>
        <TouchableOpacity
          onPress={() => setShowEndDatePicker(true)}
          style={styles.input}
        >
          <Text>{endDate.toDateString()}</Text>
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
        <View style={styles.checkboxContainer}>
          <CheckBox value={isEvent} onValueChange={setIsEvent} />
          <Text style={styles.label}>Set as Event</Text>
        </View>

        {/* Conditionally Show Description Input */}
        {isEvent && (
          <TextInput
            style={styles.input}
            placeholder="Description"
            value={description}
            onChangeText={setDescription}
            multiline
          />
        )}

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.nextButton}>
            <Text style={styles.nextButtonText}>Next</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.push("/plan")}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  imageUploadContainer: {
    marginBottom: 20,
    alignItems: "center",
    justifyContent: "center",
    height: 200,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 10,
    overflow: "hidden",
  },
  imagePlaceholder: {
    alignItems: "center",
    justifyContent: "center",
    height: "100%",
    width: "100%",
    backgroundColor: "#f0f0f0",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  input: {
    height: 40,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 15,
  },
  checkboxContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  label: {
    marginLeft: 8,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  nextButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginRight: 10,
    alignItems: "center",
  },
  nextButtonText: {
    color: "#000",
    fontWeight: "bold",
  },
  cancelButton: {
    borderColor: colors.primary.DEFAULT,
    borderWidth: 1,
    padding: 15,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
});
export default create;
