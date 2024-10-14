import React, { useState } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";  // Import Google Generative AI
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";

const genAI = new GoogleGenerativeAI('AIzaSyDOH7hg5kpU1YP-UcrFRQXVOgmRTayTIsw');
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

const Suggest = () => {
  const [showNotify, setShowNotify] = useState(false); // Notify screen hidden initially
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [destination, setDestination] = useState('');
  const [activity, setActivity] = useState('');

  // Function to handle API call to Google Generative AI
  const getSuggestions = async () => {
    try {
      const prompt = `Suggest activities for ${activity} at ${destination} considering ${selectedOptions.join(', ')}`;

      const result = await model.generateContent(prompt);

      if (result.response && result.response.candidates && result.response.candidates[0]) {
        const suggestionText = result.response.candidates[0].text;
        const suggestionList = suggestionText.split('\n'); // Split suggestions by line (if multiline)
        setSuggestions(suggestionList); // Store the suggestions in an array
        setShowNotify(true);  // Show the notify screen with the suggestions
      } else {
        console.error("Error: Unexpected response format", result);
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleOptionClick = (option) => {
    // Toggle selection
    if (selectedOptions.includes(option)) {
      setSelectedOptions(selectedOptions.filter((item) => item !== option));
    } else {
      setSelectedOptions([...selectedOptions, option]);
    }
  };

  return (
    <SafeAreaView className="flex-1">
      {/* Suggest Screen (Always in the background) */}
      <ScrollView className="flex-1 p-5">
        <Text className="text-center text-2xl font-semibold mb-6">
          AISuggest
        </Text>

        {/* Input Fields */}
        <View className="w-full mb-4">
          <View className="bg-gray-200 rounded-full flex-row items-center px-4 py-3 mb-4 shadow">
            <TextInput
              placeholder="Where do you want to go?"
              placeholderTextColor="#A9A9A9"
              className="flex-1 text-gray-700"
              value={destination}
              onChangeText={setDestination}
            />
          </View>
          <View className="bg-gray-200 rounded-full flex-row items-center px-4 py-3 mb-4 shadow">
            <TextInput
              placeholder="What do you want to do?"
              placeholderTextColor="#A9A9A9"
              className="flex-1 text-gray-700"
              value={activity}
              onChangeText={setActivity}
            />
          </View>
        </View>

        {/* Options */}
        <View className="w-full mb-6">
          {["Outdoor Dining", "Indoor Dining", "Takeout", "Delivery", "Curbside Pickup"].map((option, index) => (
            <TouchableOpacity
              key={index}
              className="flex-row items-center mb-2"
              onPress={() => handleOptionClick(option)}
            >
              <View
                className={`w-5 h-5 mr-3 border border-gray-400 rounded-full ${
                  selectedOptions.includes(option) ? "bg-[#0883AA]" : "bg-white"
                }`}
              />
              <Text className="text-gray-700">{option}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Button */}
        <TouchableOpacity
          className="bg-[#0883AA] border-[#0883AA] py-3 px-8 rounded-lg self-center"
          onPress={getSuggestions}  // Call the function to get suggestions .
        >
          <Text className="text-white text-lg text-center">Get Suggestions</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Notify Screen (Overlay on top of the Suggest screen) */}
      {showNotify && (
        <View className="absolute top-20 left-0 right-0 bottom-0 flex justify-center items-center bg-[rgba(0,0,0,0.5)]">
          <ScrollView className="bg-white rounded-lg p-6 w-11/12 max-w-md shadow-lg">
            {/* Arrow Icon */}
            <View className="items-center mb-4">
              <TouchableOpacity onPress={() => setShowNotify(false)}>
                <Icon name="chevron-down" size={50} color="#4a4a4a" style={{ marginTop: 20 }} />
              </TouchableOpacity>
            </View>

            {/* Display suggestions from API */}
            <View className="mb-6">
              <Text className="text-lg font-bold mb-2">Suggested Activities</Text>
              {suggestions && suggestions.length > 0 ? (
                suggestions.map((suggestion, index) => (
                  <Text key={index} className="text-gray-700 mb-2">
                    • {suggestion}
                  </Text>
                ))
              ) : (
                <Text className="text-gray-700">No suggestions available</Text>
              )}
            </View>

            {/* Button */}
            <View className="items-center mb-14">
              <TouchableOpacity className="bg-[#0883AA] border-[#0883AA] py-3 px-8 rounded-lg" onPress={() => setShowNotify(false)}>
                <Text className="text-white text-lg">Close</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
};

export default Suggest;
