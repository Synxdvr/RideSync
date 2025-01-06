import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import auth from "@react-native-firebase/auth";
import DeleteModal from "../../../components/DeleteModal";
import OfflineConfirm from "../../../components/OfflineConfirm";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Plan = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [trips, setTrips] = useState([]);
  const [selectedTab, setSelectedTab] = useState("ongoing");
  const [downloadStates, setDownloadStates] = useState({});
  const [bookmarkStates, setBookmarkStates] = useState({});
  const [isClick, setIsClick] = useState(false);
  const router = useRouter();
  const userId = auth().currentUser.uid;
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [offlineConfirmVisible, setOfflineConfirmVisible] = useState(false);
  const [offlineTripName, setOfflineTripName] = useState("");
  const navigation = useNavigation();

  const fetchTrips = async () => {
    try {
      const tripsSnapshot = await firestore()
        .collection("trips")
        .where("userId", "==", userId)
        .get();
      const tripsData = tripsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      // Merge the bookmarked state with the fetched trips data
      const mergedTripsData = tripsData.map((trip) => ({
        ...trip,
        bookmarked: bookmarkStates[trip.id] || false,
      }));
      setTrips(mergedTripsData);
    } catch (error) {
      console.error("Error fetching trips:", error);
    }
  };

  // const loadDownloadedTrips = async () => {
  //   try {
  //     const downloadedTrips = await AsyncStorage.getItem("downloadedTrips");
  //     if (downloadedTrips) {
  //       const parsedTrips = JSON.parse(downloadedTrips).map((trip) => ({
  //         ...trip,
  //         startDate: new Date(trip.startDate), // Correctly convert ISO string to Date
  //         endDate: new Date(trip.endDate), // Assuming endDate follows the same pattern
  //       }));
  //       setTrips((prevTrips) => [...parsedTrips, ...prevTrips]);
  //       const downloadStates = parsedTrips.reduce((acc, trip) => {
  //         acc[trip.id] = true;
  //         return acc;
  //       }, {});
  //       setDownloadStates(downloadStates);
  //     }
  //   } catch (error) {
  //     console.error("Error loading downloaded trips:", error);
  //   }
  // };

  useEffect(() => {
    // loadDownloadedTrips();
    fetchTrips();
  }, []);

  const toggleDownload = async (tripId) => {
    const trip = trips.find((trip) => trip.id === tripId);
    if (downloadStates[tripId]) {
      // Remove from AsyncStorage
      try {
        const downloadedTrips = await AsyncStorage.getItem("downloadedTrips");
        if (downloadedTrips) {
          const parsedTrips = JSON.parse(downloadedTrips);
          const updatedTrips = parsedTrips.filter((t) => t.id !== tripId);
          await AsyncStorage.setItem(
            "downloadedTrips",
            JSON.stringify(updatedTrips)
          );
          setDownloadStates((prevState) => ({
            ...prevState,
            [tripId]: false,
          }));
        }
      } catch (error) {
        console.error("Error removing trip from AsyncStorage:", error);
      }
    } else {
      // Save to AsyncStorage
      try {
        const downloadedTrips = await AsyncStorage.getItem("downloadedTrips");
        const parsedTrips = downloadedTrips ? JSON.parse(downloadedTrips) : [];
        const tripWithConvertedDates = {
          ...trip,
          startDate: trip.startDate.toDate().toISOString(), // Convert Firestore Timestamp to ISO string
          endDate: trip.endDate.toDate().toISOString(), // Assuming you have an endDate and need to do the same
        };
        parsedTrips.push(tripWithConvertedDates);
        await AsyncStorage.setItem(
          "downloadedTrips",
          JSON.stringify(parsedTrips)
        );
        setDownloadStates((prevState) => ({
          ...prevState,
          [tripId]: true,
        }));
        setOfflineTripName(trip.tripName);
        setOfflineConfirmVisible(true);
      } catch (error) {
        console.error("Error saving trip to AsyncStorage:", error);
      }
    }
  };

  const toggleBookmark = (tripId) => {
    setBookmarkStates((prevBookmarkStates) => ({
      ...prevBookmarkStates,
      [tripId]: !prevBookmarkStates[tripId],
    }));
    setTrips((prevTrips) =>
      prevTrips.map((trip) =>
        trip.id === tripId ? { ...trip, bookmarked: !trip.bookmarked } : trip
      )
    );
  };

  const currentDate = new Date();
  const currentDateOnly = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate()
  );

  const ongoingTrips = trips
    .filter((trip) => {
      const startDateOnly = new Date(
        trip.startDate.toDate().getFullYear(),
        trip.startDate.toDate().getMonth(),
        trip.startDate.toDate().getDate()
      );
      const endDateOnly = new Date(
        trip.endDate.toDate().getFullYear(),
        trip.endDate.toDate().getMonth(),
        trip.endDate.toDate().getDate()
      );
      return currentDateOnly <= endDateOnly;
    })
    .sort((a, b) => {
      if (a.bookmarked === b.bookmarked) {
        return new Date(a.startDate.toDate()) - new Date(b.startDate.toDate());
      }
      return a.bookmarked ? -1 : 1;
    });

  const pastTrips = trips
    .filter((trip) => {
      const endDateOnly = new Date(
        trip.endDate.toDate().getFullYear(),
        trip.endDate.toDate().getMonth(),
        trip.endDate.toDate().getDate()
      );
      return currentDateOnly > endDateOnly;
    })
    .sort((a, b) => {
      if (a.bookmarked === b.bookmarked) {
        return new Date(a.startDate.toDate()) - new Date(b.startDate.toDate());
      }
      return a.bookmarked ? -1 : 1;
    });

  const deleteTrip = async (tripId) => {
    try {
      const tripRef = firestore().collection("trips").doc(tripId);

      // Fetch all 'days' documents within the trip
      const daysSnapshot = await tripRef.collection("days").get();

      for (const dayDoc of daysSnapshot.docs) {
        const dayRef = tripRef.collection("days").doc(dayDoc.id);

        // Fetch all 'attractions' documents within the day
        const attractionsSnapshot = await dayRef
          .collection("attractions")
          .get();

        // Delete each 'attraction' document
        const attractionBatch = firestore().batch();
        attractionsSnapshot.docs.forEach((attractionDoc) => {
          attractionBatch.delete(attractionDoc.ref);
        });
        await attractionBatch.commit(); // Commit the batch for 'attractions'

        // Delete the 'day' document
        await dayRef.delete();
      }

      // Delete the main 'trip' document
      await tripRef.delete();

      // Update the UI or state
      setTrips((prevTrips) => prevTrips.filter((trip) => trip.id !== tripId));
      console.log("Trip and its sub-collections deleted successfully.");
    } catch (error) {
      console.error("Error deleting trip:", error);
    }
  };

  const confirmDeleteTrip = (tripId) => {
    setTripToDelete(tripId);
    setModalVisible(true);
  };

  const goToList = (tripId) => {
    console.log("Navigating to List screen with tripId:", tripId);
    navigation.navigate("list", { tripId }); // Use the name of your List route
  };

  const handleDelete = () => {
    if (tripToDelete) {
      deleteTrip(tripToDelete);
    }
    setModalVisible(false);
  };

  // Pull to Refresh Function
  const onRefresh = async () => {
    setRefreshing(true); // Start refreshing
    await fetchTrips(); // Fetch group chats again
    setRefreshing(false); // End refreshing
  };

  return (
    <View className="flex-1">
      <ScrollView
        className={`flex-1 px-4 ${darkMode ? "bg-darkmode" : "bg-white"}`}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <SafeAreaView className="flex-row mx-6 mt-5 mb-4">
          <TouchableOpacity
            className={`flex-1 items-center py-4 rounded-l-xl ${
              selectedTab === "ongoing" ? "bg-primary" : "bg-gray-300"
            }`}
            onPress={() => setSelectedTab("ongoing")}
          >
            <Text
              className={`font-sblack ${darkMode ? "text-white" : "text-black"} ${
                selectedTab === "ongoing" ? "text-white" : "text-black"
              }`}
            >
              Ongoing Trips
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
              Past Trips
            </Text>
          </TouchableOpacity>
        </SafeAreaView>

        {selectedTab === "ongoing" && ongoingTrips.length === 0 && (
          <View className="items-center justify-center flex-1 pt-11">
            <Text
              className={`font-sbold text-lg ${darkMode ? "text-white" : "text-black"}`}
            >
              No Trips Yet
            </Text>
          </View>
        )}

        {selectedTab === "past" && pastTrips.length === 0 && (
          <View className="items-center justify-center flex-1 pt-11">
            <Text
              className={`font-sbold text-lg ${darkMode ? "text-white" : "text-black"}`}
            >
              No Trips Yet
            </Text>
          </View>
        )}

        {selectedTab === "ongoing" && (
          <View className="pb-16">
            {ongoingTrips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                className={`rounded-xl ${darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"} mb-4`}
                onPress={() => goToList(trip.id)}
                onLongPress={() => confirmDeleteTrip(trip.id)}
              >
                {trip.image ? (
                  <Image
                    source={{ uri: trip.image }}
                    className="w-full h-32 rounded-t-xl"
                  />
                ) : (
                  <View className="items-center justify-center w-full h-32 bg-gray-300 rounded-t-xl">
                    <MaterialIcons
                      name="image-not-supported"
                      size={24}
                      color="black"
                    />
                    <Text className="text-gray-600">No Image</Text>
                  </View>
                )}
                <View className="flex-row items-center justify-between p-3">
                  <View>
                    <Text
                      className={`text-lg font-sbold ${darkMode ? "text-white" : "text-black"}`}
                    >
                      {trip.tripName}
                    </Text>
                    <Text
                      className={`font-smedium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {new Date(trip.startDate.toDate()).toDateString()} -{" "}
                      {new Date(trip.endDate.toDate()).toDateString()}
                    </Text>
                  </View>
                  <View className="right-0 flex-row gap-4 p-3">
                    <TouchableOpacity onPress={() => toggleDownload(trip.id)}>
                      <MaterialCommunityIcons
                        name={
                          downloadStates[trip.id]
                            ? "download-circle"
                            : "download-circle-outline"
                        }
                        size={30}
                        color="#0883AA"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => toggleBookmark(trip.id)}>
                      <FontAwesome
                        name={trip.bookmarked ? "bookmark" : "bookmark-o"}
                        size={30}
                        color="#0883AA"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {selectedTab === "past" && (
          <View className="pb-16">
            {pastTrips.map((trip) => (
              <TouchableOpacity
                key={trip.id}
                className={`rounded-xl ${darkMode ? "bg-darkmode-lightgray" : "bg-gray-200"} mb-4`}
                onPress={() => goToList(trip.id)}
                onLongPress={() => confirmDeleteTrip(trip.id)}
              >
                {trip.image ? (
                  <Image
                    source={{ uri: trip.image }}
                    className="w-full h-32 rounded-t-xl"
                  />
                ) : (
                  <View className="items-center justify-center w-full h-32 bg-gray-300 rounded-t-xl">
                    <MaterialIcons
                      name="image-not-supported"
                      size={24}
                      color="black"
                    />
                    <Text className="text-gray-600">No Image</Text>
                  </View>
                )}
                <View className="flex-row items-center justify-between p-3">
                  <View>
                    <Text
                      className={`text-lg font-sbold ${darkMode ? "text-white" : "text-black"}`}
                    >
                      {trip.tripName}
                    </Text>
                    <Text
                      className={`font-smedium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                    >
                      {new Date(trip.startDate.toDate()).toDateString()} -{" "}
                      {new Date(trip.endDate.toDate()).toDateString()}
                    </Text>
                  </View>
                  <View className="right-0 flex-row gap-4 p-3">
                    <TouchableOpacity onPress={() => toggleDownload(trip.id)}>
                      <MaterialCommunityIcons
                        name={
                          downloadStates[trip.id]
                            ? "download-circle"
                            : "download-circle-outline"
                        }
                        size={30}
                        color="#0883AA"
                      />
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => toggleBookmark(trip.id)}>
                      <FontAwesome
                        name={trip.bookmarked ? "bookmark" : "bookmark-o"}
                        size={30}
                        color="#0883AA"
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {isClick && (
        <View className="absolute right-0 p-2 bottom-20">
          <TouchableOpacity
            className="flex-row items-center gap-5 px-4 py-2"
            onPress={() => router.push("suggest")}
          >
            <Text className="text-primary font-sregular">Get Suggestions</Text>
            <View className="items-center justify-center w-10 h-10 rounded-full bg-primary">
              <Text className="text-white font-sblack">AI</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            className="flex-row items-center gap-5 px-4 py-2"
            onPress={() => router.push("create")}
          >
            <Text className="text-primary font-sregular">Create New Trip</Text>
            <View className="items-center justify-center w-10 h-10 rounded-full bg-primary">
              <FontAwesome5 name="plus" size={16} color="white" />
            </View>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        className="absolute items-center justify-center rounded-full bottom-4 right-4 bg-primary w-14 h-14"
        onPress={() => setIsClick(!isClick)}
      >
        <FontAwesome5
          name={isClick ? "times" : "plus"}
          size={24}
          color="white"
        />
      </TouchableOpacity>

      <DeleteModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onDelete={handleDelete}
      />

      <OfflineConfirm
        visible={offlineConfirmVisible}
        onCancel={() => setOfflineConfirmVisible(false)}
        tripName={offlineTripName}
      />
    </View>
  );
};

export default Plan;
