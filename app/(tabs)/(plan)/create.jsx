import React, { useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import DateTimePicker from "@react-native-community/datetimepicker";
import CheckBox from "@react-native-community/checkbox";

const colors = {
  primary: {
    DEFAULT: "#0883AA",
    dark: "#0997C2",
  },
};

const Create = () => {
  // Capitalize the component name
  const [tripName, setTripName] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [isEvent, setIsEvent] = useState(false);
  const [description, setDescription] = useState("");
  const [image, setImage] = useState(null);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);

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
    setShowStartDatePicker(false);
    setStartDate(currentDate);
  };

  const onEndDateChange = (event, selectedDate) => {
    const currentDate = selectedDate || endDate;
    setShowEndDatePicker(false);
    setEndDate(currentDate);
  };

  return (
    <View className="flex-1 p-4">
      <View
        className="flex-row justify-between items-center mb-5 mt-1"
        style={styles.headerContainer}
      >
        <TouchableOpacity onPress={() => router.push("/plan")}>
          <Ionicons name="arrow-back" size={24} color="#000" />
        </TouchableOpacity>

        <Text className="text-xl font-sbold" style={styles.headerTitle}>
          Create Trip
        </Text>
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
        <Text className="font-smedium mb-2">Trip Name</Text>
        <TextInput
          style={styles.input}
          value={tripName}
          onChangeText={setTripName}
        />

        {/* Start Date Input */}
        <Text className="font-smedium mb-2">Start Dates</Text>
        <TouchableOpacity
          className="font-sregular"
          onPress={() => setShowStartDatePicker(true)}
          style={styles.input}
        >
          <Text className="font-sregular">{startDate.toDateString()}</Text>
        </TouchableOpacity>
        {showStartDatePicker && (
          <DateTimePicker
            className="font-sregular"
            value={startDate}
            mode="date"
            display="default"
            onChange={onStartDateChange}
          />
        )}

        {/* End Date Input */}
        <Text className="font-smedium mb-2">End Dates</Text>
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
          <View>
            <Text className="font-smedium mb-2">Description</Text>
            <TextInput
              style={[styles.input, styles.descriptionInput]}
              value={description}
              onChangeText={setDescription}
              multiline
            />
          </View>
        )}

        {/* Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.nextButton}>
            <Text className="font-sregular" style={styles.nextButtonText}>
              Next
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={() => router.push("/plan")}
          >
            <Text className="font-sregular" style={styles.cancelButtonText}>
              Cancel
            </Text>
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
  descriptionInput: {
    height: 120,
    textAlignVertical: "top",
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
    flexDirection: "column",
    alignItems: "center",
    width: "100%",
  },
  nextButton: {
    backgroundColor: colors.primary.DEFAULT,
    padding: 15,
    borderRadius: 8,
    width: "90%",
    marginBottom: 10,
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
    width: "90%",
    alignItems: "center",
  },
  cancelButtonText: {
    color: colors.primary.DEFAULT,
    fontWeight: "bold",
  },
  headerContainer: {
    position: "relative", // Ensures the text can be positioned absolutely
  },
  headerTitle: {
    position: "absolute", // Absolutely position the text
    left: "50%", // Start from the middle of the container
    transform: [{ translateX: -50 }], // Adjust text to be perfectly centered
  },
});

export default Create;
