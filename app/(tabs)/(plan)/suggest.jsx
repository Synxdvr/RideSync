import React, { useState, useContext, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  ActivityIndicator,
  ImageBackground,
  Image,
} from "react-native";
import DropDownPicker from "react-native-dropdown-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import Icon from "react-native-vector-icons/Feather";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import CustomModal from "react-native-modal";
import { DarkModeContext } from "../../../context/Darkmode";
import images from "../../../constants/images";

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
  const [modalVisible, setModalVisible] = useState(false); // State for modal visibility
  const [loading, setLoading] = useState(false); // State for loading indicator
  const [history, setHistory] = useState([]); // State for history
  const [historyModalVisible, setHistoryModalVisible] = useState(false); // State for history modal visibility
  const [infoModalVisible, setInfoModalVisible] = useState(false); // State for info modal visibility
  const [errors, setErrors] = useState({}); // State for validation errors
  const [isSubmitDisabled, setIsSubmitDisabled] = useState(true); // State for submit button
  const [touchedFields, setTouchedFields] = useState({}); // State to track touched fields

  useEffect(() => {
    validateFields();
  }, [destination, activity, budgetMin, budgetMax, whoWith]);

  const validateFields = () => {
    let errors = {};

    if (!destination.trim()) {
      errors.destination = "Destination is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(destination)) {
      errors.destination =
        "Destination should not contain numbers or special symbols.";
    }

    if (!activity.trim()) {
      errors.activity = "Activity is required.";
    } else if (!/^[a-zA-Z\s]+$/.test(activity)) {
      errors.activity =
        "Activity should not contain numbers or special symbols.";
    }

    if (!budgetMin.trim() || !budgetMax.trim()) {
      errors.budget = "Both Min and Max budget are required.";
    } else if (parseFloat(budgetMin) > parseFloat(budgetMax)) {
      errors.budget = "Min budget should not be greater than Max budget.";
    }

    if (!whoWith.trim()) {
      errors.whoWith = "Please select who you are going with.";
    }

    setErrors(errors);
    setIsSubmitDisabled(Object.keys(errors).length > 0);
  };

  const getSuggestions = async () => {
    if (isSubmitDisabled) return;

    setLoading(true); // Show loading indicator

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

      const suggestionText =
        result?.response?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (suggestionText) {
        const timestamp = new Date();
        const newEntry = { suggestions: suggestionText.split("\n"), timestamp };
        setSuggestions(newEntry.suggestions); // Split suggestions into array
        setHistory((prevHistory) => [...prevHistory, newEntry]); // Add to history
        setModalVisible(true); // Show the modal
      } else {
        console.error(
          "Error: No valid suggestions found.",
          result?.response?.candidates
        );
        setSuggestions(["No suggestions available. Please try again later."]);
        setModalVisible(true); // Show the modal
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      setSuggestions(["An error occurred. Please try again later."]);
      setModalVisible(true); // Show the modal
    } finally {
      setLoading(false); // Hide loading indicator
    }
  };

  const handleTextChange = (setter, field) => (text) => {
    setter(text);
    setTouchedFields((prev) => ({ ...prev, [field]: true }));
    validateFields();
  };

  const toggleHistoryModal = () => {
    setHistoryModalVisible(!historyModalVisible);
  };

  const toggleInfoModal = () => {
    setInfoModalVisible(!infoModalVisible);
  };

  // Function to remove entries older than 5 minutes
  const removeOldEntries = () => {
    const now = new Date();
    setHistory((prevHistory) =>
      prevHistory.filter(
        (entry) => (now - new Date(entry.timestamp)) / 1000 / 60 < 5
      )
    );
  };

  // Use effect to remove old entries every minute
  useEffect(() => {
    const interval = setInterval(removeOldEntries, 60000);
    return () => clearInterval(interval);
  }, []);

  // Function to reset the input fields
  const resetFields = () => {
    setDestination("");
    setActivity("");
    setWhoWith("");
    setBudgetMin("");
    setBudgetMax("");
  };

  const refreshPage = () => {
    setDestination("");
    setActivity("");
    setWhoWith("");
    setBudgetMin("");
    setBudgetMax("");
    setSuggestions([]);
    setModalVisible(false);
    setTouchedFields({});
  };

  return (
    <ImageBackground
      source={darkMode ? images.rs_dmbg : images.rs_bg}
      style={{ flex: 1 }}
      className="bg-center bg-cover"
    >
      <SafeAreaView
        className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}
      >
        <FlatList
          data={[]}
          ListHeaderComponent={
            <View className="px-4 flex-1 justify-center">
              {/* Title */}
              <Text
                className={`mb-2 mt-10 text-2xl text-center font-sbold ${
                  darkMode ? "text-white" : "text-black"
                }`}
              >
                Ai<Text className="text-primary">Suggest</Text>
              </Text>

              {/* Powered by and Note */}
              <View className="flex-row justify-center items-center mt-2">
                <Text className="text-xs text-gray-500">Powered by</Text>
                <Image source={images.gemini} className="ml-1 w-10 h-4" />
              </View>

              {/* History and Info Icons */}
              <View className="flex-row justify-end mb-4 pr-2">
                <TouchableOpacity onPress={toggleInfoModal}>
                  <FontAwesome
                    name="question-circle"
                    size={24}
                    color="#0883AA"
                  />
                </TouchableOpacity>
                <TouchableOpacity onPress={toggleHistoryModal} className="ml-4">
                  <FontAwesome name="history" size={24} color="#0883AA" />
                </TouchableOpacity>
              </View>

              {/* Input Fields */}
              <View className="w-full mb-4">
                <View
                  className={`flex-row items-center px-4 py-3 mb-1 rounded-full ${
                    darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
                  }`}
                >
                  <TextInput
                    placeholder="Where do you want to go?"
                    placeholderTextColor={darkMode ? "white" : "black"}
                    className={`flex-1 font-smedium ${
                      darkMode ? "text-white" : "text-black"
                    }`}
                    value={destination}
                    onChangeText={handleTextChange(
                      setDestination,
                      "destination"
                    )}
                  />
                </View>
                <View style={{ height: 20, zIndex: -1 }}>
                  {touchedFields.destination && errors.destination && (
                    <Text className="text-red-500 text-xs">
                      {errors.destination}
                    </Text>
                  )}
                </View>
                <View
                  className={`flex-row items-center px-4 py-3 mb-1 rounded-full ${
                    darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
                  }`}
                >
                  <TextInput
                    placeholder="What do you want to do?"
                    placeholderTextColor={darkMode ? "white" : "black"}
                    className={`flex-1 font-smedium ${
                      darkMode ? "text-white" : "text-black"
                    }`}
                    value={activity}
                    onChangeText={handleTextChange(setActivity, "activity")}
                  />
                </View>
                <View style={{ height: 20, zIndex: -1 }}>
                  {touchedFields.activity && errors.activity && (
                    <Text className="text-red-500 text-xs">
                      {errors.activity}
                    </Text>
                  )}
                </View>
              </View>

              {/* Budget Range Inputs */}
              <View className="flex-row items-center justify-between mb-1">
                <View className="flex-1 mr-2">
                  <TextInput
                    placeholder="Enter Min Budget"
                    placeholderTextColor={darkMode ? "white" : "black"}
                    className={`w-full font-smedium px-4 py-2 rounded-full ${darkMode ? "bg-darkmode-lightgray text-white" : "bg-gray-200 text-black"}`}
                    value={budgetMin}
                    onChangeText={handleTextChange(setBudgetMin, "budgetMin")}
                    keyboardType="numeric"
                  />
                </View>
                <View className="flex-1 ml-2">
                  <TextInput
                    placeholder="Enter Max Budget"
                    placeholderTextColor={darkMode ? "white" : "black"}
                    className={`w-full font-smedium px-4 py-2 rounded-full ${darkMode ? "bg-darkmode-lightgray text-white" : "bg-gray-200 text-black"}`}
                    value={budgetMax}
                    onChangeText={handleTextChange(setBudgetMax, "budgetMax")}
                    keyboardType="numeric"
                  />
                </View>
              </View>
              <View style={{ height: 20, zIndex: -1 }}>
                {touchedFields.budgetMin &&
                  touchedFields.budgetMax &&
                  errors.budget && (
                    <Text className="text-red-500 text-xs">
                      {errors.budget}
                    </Text>
                  )}
              </View>

              {/* Dropdown for "Who are you going with?" */}
              <View
                className={`flex-row items-center px-4 py-3 mb-4 rounded-full ${
                  darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
                }`}
                style={{ zIndex: 1 }}
              >
                <Text
                  className={`font-smedium ${
                    darkMode ? "text-white" : "text-black"
                  } mr-3`}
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
                  ]}
                  setOpen={setOpen}
                  setValue={(value) => {
                    setWhoWith(value);
                    setTouchedFields((prev) => ({ ...prev, whoWith: true }));
                    validateFields();
                  }}
                  placeholder="Choose one"
                  style={{
                    width: 160,
                    backgroundColor: darkMode ? "#333" : "#f0f0f0",
                    borderRadius: 25,
                    marginLeft: 20, // Added marginLeft to move it further to the right
                  }}
                  dropDownContainerStyle={{
                    width: 160,
                    maxHeight: 150, // Set maxHeight to enable scrolling
                    backgroundColor: darkMode ? "#444" : "#fff",
                  }}
                  textStyle={{
                    color: darkMode ? "white" : "black",
                  }}
                  labelStyle={{
                    color: darkMode ? "white" : "black",
                  }}
                  arrowIconStyle={{
                    tintColor: darkMode ? "white" : "black",
                  }}
                  scrollViewProps={{
                    nestedScrollEnabled: true,
                  }}
                />
              </View>
              <View style={{ height: 20, zIndex: -1 }}>
                {touchedFields.whoWith && errors.whoWith && (
                  <Text className="text-red-500 text-xs">{errors.whoWith}</Text>
                )}
              </View>

              {/* Suggest Button */}
              <TouchableOpacity
                className={`self-center mt-40 mb-2 px-8 py-3 rounded-lg ${
                  isSubmitDisabled ? "bg-gray-400" : "bg-primary"
                }`}
                onPress={getSuggestions}
                disabled={isSubmitDisabled}
                style={{ width: 170 }}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text className="text-white font-smedium">
                    Get Suggestions
                  </Text>
                )}
              </TouchableOpacity>

              {/* Note */}
              <Text className="text-[10px] text-gray-500 text-center mt-2">
                Note: All suggestions are generated by AI and may contain
                inaccuracies or errors.
              </Text>
            </View>
          }
        />

        {/* Custom Modal for Suggestions */}
        <CustomModal
          isVisible={modalVisible}
          onBackdropPress={() => setModalVisible(false)}
          style={{ justifyContent: "flex-end", margin: 0 }}
        >
          <View
            className={`p-4 rounded-t-lg h-4/5 ${darkMode ? "bg-darkmode" : "bg-white"}`}
          >
            <SafeAreaView className="flex-1">
              {loading ? (
                <ActivityIndicator size="large" color="#0883AA" />
              ) : (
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
                  ListFooterComponent={
                    <View className="items-center w-full mt-8 mb-6">
                      <TouchableOpacity
                        className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center"
                        onPress={() => {
                          refreshPage(); // Refresh the page when "Done" is clicked
                        }}
                      >
                        <Text className="text-lg text-white font-sbold">
                          Done
                        </Text>
                      </TouchableOpacity>
                    </View>
                  }
                />
              )}
            </SafeAreaView>
          </View>
        </CustomModal>

        {/* History Modal */}
        <CustomModal
          isVisible={historyModalVisible}
          onBackdropPress={toggleHistoryModal}
          style={{ justifyContent: "flex-end", margin: 0 }}
        >
          <View
            className={`p-4 rounded-t-lg h-4/5 ${darkMode ? "bg-darkmode" : "bg-white"}`}
          >
            <SafeAreaView className="flex-1">
              <Text className="text-center text-gray-500 mt-2">
                History entries are removed after 5 minutes.
              </Text>
              {history.length === 0 ? (
                <View className="flex-1 justify-center items-center">
                  <Text className="text-center text-gray-500">No Entries</Text>
                </View>
              ) : (
                <FlatList
                  data={history}
                  keyExtractor={(item, index) => index.toString()}
                  renderItem={({ item }) => (
                    <View className="mb-2">
                      <Text
                        className={`font-smedium ${darkMode ? "text-white" : "text-black"}`}
                      >
                        {item.suggestions.join("\n")}
                      </Text>
                      <Text className="text-xs text-gray-500">
                        {new Date(item.timestamp).toLocaleString()}
                      </Text>
                      <View className="border-b border-gray-300 my-2" />
                    </View>
                  )}
                />
              )}
              <TouchableOpacity
                className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center self-center"
                onPress={toggleHistoryModal}
              >
                <Text className="text-lg text-white font-sbold">Close</Text>
              </TouchableOpacity>
            </SafeAreaView>
          </View>
        </CustomModal>

        {/* Info Modal */}
        <CustomModal
          isVisible={infoModalVisible}
          onBackdropPress={toggleInfoModal}
          style={{ justifyContent: "center", margin: 20 }}
        >
          <View
            className={`p-4 rounded-lg ${darkMode ? "bg-darkmode" : "bg-white"}`}
          >
            <View className="flex-row justify-center items-center mb-4">
              <FontAwesome name="question-circle" size={24} color="#0883AA" />
            </View>
            <Text
              className={`font-smedium ${darkMode ? "text-white" : "text-black"}`}
            >
              AiSuggest is an AI-powered trip and activity suggestion tool,
              powered by Gemini. It helps users plan their trips when they're
              unsure of what to do. Simply fill out fields like Where do you
              want to go?, What do you want to do?, Minimum and Maximum Budget,
              and Who are you going with?, and AiSuggest will provide
              personalized recommendations based on the information provided.
            </Text>
            <Text
              className={`font-smedium ${darkMode ? "text-white" : "text-black"} mt-4`}
            >
              AiSuggest also keeps a history of past results in the History
              Zone, although entries are automatically removed after 5 minutes.
            </Text>
            <TouchableOpacity
              className="bg-[#0883AA] p-4 rounded-lg w-[90%] mt-4 items-center self-center"
              onPress={toggleInfoModal}
            >
              <Text className="text-lg text-white font-sbold">Close</Text>
            </TouchableOpacity>
          </View>
        </CustomModal>
      </SafeAreaView>
    </ImageBackground>
  );
};

export default Suggest;
