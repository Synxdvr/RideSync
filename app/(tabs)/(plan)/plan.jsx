import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from "react-native";
import firestore from "@react-native-firebase/firestore";
import { DarkModeContext } from "../../../context/Darkmode";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import auth from "@react-native-firebase/auth";
import DeleteModal from "../../../components/DeleteModal";
import OfflineConfirm from "../../../components/OfflineConfirm";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import NetInfo from "@react-native-community/netinfo";

const Plan = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [trips, setTrips] = useState([]);
  const [selectedTab, setSelectedTab] = useState("ongoing");
  const [downloadStates, setDownloadStates] = useState({});
  const [bookmarkStates, setBookmarkStates] = useState({});
  const [isClick, setIsClick] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const router = useRouter();
  const userId = auth().currentUser.uid;
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [offlineConfirmVisible, setOfflineConfirmVisible] = useState(false);
  const [offlineTripName, setOfflineTripName] = useState("");
  const navigation = useNavigation();

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });
    return () => unsubscribe();
  }, []);

  const fetchTrips = async () => {
    try {
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected) {
        // Load offline trips from AsyncStorage
        const offlineTrips =
          JSON.parse(await AsyncStorage.getItem("offlineTrips")) || {};
        const tripsArray = Object.values(offlineTrips).map((trip) => ({
          ...trip,
          startDate: trip.startDate ? new Date(trip.startDate) : null, // Ensure startDate is a Date object
          endDate: trip.endDate ? new Date(trip.endDate) : null, // Ensure endDate is a Date object
        }));
        setTrips(tripsArray);
      } else {
        // Fetch trips from Firestore
        const tripsSnapshot = await firestore()
          .collection("trips")
          .where("userId", "==", userId)
          .get();
        const tripsData = tripsSnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            startDate: data.startDate?.toDate() || null, // Ensure startDate is a Date object or null
            endDate: data.endDate?.toDate() || null, // Ensure endDate is a Date object or null
          };
        });
        setTrips(tripsData);
      }
    } catch (error) {
      console.error("Error fetching trips:", error);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const toggleDownload = async (tripId) => {
    const currentTrip = trips.find((trip) => trip.id === tripId);
    const newDownloadState = !downloadStates[tripId];

    try {
      const netInfo = await NetInfo.fetch();
      if (!netInfo.isConnected && newDownloadState) {
        // Show alert if trying to save offline while offline
        Alert.alert(
          "No Internet Connection",
          "You need an internet connection to save trips offline."
        );
        return;
      }

      if (newDownloadState) {
        // Fetch trip details (days and attractions) from Firestore
        const daysSnapshot = await firestore()
          .collection("trips")
          .doc(tripId)
          .collection("days")
          .orderBy("dayNumber")
          .get();

        const daysData = [];
        for (const dayDoc of daysSnapshot.docs) {
          const dayData = dayDoc.data();
          const attractionsSnapshot = await dayDoc.ref
            .collection("attractions")
            .get();

          const attractions = attractionsSnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          daysData.push({
            dayId: dayDoc.id,
            dayDate: dayData.dayDate?.toDate(),
            dayNumber: dayData.dayNumber,
            attractions,
          });
        }

        // Save trip with its details to AsyncStorage
        const offlineTrips =
          JSON.parse(await AsyncStorage.getItem("offlineTrips")) || {};
        offlineTrips[tripId] = { ...currentTrip, days: daysData };
        await AsyncStorage.setItem(
          "offlineTrips",
          JSON.stringify(offlineTrips)
        );
      } else {
        // Remove trip from AsyncStorage
        const offlineTrips =
          JSON.parse(await AsyncStorage.getItem("offlineTrips")) || {};
        delete offlineTrips[tripId];
        await AsyncStorage.setItem(
          "offlineTrips",
          JSON.stringify(offlineTrips)
        );
      }

      setDownloadStates((prevState) => ({
        ...prevState,
        [tripId]: newDownloadState,
      }));
    } catch (error) {
      console.error("Error toggling offline state:", error);
    }
  };

  const toggleBookmark = async (tripId) => {
    const currentTrip = trips.find((trip) => trip.id === tripId);
    const newBookmarkState = !currentTrip.bookmarked;

    try {
      const tripRef = firestore().collection("trips").doc(tripId);
      await tripRef.set(
        {
          bookmarked: newBookmarkState,
        },
        { merge: true }
      );
      setTrips((prevTrips) =>
        prevTrips.map((trip) =>
          trip.id === tripId ? { ...trip, bookmarked: newBookmarkState } : trip
        )
      );
    } catch (error) {
      console.error("Error updating bookmark status:", error);
    }
  };

  const currentDate = new Date();

  const ongoingTrips = trips
    .filter((trip) => {
      const endDate = trip.endDate; // Already converted to Date
      return endDate && currentDate < endDate; // Check if the trip is still ongoing
    })
    .sort((a, b) => {
      if (a.bookmarked === b.bookmarked) {
        return new Date(a.startDate) - new Date(b.startDate);
      }
      return a.bookmarked ? -1 : 1;
    });

  const pastTrips = trips
    .filter((trip) => {
      const endDate = trip.endDate; // Already converted to Date
      return endDate && currentDate >= endDate; // Check if the trip has ended
    })
    .sort((a, b) => {
      if (a.bookmarked === b.bookmarked) {
        return new Date(a.startDate) - new Date(b.startDate);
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

  const renderImage = (trip) => {
    const isSavedOffline = downloadStates[trip.id];

    if (!isConnected && !isSavedOffline) {
      // Show "No Connection" if offline and trip is not saved offline
      return (
        <View className="items-center justify-center w-full h-32 bg-gray-300 rounded-t-xl">
          <Text className="text-gray-600">No Connection</Text>
        </View>
      );
    }

    if (trip.image) {
      // Show the trip image
      return (
        <Image
          source={{ uri: trip.image }}
          className="w-full h-32 rounded-t-xl"
        />
      );
    }

    // Show "No Image" if no image is available
    return (
      <View className="items-center justify-center w-full h-32 bg-gray-300 rounded-t-xl">
        <MaterialIcons name="image-not-supported" size={24} color="black" />
        <Text className="text-gray-600">No Image</Text>
      </View>
    );
  };

  const renderDownloadButton = (tripId) => {
    const isSavedOffline = downloadStates[tripId];

    return (
      <TouchableOpacity
        onPress={() => toggleDownload(tripId)}
        disabled={!isConnected && isSavedOffline} // Disable if offline and already saved
      >
        <MaterialCommunityIcons
          name={isSavedOffline ? "download-circle" : "download-circle-outline"}
          size={30}
          color={!isConnected && isSavedOffline ? "gray" : "#0883AA"} // Gray out if disabled
        />
      </TouchableOpacity>
    );
  };

  return (
    <View className="flex-1">
      <SafeAreaView
        className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}
      >
        <View className="flex-row mx-6 mt-5 mb-4">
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
        </View>

        <ScrollView
          className="flex-1 px-4"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
          onScroll={() => setIsClick(false)} // Reset button to plus icon on scroll
        >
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
                  {renderImage(trip)}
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
                        {trip.startDate?.toDateString()},{" "}
                        {trip.startDate?.toLocaleTimeString()} -
                      </Text>
                      <Text
                        className={`font-smedium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {trip.endDate?.toDateString()},{" "}
                        {trip.endDate?.toLocaleTimeString()}
                      </Text>
                    </View>
                    <View className="flex-row items-center gap-4">
                      {trip.vehicle === "Car" && (
                        <FontAwesome5
                          name="car-side"
                          size={24}
                          color="#0883AA"
                        />
                      )}
                      {trip.vehicle === "Motorcycle" && (
                        <FontAwesome6
                          name="motorcycle"
                          size={24}
                          color="#0883AA"
                        />
                      )}
                      {trip.vehicle === "Bicycle" && (
                        <MaterialCommunityIcons
                          name="bicycle-basket"
                          size={30}
                          color="#0883AA"
                        />
                      )}
                      {renderDownloadButton(trip.id)}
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
                  {renderImage(trip)}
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
                        {trip.startDate?.toDateString()},{" "}
                        {trip.startDate?.toLocaleTimeString()} -
                      </Text>
                      <Text
                        className={`font-smedium ${darkMode ? "text-gray-400" : "text-gray-600"}`}
                      >
                        {trip.endDate?.toDateString()},{" "}
                        {trip.endDate?.toLocaleTimeString()}
                      </Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      </SafeAreaView>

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
