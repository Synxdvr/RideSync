import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import animations from "../../../constants/animations";
import LottieView from "lottie-react-native";
import images from "../../../constants/images";
import NetInfo from "@react-native-community/netinfo";
import auth from "@react-native-firebase/auth";

const Events = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [likedEvents, setLikedEvents] = useState({});
  const [eventList, setEventList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const navigation = useNavigation();
  const [selectedTab, setSelectedTab] = useState("upcoming");

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const fetchTrips = async () => {
    const currentDate = new Date();
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.error("User not authenticated");
      setLoading(false);
      return;
    }

    try {
      const userDoc = await firestore().collection("users").doc(userId).get();
      const userLikedEvents = userDoc.exists
        ? userDoc.data().likedEvents || []
        : [];
      const likedEventsMap = userLikedEvents.reduce(
        (acc, cur) => ({ ...acc, [cur]: true }),
        {}
      );

      setLikedEvents(likedEventsMap);

      const tripsCollection = await firestore()
        .collection("trips")
        .where("isEvent", "==", true)
        .get();

      const tripsData = await Promise.all(
        tripsCollection.docs.map(async (doc) => {
          const tripData = doc.data();
          const tripId = doc.id;

          const eventEndDate = new Date(tripData.endDate._seconds * 1000); // Use exact end time

          const { firstPlace, lastPlace } =
            await fetchFirstAndLastPlace(tripId);

          return {
            id: tripId,
            ...tripData,
            startDate: formatDate(tripData.startDate),
            endDate: formatDate(tripData.endDate), // Display exact end time
            image: tripData.image ? { uri: tripData.image } : null,
            profiles: Array.isArray(tripData.profiles)
              ? tripData.profiles.map((profile) => ({ uri: profile }))
              : [],
            firstPlace,
            lastPlace,
            isPast: currentDate >= eventEndDate, // Check if the event has ended
          };
        })
      );

      const sortedTripsData = sortEvents(tripsData, likedEventsMap);
      setEventList(sortedTripsData);
    } catch (error) {
      console.error("Error fetching Trips from Firestore:", error.message);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    await fetchTrips();
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const toggleLike = async (eventId) => {
    const userId = auth().currentUser?.uid;
    if (!userId) {
      console.error("User not authenticated");
      return;
    }
    const userRef = firestore().collection("users").doc(userId);

    setLikedEvents((prev) => {
      const isLiked = !prev[eventId];
      const updatedLikes = { ...prev, [eventId]: isLiked };

      userRef
        .update({
          likedEvents: isLiked
            ? firestore.FieldValue.arrayUnion(eventId)
            : firestore.FieldValue.arrayRemove(eventId),
        })
        .catch((error) =>
          console.error("Failed to update liked events:", error)
        );

      const updatedEventList = sortEvents(eventList, updatedLikes);
      setEventList(updatedEventList);
      return updatedLikes;
    });
  };

  const formatDate = (timestamp) => {
    if (timestamp && timestamp._seconds) {
      const date = new Date(timestamp._seconds * 1000);
      return `${date.toDateString()}, ${date.toLocaleTimeString()}`; // Includes time
    }
    return "";
  };

  const fetchFirstAndLastPlace = async (tripId) => {
    try {
      const daysSnapshot = await firestore()
        .collection("trips")
        .doc(tripId)
        .collection("days")
        .orderBy("dayDate", "asc")
        .get();

      if (daysSnapshot.empty) return { firstPlace: null, lastPlace: null };

      const isSingleDay = daysSnapshot.docs.length === 1;

      const firstDayDoc = daysSnapshot.docs[0];
      const firstAttractionSnapshot = await firestore()
        .collection("trips")
        .doc(tripId)
        .collection("days")
        .doc(firstDayDoc.id)
        .collection("attractions")
        .limit(1)
        .get();
      const firstPlace =
        firstAttractionSnapshot.docs.length > 0
          ? firstAttractionSnapshot.docs[0].data().placeName
          : "No places found on Day 1";

      let lastPlace = firstPlace;

      if (!isSingleDay) {
        const lastDayDoc = daysSnapshot.docs[daysSnapshot.docs.length - 1];
        const lastAttractionSnapshot = await firestore()
          .collection("trips")
          .doc(tripId)
          .collection("days")
          .doc(lastDayDoc.id)
          .collection("attractions")
          .orderBy("createdAt", "desc")
          .limit(1)
          .get();
        lastPlace =
          lastAttractionSnapshot.docs.length > 0
            ? lastAttractionSnapshot.docs[0].data().placeName
            : "No places found on the last day";
      }

      return { firstPlace, lastPlace };
    } catch (error) {
      console.error("Error fetching places:", error.message);
      return {
        firstPlace: "Error loading places",
        lastPlace: "Error loading places",
      };
    }
  };

  const sortEvents = (events, likedEvents) => {
    return [...events].sort((a, b) => {
      const aLiked = likedEvents[a.id] ? 1 : 0;
      const bLiked = likedEvents[b.id] ? 1 : 0;
      return bLiked - aLiked || new Date(a.startDate) - new Date(b.startDate);
    });
  };

  const upcomingEvents = eventList.filter((event) => !event.isPast);
  const pastEvents = eventList.filter((event) => event.isPast);

  if (loading) {
    return (
      <LottieView
        source={animations.EventLoading}
        autoPlay
        loop
        className={`self-center w-full h-full ${darkMode ? "bg-darkmode" : "bg-white"}`}
      />
    );
  }

  if (!isConnected) {
    return (
      <View className="items-center justify-center flex-1">
        <Image source={images.NoWifi} />
      </View>
    );
  }

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <View className="flex-row mx-6 mt-5 mb-4">
        <TouchableOpacity
          className={`flex-1 items-center py-4 rounded-l-xl ${
            selectedTab === "upcoming" ? "bg-primary" : "bg-gray-300"
          }`}
          onPress={() => setSelectedTab("upcoming")}
        >
          <Text
            className={`font-sblack ${darkMode ? "text-white" : "text-black"} ${
              selectedTab === "upcoming" ? "text-white" : "text-black"
            }`}
          >
            Events
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          className={`flex-1 items-center py-4 rounded-r-xl ${
            selectedTab === "past" ? "bg-primary" : "bg-gray-300"
          }`}
          onPress={() => setSelectedTab("past")}
        >
          <Text
            className={`font-sblack ${darkMode ? "text-white" : "text-black"} ${
              selectedTab === "past" ? "text-white" : "text-black"
            }`}
          >
            Past Events
          </Text>
        </TouchableOpacity>
      </View>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 16 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {selectedTab === "upcoming" && upcomingEvents.length === 0 && (
          <View className="items-center justify-center flex-1 pt-11">
            <Text
              className={`font-sbold text-lg ${darkMode ? "text-white" : "text-black"}`}
            >
              No Events Yet
            </Text>
          </View>
        )}

        {selectedTab === "upcoming" &&
          upcomingEvents.map((event) => (
            <TouchableOpacity
              key={event.id}
              className={`mb-8 rounded-2xl shadow-2xl ${darkMode ? "bg-darkmode-lightgray" : "bg-neutral-200"}`}
              onPress={() => {
                if (event.id) {
                  navigation.navigate("eventDetails", {
                    id: event.id,
                  });
                } else {
                  console.log("No event ID found for this event.");
                }
              }}
            >
              <View className="relative">
                {event.image ? (
                  <Image
                    source={event.image}
                    className="w-full h-28 rounded-2xl"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-full h-28 bg-gray-200 rounded-2xl flex justify-center items-center">
                    <Text className="text-gray-500">No Image Available</Text>
                  </View>
                )}
                <TouchableOpacity
                  className="absolute top-2 right-2"
                  onPress={() => toggleLike(event.id)}
                >
                  <View className="items-center justify-center w-8 h-8 bg-white rounded-full shadow-md">
                    <Text
                      className={`text-lg ${likedEvents[event.id] ? "text-red-500" : "text-gray-500"}`}
                    >
                      {likedEvents[event.id] ? "♥" : "♡"}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              <View className="flex-row justify-between mt-4 ml-4">
                <View className="flex-1">
                  <Text
                    className={`text-lg font-sbold ${darkMode ? "text-white" : "text-black"}`}
                  >
                    {event.tripName}
                  </Text>
                  <Text
                    className={`font-sregular ${darkMode ? "text-darkmode-lightgreen" : "text-primary-greenblue"}`}
                  >
                    {`${event.startDate} - `}
                  </Text>
                  <Text
                    className={`font-sregular ${darkMode ? "text-darkmode-lightgreen" : "text-primary-greenblue"}`}
                  >
                    {event.endDate}
                  </Text>
                  <Text className="mb-3 text-gray-500 font-sregular">
                    {event.firstPlace} - {event.lastPlace}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}

        {selectedTab === "past" && pastEvents.length === 0 && (
          <View className="items-center justify-center flex-1 pt-11">
            <Text
              className={`font-sbold text-lg ${darkMode ? "text-white" : "text-black"}`}
            >
              No Past Events
            </Text>
          </View>
        )}

        {selectedTab === "past" &&
          pastEvents.map((event) => (
            <TouchableOpacity
              key={event.id}
              className={`mb-8 rounded-2xl shadow-2xl ${darkMode ? "bg-darkmode-lightgray" : "bg-neutral-200"}`}
              onPress={() => {
                if (event.id) {
                  navigation.navigate("eventDetails", {
                    id: event.id,
                  });
                } else {
                  console.log("No event ID found for this event.");
                }
              }}
            >
              <View className="relative">
                {event.image ? (
                  <Image
                    source={event.image}
                    className="w-full h-28 rounded-2xl"
                    resizeMode="cover"
                  />
                ) : (
                  <View className="w-full h-28 bg-gray-200 rounded-2xl flex justify-center items-center">
                    <Text className="text-gray-500">No Image Available</Text>
                  </View>
                )}
              </View>
              <View className="flex-row justify-between mt-4 ml-4">
                <View className="flex-1">
                  <Text
                    className={`text-lg font-sbold ${darkMode ? "text-white" : "text-black"}`}
                  >
                    {event.tripName}
                  </Text>
                  <Text
                    className={`font-sregular ${darkMode ? "text-darkmode-lightgreen" : "text-primary-greenblue"}`}
                  >
                    {`${event.startDate} - `}
                  </Text>
                  <Text
                    className={`font-sregular ${darkMode ? "text-darkmode-lightgreen" : "text-primary-greenblue"}`}
                  >
                    {event.endDate}
                  </Text>
                  <Text className="mb-3 text-gray-500 font-sregular">
                    {event.firstPlace} - {event.lastPlace}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Events;
