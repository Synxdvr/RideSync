import React, { useRef, useState, useEffect } from "react";
import {
  Modal,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  View,
  Text,
  KeyboardAvoidingView,
} from "react-native";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import AsyncStorage from "@react-native-async-storage/async-storage";

const RECENT_SEARCHES_KEY = "recent_searches";

const SearchModal = ({
  modalVisible,
  setModalVisible,
  handlePlaceSelect,
  searchHistory,
  handleRecentSearchSelect,
  setSearchHistory, // Add this prop to update the search history
}) => {
  const googlePlacesRef = useRef(null);
  const textInputRef = useRef(null);
  const [search, setSearch] = useState("");
  const [autocompleteResults, setAutocompleteResults] = useState([]);
  const [recentSearches, setRecentSearches] = useState([]);

  useEffect(() => {
    if (search === "") {
      setAutocompleteResults([]);
    }
  }, [search]);

  useEffect(() => {
    loadRecentSearches();
  }, []);

  const loadRecentSearches = async () => {
    try {
      const savedSearches = await AsyncStorage.getItem(RECENT_SEARCHES_KEY);
      if (savedSearches) {
        const parsedSearches = JSON.parse(savedSearches);
        setRecentSearches(parsedSearches);
        setSearchHistory(parsedSearches); // Update the search history prop
      }
    } catch (error) {
      console.error("Failed to load recent searches", error);
    }
  };

  const saveRecentSearch = async (searchItem) => {
    try {
      const updatedSearches = [
        searchItem,
        ...recentSearches.filter(
          (item) => item.description !== searchItem.description
        ),
      ].slice(0, 5);
      setRecentSearches(updatedSearches);
      setSearchHistory(updatedSearches); // Update the search history prop
      await AsyncStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(updatedSearches)
      );
    } catch (error) {
      console.error("Failed to save recent search", error);
    }
  };

  const handlePlaceSelectWithSave = (data, details) => {
    handlePlaceSelect(data, details);
    saveRecentSearch(data);
    setAutocompleteResults([]);
  };

  const combinedData = search === "" ? searchHistory : autocompleteResults;

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
      onShow={() => textInputRef.current?.focus()}
    >
      <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
        <SafeAreaView className="flex-1 bg-white p-5">
          <GooglePlacesAutocomplete
            ref={googlePlacesRef}
            placeholder="Search"
            onPress={(data, details = null) => {
              handlePlaceSelectWithSave(data, details);
            }}
            fetchDetails={true}
            query={{
              key: "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY",
              language: "en",
              components: "country:ph",
            }}
            styles={{
              textInputContainer: {
                backgroundColor: "white",
                borderRadius: 50,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 5,
                borderWidth: 1,
                borderColor: "#ccc",
                padding: 5,
                flexDirection: "row",
                alignItems: "center",
              },
              textInput: {
                backgroundColor: "white",
                borderRadius: 50,
                height: 30,
                fontSize: 16,
                fontFamily: "smedium",
              },
              listView: {
                backgroundColor: "white",
                borderRadius: 10,
                fontFamily: "sregular",
                flex: 1,
                borderStyle: "solid",
                borderWidth: 1,
              },
            }}
            onFail={(error) => console.error(error)}
            textInputProps={{
              ref: textInputRef,
              onChangeText: (text) => setSearch(text),
            }}
            onResults={(results) => setAutocompleteResults(results)}
            enablePoweredByContainer={false}
            disableScroll={true}
            isRowScrollable={false}
            keyboardShouldPersistTaps="always"
          />
          <FlatList
            data={combinedData}
            keyExtractor={(item) => item.description}
            renderItem={({ item }) => {
              const main_text = truncateText(item.description, 35);
              const secondary_text = item.description;

              return (
                <TouchableOpacity
                  onPress={() =>
                    search === ""
                      ? handleRecentSearchSelect(item)
                      : handlePlaceSelectWithSave(item)
                  }
                >
                  <View className="flex-1 p-2 border-b border-gray-300">
                    <Text className="font-sbold text-lg text-black">
                      {main_text}
                    </Text>
                    <Text className="font-sregular text-sm">
                      {secondary_text}
                    </Text>
                  </View>
                </TouchableOpacity>
              );
            }}
            ListHeaderComponent={() =>
              search === "" ? (
                <Text className="font-sbold text-lg mb-2">Recent Searches</Text>
              ) : null
            }
            className="absolute top-20 w-full left-5 z-10"
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default SearchModal;
