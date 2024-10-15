import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from "react-native";
import CustomModal from "react-native-modal";

const places = ({ isModalVisible, toggleModal, handleNextPress }) => {
  const [searchText, setSearchText] = useState("");
  const [placesData, setPlacesData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState({});

  const API_KEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

  useEffect(() => {
    fetchPlaces("Metro Manila");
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
          "https://maps.googleapis.com/maps/api/place/textsearch/json",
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
    fetchPlaces("Metro Manila");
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
          <View className="px-4 mb-4">
            <TextInput
              placeholder="Search"
              value={searchText}
              onChangeText={(text) => setSearchText(text)}
              className="bg-gray-200 rounded-lg p-4"
            />
          </View>

          <ScrollView className="p-4">
            <Text className="font-sbold text-xl mb-4">Top Places</Text>
            <View className="flex-row flex-wrap justify-between">
              {filteredPlaces.length > 0 ? (
                filteredPlaces.map((place, index) => (
                  <View
                    key={index}
                    className="w-[45%] mb-4 bg-white shadow-lg rounded-lg p-3"
                  >
                    <Text className="font-smedium text-lg">{place.name}</Text>
                    <Text className="font-smedium text-gray-500">
                      {place.location}
                    </Text>
                    <TouchableOpacity
                      className="bg-[#0883AA] p-2 rounded-lg mt-2 items-center"
                      onPress={() => handleNextPress(place)}
                    >
                      <Text className="text-white font-sbold">Add to trip</Text>
                    </TouchableOpacity>
                  </View>
                ))
              ) : (
                <Text className="font-smedium text-gray-500">
                  No places found.
                </Text>
              )}
            </View>

            <View className="items-center w-full mt-8">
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

export default places;
