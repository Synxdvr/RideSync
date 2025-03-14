import React, { useState, useEffect, useContext } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import animations from "../../constants/animations";
import { useRoute } from "@react-navigation/native";
import { RouteDrawer } from "../../components";
import { router } from "expo-router";
import { DarkModeContext } from "../../context/Darkmode";
import darkModeMapStyle from "../../constants/darkModeMap";

const GOOGLE_MAPS_APIKEY = "AIzaSyDEtkGrhMIGQ8e5ZA-XzamXV-mKH6_HFbs";

const Route = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [origin, setOrigin] = useState(null);
  const [eta, setEta] = useState(null);
  const [distance, setDistance] = useState(null);
  const [arrivalTime, setArrivalTime] = useState(null);
  const route = useRoute();
  const { latitude, longitude } = route.params;

  const destination = {
    latitude: Number(latitude),
    longitude: Number(longitude),
  };

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.BestForNavigation,
      });

      setOrigin({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

  const fetchPlaceDetails = async (placeId) => {
    const apiKey = GOOGLE_MAPS_APIKEY;
    const url = `https://maps.googleapis.com/maps/api/place/details/json?placeid=${placeId}&key=${apiKey}`;

    try {
      const response = await fetch(url);
      const result = await response.json();
      const location = result?.result?.geometry?.location;
      if (location) {
        const { lat, lng } = location;
        router.push({
          pathname: "/liveNavigation",
          params: {
            latitude: destination.latitude,
            longitude: destination.longitude,
          },
        });
      } else {
        console.error("Location data is not available in place details");
      }
    } catch (error) {
      console.error("Error fetching place details:", error);
    }
  };

  const handleStartRoute = () => {
    navigation.navigate("liveNavigation", {
      destination: {
        latitude: destination.latitude,
        longitude: destination.longitude,
      },
    });
  };

  const calculateArrivalTime = (duration) => {
    const currentTime = new Date();
    const arrivalTime = new Date(currentTime.getTime() + duration * 60000);
    let hours = arrivalTime.getHours();
    const minutes = arrivalTime.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes} ${ampm}`;
  };

  if (!origin) {
    return (
      <LottieView
        source={animations.mapsLoading}
        autoPlay
        loop
        className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}
      />
    );
  }

  return (
    <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      <MapView
        className="flex-1 mb-32"
        customMapStyle={darkMode ? darkModeMapStyle : []}
        initialRegion={{
          latitude: (origin.latitude + destination.latitude) / 2,
          longitude: (origin.longitude + destination.longitude) / 2,
          latitudeDelta: Math.abs(origin.latitude - destination.latitude) * 1.2,
          longitudeDelta:
            Math.abs(origin.longitude - destination.longitude) * 1.2,
        }}
      >
        <Marker coordinate={origin} title="Origin" />
        <Marker coordinate={destination} title="Destination" />
        <MapViewDirections
          origin={origin}
          destination={destination}
          apikey={GOOGLE_MAPS_APIKEY}
          region="ph"
          precision="high"
          timePrecision="now"
          strokeWidth={4}
          strokeColor="#0883AA"
          onReady={(result) => {
            setEta(result.duration);
            setDistance(result.distance);
            setArrivalTime(calculateArrivalTime(result.duration));
          }}
        />
      </MapView>
      <RouteDrawer
        eta={eta}
        distance={distance}
        arrivalTime={arrivalTime}
        origin={origin}
        destination={destination}
        onStartRoute={handleStartRoute}
      />
    </View>
  );
};

export default Route;
