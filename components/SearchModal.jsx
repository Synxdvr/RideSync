import React, { useRef, useState, useEffect } from "react";
import {
  Modal,
  SafeAreaView,
  FlatList,
  TouchableHighlight,
  View,
  Text,
  KeyboardAvoidingView,
  TouchableOpacity,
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
        setRecentSearches(JSON.parse(savedSearches));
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
      await AsyncStorage.setItem(
        RECENT_SEARCHES_KEY,
        JSON.stringify(updatedSearches)
      );
    } catch (error) {
      console.error("Failed to save recent search", error);
    }
  };

  const clearRecentSearches = async () => {
    try {
      await AsyncStorage.removeItem(RECENT_SEARCHES_KEY);
      setRecentSearches([]);
    } catch (error) {
      console.error("Failed to clear recent searches", error);
    }
  };

  const handlePlaceSelectWithSave = (data, details) => {
    handlePlaceSelect(data, details);
    saveRecentSearch(data);
    setAutocompleteResults([]);
  };

  const handleRecentSearchSelectWithDetails = async (item) => {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?place_id=${item.place_id}&key=AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY`
      );
      const result = await response.json();
      handlePlaceSelect(item, result.result);
    } catch (error) {
      console.error("Failed to fetch place details", error);
    }
  };

  const combinedData = search === "" ? recentSearches : autocompleteResults;

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
      onShow={() => textInputRef.current?.focus()}
    >
      <KeyboardAvoidingView behavior="height" className="flex-1">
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
              },
            }}
            onFail={(error) => console.error(error)}
            textInputProps={{
              ref: textInputRef,
              onChangeText: (text) => setSearch(text),
            }}
            renderRow={(item) => {
              const { main_text, secondary_text } = item.structured_formatting;
              return (
                <View className="flex-1 border-b border-gray-300">
                  <Text className="font-sbold text-lg text-black">
                    {main_text}
                  </Text>
                  <Text className="font-sregular text-sm" numberOfLines={1}>
                    {secondary_text}
                  </Text>
                </View>
              );
            }}
            listEmptyComponent={
              <Text className="font-sregular text-sm text-gray-500">
                No results found
              </Text>
            }
            enablePoweredByContainer={false}
            isRowScrollable={false}
            keyboardShouldPersistTaps="always"
            enableHighAccuracyLocation={true}
            onSearch={(data) => setAutocompleteResults(data)}
          />
          <FlatList
            data={combinedData}
            keyExtractor={(item) => item.place_id || item.description}
            renderItem={({ item }) => {
              const main_text =
                item.structured_formatting?.main_text || item.description || "";
              const secondary_text =
                item.structured_formatting?.secondary_text || "";

              return (
                <TouchableHighlight
                  onPress={() =>
                    search === ""
                      ? handleRecentSearchSelectWithDetails(item)
                      : handlePlaceSelectWithSave(item)
                  }
                  underlayColor="#d3d3d3"
                  className="rounded-lg border-b border-gray-300"
                >
                  <View className="flex-1 p-2">
                    <Text className="font-sbold text-lg text-black">
                      {main_text}
                    </Text>
                    <Text className="font-sregular text-sm">
                      {secondary_text}
                    </Text>
                  </View>
                </TouchableHighlight>
              );
            }}
            ListHeaderComponent={() =>
              search === "" ? (
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="font-sbold text-lg">Recent Searches</Text>
                  <TouchableOpacity
                    onPress={clearRecentSearches}
                    underlayColor="#d3d3d3"
                    className="p-2"
                  >
                    <Text className="font-sregular text-sm text-red-500">
                      Clear
                    </Text>
                  </TouchableOpacity>
                </View>
              ) : null
            }
            ListEmptyComponent={() =>
              combinedData.length === 0 ? (
                <Text className="font-sregular text-sm text-gray-500">
                  {search === "" ? "No recent searches found." : null}
                </Text>
              ) : null
            }
            className="absolute top-20 w-full left-5 z-10"
            keyboardShouldPersistTaps="always"
          />
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default SearchModal;
