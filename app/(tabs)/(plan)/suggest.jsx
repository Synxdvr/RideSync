import React, { useState, useContext, useRef } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";
import RBSheet from "react-native-raw-bottom-sheet"; // Importing the bottom sheet component
import { DarkModeContext } from "../../../context/Darkmode";

const genAI = new GoogleGenerativeAI("AIzaSyDOH7hg5kpU1YP-UcrFRQXVOgmRTayTIsw");
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const Suggest = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [destination, setDestination] = useState("");
  const [activity, setActivity] = useState("");
  const [open, setOpen] = useState(false);
  const [whoWith, setWhoWith] = useState(""); // State for "Who are you going with?"
  const [budgetMin, setBudgetMin] = useState(""); // State for Min budget
  const [budgetMax, setBudgetMax] = useState(""); // State for Max budget
  const bottomSheetRef = useRef(); // Ref for Bottom Sheet

  // Function to handle API call to Google Generative AI
  const getSuggestions = async () => {
    if (!activity || !destination) return; // Prevent API call if input is empty

    try {
      const prompt = `I need personalized suggestions for activities in ${destination} based on the following criteria:
        1. Activity Type: ${activity}
        2. Who are you going with: ${whoWith}
        3. What's your budget?: Min: ${budgetMin}, Max: ${budgetMax} (Note: Currency is Php)
        4. Suggest duration to maximize the trip: (Short visit or extended stay?)
        5. Best time to visit ${destination}: (Seasonal preferences)

        Please provide activity suggestions based on this information. 
      `;
      const result = await model.generateContent(prompt);

      // Extract the suggestion text
      const suggestionText =
        result?.response?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (suggestionText) {
        setSuggestions(suggestionText.split("\n")); // Split suggestions into array
        bottomSheetRef.current.open(); // Open the bottom sheet
      } else {
        console.error(
          "Error: No valid suggestions found.",
          result?.response?.candidates
        );
        setSuggestions(["No suggestions available. Please try again later."]);
        bottomSheetRef.current.open(); // Open the bottom sheet
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions(["An error occurred. Please try again later."]);
      bottomSheetRef.current.open(); // Open the bottom sheet
    }
  };

  const handleOptionClick = (option) => {
    setSelectedOptions((prevOptions) =>
      prevOptions.includes(option)
        ? prevOptions.filter((item) => item !== option)
        : [...prevOptions, option]
    );
  };

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <FlatList
        data={[]}
        ListHeaderComponent={
          <View className="px-4 flex-1 justify-center">
            {/* Title */}
            <Text
              className={`mb-6 text-2xl text-center font-sbold ${darkMode ? "text-white" : "text-black"}`}
            >
              AISuggest
            </Text>

            {/* Input Fields */}
            <View className="w-full mb-4">
              <View
                className={`flex-row items-center px-4 py-3 mb-4 rounded-full ${darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"}`}
              >
                <TextInput
                  placeholder="Where do you want to go?"
                  placeholderTextColor={darkMode ? "white" : "black"}
                  className={`flex-1 font-smedium ${darkMode ? "text-white" : "text-black"}`}
                  value={destination}
                  onChangeText={setDestination}
                />
              </View>
              <View
                className={`flex-row items-center px-4 py-3 mb-4 rounded-full ${darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"}`}
              >
                <TextInput
                  placeholder="What do you want to do?"
                  placeholderTextColor={darkMode ? "white" : "black"}
                  className={`flex-1 font-smedium ${darkMode ? "text-white" : "text-black"}`}
                  value={activity}
                  onChangeText={setActivity}
                />
              </View>
            </View>

            {/* Dropdown for "Who are you going with?" */}
            <View
              className={`flex-row items-center px-4 py-3 mb-5 rounded-full ${darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"}`}
            >
              <Text
                className={`font-smedium ${darkMode ? "text-white" : "text-black"} mr-3`}
              >
                Who are you going with?
              </Text>
              <DropDownPicker
                open={open}
                value={whoWith}
                items={[
                  { label: "Solo", value: "Solo" },
                  { label: "Couple", value: "Couple" },
                  { label: "Family", value: "Family" },
                  { label: "Friends", value: "Friends" },
                  { label: "Co-workers", value: "Co-workers" },
                ]}
                setOpen={setOpen}
                setValue={setWhoWith}
                style={{
                  width: 160,
                  backgroundColor: darkMode ? "#333" : "#f0f0f0",
                  borderRadius: 25,
                }}
                dropDownContainerStyle={{
                  width: 160,
                  height: 110,
                  backgroundColor: darkMode ? "#444" : "#fff",
                  paddingVertical: 5,
                }}
                scrollViewProps={{
                  nestedScrollEnabled: true,
                }}
                labelStyle={{
                  color: darkMode ? "white" : "black",
                }}
                arrowIconStyle={{
                  tintColor: darkMode ? "white" : "black",
                }}
                scrollEnabled={true}
              />
            </View>

            {/* Budget Range Inputs */}
            <View className="flex-row space-x-3 mb-4 mt-8">
              <TextInput
                placeholder="Min Budget"
                placeholderTextColor={darkMode ? "white" : "black"}
                className={`flex-1 font-smedium ${darkMode ? "text-white" : "text-black"}`}
                value={budgetMin}
                onChangeText={setBudgetMin}
                keyboardType="numeric"
              />
            </View>
            <View className="flex-row space-x-3 mb-4">
              <TextInput
                placeholder="Max Budget"
                placeholderTextColor={darkMode ? "white" : "black"}
                className={`flex-1 font-smedium ${darkMode ? "text-white" : "text-black"}`}
                value={budgetMax}
                onChangeText={setBudgetMax}
                keyboardType="numeric"
              />
            </View>

            {/* Suggest Button */}
            <TouchableOpacity
              className="self-center px-8 py-3 rounded-lg bg-primary border-primary"
              onPress={getSuggestions}
              disabled={!destination || !activity} // Disable if either input is empty
            >
              <Text className="text-white font-smedium">Get Suggestions</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Bottom Sheet for Suggestions */}
      <RBSheet
        ref={bottomSheetRef}
        height={400}
        openDuration={250}
        customStyles={{
          container: {
            backgroundColor: darkMode ? "#333" : "#fff",
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
          },
        }}
      >
        <FlatList
          data={suggestions}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({ item }) => (
            <View className="mb-2">
              <Text
                className={`font-smedium ${darkMode ? "text-white" : "text-black"}`}
              >
                {item}
              </Text>
            </View>
          )}
        />
        <TouchableOpacity
          className="absolute top-0 right-0 p-2"
          onPress={() => bottomSheetRef.current.close()} // Close the bottom sheet
        >
          <Icon name="x" size={24} color={darkMode ? "white" : "black"} />
        </TouchableOpacity>
      </RBSheet>
    </SafeAreaView>
  );
};

export default Suggest;
