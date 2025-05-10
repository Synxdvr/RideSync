import React, { useState, useEffect, useContext, useRef } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Image,
  ActivityIndicator,
  Animated,
} from "react-native";
import CustomModal from "react-native-modal";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import { useRoute } from "@react-navigation/native";
import { DarkModeContext } from "../context/Darkmode";

const Places = ({
  isModalVisible,
  toggleModal,
  handleNextPress,
  currentDayAttractions,
}) => {
  const { darkMode } = useContext(DarkModeContext);
  const [searchText, setSearchText] = useState("");
  const [placesData, setPlacesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({});
  const [error, setError] = useState(null);

  const API_KEY = "AIzaSyDEtkGrhMIGQ8e5ZA-XzamXV-mKH6_HFbs";
  const route = useRoute();
  const { tripId, dayId } = route.params;

  const opacity = useState(new Animated.Value(0))[0];
  const scrollViewRefs = useRef({}); // References to ScrollView for each category

  useEffect(() => {
    fetchPlaces("Metro Manila");
  }, []);

  const fetchPlaces = async (location) => {
    try {
      setLoading(true);
      setError(null);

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
          "https://maps.googleapis.com/maps/api/place/textsearch/json",
          {
            params: {
              query: location,
              type: type,
              key: API_KEY,
              location: "12.8797,121.7740",
              radius: 1000000,
              region: "ph",
            },
          }
        )
      );

      const responses = await Promise.all(promises);
      const allPlaces = responses.flatMap((response) => response.data.results);

      // Improved filtering logic to ensure places are within the Philippines
      const filteredPlaces = allPlaces.filter((place) => {
        const address = place.formatted_address || "";
        const plusCode = place.plus_code?.compound_code || "";
        const region = place.plus_code?.global_code || "";
        return (
          address.toLowerCase().includes("philippines") ||
          plusCode.toLowerCase().includes("philippines") ||
          region.startsWith("7Q") // Example: Global codes for the Philippines start with "7Q"
        );
      });

      const uniquePlaces = Array.from(
        new Map(filteredPlaces.map((place) => [place.place_id, place])).values()
      );

      const placesWithImages = uniquePlaces.map((place) => {
        let imageUrl = null;
        if (place.photos && place.photos.length > 0) {
          imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${place.photos[0].photo_reference}&key=${API_KEY}`;
        }
        return {
          ...place,
          imageUrl:
            imageUrl ||
            "https://t3.ftcdn.net/jpg/05/01/98/72/360_F_501987255_kb5LZcBmlcz00IejLlxpklpTbJ9ys5i8.jpg",
        };
      });

      setPlacesData(placesWithImages);

      // Smooth transition after loading data
      Animated.timing(opacity, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } catch (error) {
      setError("Failed to fetch places. Please try again later.");
      console.error("Failed to fetch places:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text) => {
    setSearchText(text);
    if (text.length > 2) {
      fetchPlaces(`${text}, Philippines`);
    } else if (text.length === 0) {
      fetchPlaces("Metro Manila");
    }
  };

  const clearSearch = () => {
    setSearchText("");
    setExpandedCategories({}); // Reset the expanded categories
    fetchPlaces("Metro Manila");
  };

  const categorizedPlaces = (places) => {
    const categories = {
      "Attractions": [],
      "Dining": [],
      "Shopping": [],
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

    // Smooth scroll to ensure new places are visible
    setTimeout(() => {
      if (scrollViewRefs.current[category]) {
        scrollViewRefs.current[category].scrollToEnd({ animated: true });
      }
    }, 200);
  };

  const handleAddAttraction = async (place) => {
    try {
      const placeData = {
        placeName: place.name,
        placeImage: place.imageUrl,
        placeAddress: place.formatted_address,
        placeId: place.place_id,
      };

      // Check if the place is already added to the current day's attractions
      if (
        currentDayAttractions.some(
          (attraction) => attraction.placeId === place.place_id
        )
      ) {
        alert("This place has already been added for the current day.");
        return;
      }

      toggleModal();
      handleNextPress(placeData);
    } catch (error) {
      console.error("Error adding attraction:", error);
    }
  };

  return (
    <CustomModal
      isVisible={isModalVisible}
      onBackdropPress={toggleModal}
      style={{ justifyContent: "flex-end", margin: 0 }}
    >
      <View
        className={`p-4 rounded-t-lg h-4/5 ${
          darkMode ? "bg-darkmode" : "bg-white"
        }`}
      >
        <SafeAreaView className="flex-1">
          <View
            className={`flex-row items-center p-4 px-4 mb-4 rounded-lg ${
              darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
            }`}
          >
            <TextInput
              placeholder="Search"
              placeholderTextColor={darkMode ? "white" : "black"}
              value={searchText}
              onChangeText={handleSearch}
              className={`flex-1 bg-transparent ${
                darkMode ? "text-white" : "text-black"
              }`}
            />
            {searchText.length > 0 && (
              <TouchableOpacity onPress={clearSearch}>
                <Ionicons
                  name="close-circle"
                  size={24}
                  color={darkMode ? "white" : "gray"}
                />
              </TouchableOpacity>
            )}
          </View>

          <ScrollView className="p-4">
            {error ? (
              <Text className="text-red-500 font-smedium">{error}</Text>
            ) : loading ? (
              <ActivityIndicator size="large" color="#0883AA" />
            ) : (
              Object.entries(groupedPlaces).map(([category, places]) => (
                <Animated.View
                  key={category}
                  style={{ opacity }}
                  className="mb-6"
                >
                  <View className="flex-row items-center justify-between mb-2">
                    <Text
                      className={`text-xl font-sbold ${
                        darkMode ? "text-white" : "text-black"
                      }`}
                    >
                      {category}
                    </Text>
                    {places.length > 3 && (
                      <TouchableOpacity onPress={() => handleSeeMore(category)}>
                        <Text className="font-smedium text-primary">
                          See More
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                  <ScrollView
                    ref={(ref) => (scrollViewRefs.current[category] = ref)}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                  >
                    {places.length > 0 ? (
                      places
                        .slice(0, expandedCategories[category] || 3)
                        .map((place) => (
                          <View
                            key={place.place_id}
                            className={`p-3 mr-4 rounded-lg shadow-lg ${
                              darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"
                            }`}
                            style={{
                              width: 200,
                              height: 275,
                            }}
                          >
                            <View className="w-full mb-3 overflow-hidden rounded-lg h-36">
                              <Image
                                source={{ uri: place.imageUrl }}
                                className="w-full h-full"
                                resizeMode="cover"
                              />
                            </View>
                            <Text
                              className={`text-lg font-smedium ${
                                darkMode ? "text-white" : "text-black"
                              }`}
                            >
                              {place.name.length > 20
                                ? `${place.name.substring(0, 17)}...`
                                : place.name}
                            </Text>
                            <Text className="text-gray-500 font-smedium">
                              {place.formatted_address.length > 30
                                ? `${place.formatted_address.substring(
                                    0,
                                    27
                                  )}...`
                                : place.formatted_address}
                            </Text>
                            <TouchableOpacity
                              className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                              onPress={() => handleAddAttraction(place)}
                            >
                              <Text className="text-white font-sbold">
                                Add to Trip
                              </Text>
                            </TouchableOpacity>
                          </View>
                        ))
                    ) : (
                      <Text className="text-gray-500 font-smedium">
                        No places found.
                      </Text>
                    )}
                  </ScrollView>
                </Animated.View>
              ))
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </CustomModal>
  );
};

export default Places;
