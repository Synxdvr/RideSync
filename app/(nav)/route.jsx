import React, { useState, useEffect } from "react";
import { View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import animations from "../../constants/animations";
import { useRoute } from "@react-navigation/native";
import { RouteDrawer } from "../../components";

const GOOGLE_MAPS_APIKEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

const Route = () => {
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

  const handleStartRoute = () => {
    console.log("Route started");
  };

  const calculateArrivalTime = (duration) => {
    const currentTime = new Date();
    const arrivalTime = new Date(currentTime.getTime() + duration * 60000);
    let hours = arrivalTime.getHours();
    const minutes = arrivalTime.getMinutes();
    const ampm = hours >= 12 ? "PM" : "AM";
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    return `${hours}:${minutes < 10 ? "0" : ""}${minutes} ${ampm}`;
  };

  if (!origin) {
    return (
      <LottieView
        source={animations.mapsLoading}
        autoPlay
        loop
        className="flex-1"
      />
    );
  }

  return (
    <View className="flex-1">
      <MapView
        className="flex-1 mb-32"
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
        onStartRoute={handleStartRoute}
      />
    </View>
  );
};

export default Route;
