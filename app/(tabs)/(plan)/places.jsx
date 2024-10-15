import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
} from "react-native";
import CustomModal from "react-native-modal";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";

const Places = ({ isModalVisible, toggleModal, handleNextPress }) => {
  const [searchText, setSearchText] = useState("");
  const [placesData, setPlacesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({});

  const API_KEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

  // Fetch places on component mount
  useEffect(() => {
    fetchPlaces("Metro Manila"); // Fetch default places for Metro Manila
  }, []);

  const fetchPlaces = async (location) => {
    try {
      setLoading(true);

      const placeTypes = [
        "tourist_attraction",
        "museum",
        "amusement_park",
        "restaurant",
        "cafe",
        "lodging",
        "hotel",
        "vacation_rental",
        "shopping_mall",
        "gas_station",
        "car_wash",
        "auto_repair",
        "hospital",
        "pharmacy",
      ];

      const promises = placeTypes.map((type) =>
        axios.get(
          `https://maps.googleapis.com/maps/api/place/textsearch/json`,
          {
            params: {
              query: location,
              type: type,
              key: API_KEY,
            },
          }
        )
      );

      const responses = await Promise.all(promises);
      const allPlaces = responses.flatMap((response) => response.data.results);

      const uniquePlaces = Array.from(
        new Map(allPlaces.map((place) => [place.place_id, place])).values()
      );

      const placesWithImages = uniquePlaces.map((place) => {
        let imageUrl = null;
        if (place.photos && place.photos.length > 0) {
          imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${API_KEY}`;
        }
        return {
          ...place,
          imageUrl: imageUrl || "https://via.placeholder.com/400",
        };
      });

      setPlacesData(placesWithImages);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch places:", error);
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);
    if (text.length > 2) {
      // Perform search on input
      fetchPlaces(text);
    } else if (text.length === 0) {
      // Reset to original places when the search text is cleared
      fetchPlaces("Metro Manila");
    }
  };

  const clearSearch = () => {
    setSearchText("");
    fetchPlaces("Metro Manila"); // Reset to default places
  };

  const categorizedPlaces = (places) => {
    const categories = {
      Attractions: [],
      Accommodations: [],
      Dining: [],
      Shopping: [],
      "Vehicle Services": [],
      "Health & Safety": [],
    };

    places.forEach((place) => {
      if (
        place.types.includes("tourist_attraction") ||
        place.types.includes("museum") ||
        place.types.includes("amusement_park")
      ) {
        categories.Attractions.push(place);
      } else if (
        place.types.includes("lodging") ||
        place.types.includes("hotel") ||
        place.types.includes("vacation_rental")
      ) {
        categories.Accommodations.push(place);
      } else if (
        place.types.includes("restaurant") ||
        place.types.includes("cafe")
      ) {
        categories.Dining.push(place);
      } else if (
        place.types.includes("shopping_mall") ||
        place.types.includes("convenience_store")
      ) {
        categories.Shopping.push(place);
      } else if (
        place.types.includes("gas_station") ||
        place.types.includes("car_wash") ||
        place.types.includes("auto_repair")
      ) {
        categories["Vehicle Services"].push(place);
      } else if (
        place.types.includes("hospital") ||
        place.types.includes("pharmacy")
      ) {
        categories["Health & Safety"].push(place);
      }
    });

    return categories;
  };

  const groupedPlaces = categorizedPlaces(placesData);

  const handleSeeMore = (category) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [category]: (prev[category] || 3) + 5,
    }));
  };

  return (
    <CustomModal
      isVisible={isModalVisible}
      onBackdropPress={toggleModal}
      style={{ justifyContent: "flex-end", margin: 0 }}
    >
      <View className="bg-white rounded-t-lg p-4 h-3/5">
        <SafeAreaView className="flex-1">
          {/* Search Bar */}
          <View className="px-4 mb-4 flex-row items-center bg-gray-200 rounded-lg p-4">
            <TextInput
              placeholder="Search"
              value={searchText}
              onChangeText={handleSearch}
              className="flex-1 bg-transparent"
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={clearSearch}>
                <Ionicons name="close-circle" size={24} color="gray" />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView className="p-4">
            {/* Render categorized places */}
            {Object.entries(groupedPlaces).map(([category, places]) => (
              <View key={category} className="mb-6">
                <View className="flex-row justify-between items-center mb-2">
                  <Text className="font-sbold text-xl">{category}</Text>
                  {places.length > 3 && (
                    <TouchableOpacity onPress={() => handleSeeMore(category)}>
                      <Text className="font-smedium text-[#0883AA]">
                        See More
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                  {loading ? (
                    <Text>Loading places...</Text>
                  ) : places.length > 0 ? (
                    places
                      .slice(0, expandedCategories[category] || 3)
                      .map((place) => (
                        <View
                          key={place.place_id} // Use place_id for unique key
                          className="w-50 mr-4 bg-white shadow-lg rounded-lg p-3"
                          style={{ height: 260 }}
                        >
                          <View className="w-full h-36 rounded-lg overflow-hidden mb-3">
                            <Image
                              source={{ uri: place.imageUrl }}
                              className="w-full h-full"
                              resizeMode="cover"
                            />
                          </View>
                          <Text className="font-smedium text-lg">
                            {place.name.length > 20
                              ? `${place.name.substring(0, 17)}...`
                              : place.name}
                          </Text>
                          <Text className="font-smedium text-gray-500">
                            {place.formatted_address.length > 30
                              ? `${place.formatted_address.substring(0, 27)}...`
                              : place.formatted_address}
                          </Text>
                          <TouchableOpacity
                            className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                            onPress={() => handleNextPress(place)}
                          >
                            <Text className="text-white font-sbold">
                              Add to trip
                            </Text>
                          </TouchableOpacity>
                        </View>
                      ))
                  ) : (
                    <Text className="font-smedium text-gray-500">
                      No places found.
                    </Text>
                  )}
                </ScrollView>
              </View>
            ))}

            <View className="items-center w-full mt-8 mb-6">
              <TouchableOpacity className="bg-[#0883AA] p-4 rounded-lg w-[90%] mb-4 items-center">
                <Text className="text-white font-sbold">Next</Text>
              </TouchableOpacity>
              <TouchableOpacity
                className="border border-[#0883AA] p-4 rounded-lg w-[90%] items-center"
                onPress={toggleModal}
              >
                <Text className="text-[#0883AA] font-sbold">Cancel</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </SafeAreaView>
      </View>
    </CustomModal>
  );
};

export default Places;
