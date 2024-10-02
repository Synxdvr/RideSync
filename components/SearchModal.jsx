import React, { useRef, useState, useEffect } from "react";
import {
  Modal,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  View,
  Text,
} from "react-native";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";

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

  const truncateText = (text, length) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + "...";
  };

  useEffect(() => {
    if (search === "") {
      setAutocompleteResults([]);
    }
  }, [search]);

  const combinedData = search === "" ? searchHistory : autocompleteResults;

  return (
    <Modal
      animationType="slide"
      transparent={false}
      visible={modalVisible}
      onRequestClose={() => setModalVisible(false)}
      onShow={() => textInputRef.current?.focus()}
    >
      <SafeAreaView className="flex-1 bg-white p-5">
        <GooglePlacesAutocomplete
          ref={googlePlacesRef}
          placeholder="Type Here..."
          onPress={(data, details = null) => {
            handlePlaceSelect(data, details);
            setAutocompleteResults([]);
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
          onResults={(results) => setAutocompleteResults(results)}
          renderPoweredByGoogle={() => null}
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
                    : handlePlaceSelect(item)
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
        />
      </SafeAreaView>
    </Modal>
  );
};

export default SearchModal;
