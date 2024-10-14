import React, { useState, useEffect } from "react";
import MapView, { Marker } from "react-native-maps";
import MapViewDirections from "react-native-maps-directions";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import animations from "../../constants/animations";
import { useRoute } from "@react-navigation/native";

const GOOGLE_MAPS_APIKEY = "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY";

const Route = () => {
  const [origin, setOrigin] = useState(null);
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
    <MapView
      className="flex-1"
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
        strokeWidth={3}
        strokeColor="#0883AA"
      />
    </MapView>
  );
};

export default Route;
