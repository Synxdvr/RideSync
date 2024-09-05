import React, { useState, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from "react-native-maps";
import * as Location from "expo-location";
import styles from "../styles/MapsStyle";
import SearchBar from "../components/SearchBar";
import LottieView from "lottie-react-native";

export default function Maps() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [middleRadius, setMiddleRadius] = useState(20);
  const [innerRadius, setInnerRadius] = useState(10);
  const [region, setRegion] = useState(null);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const initialRegion = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.007, // Initial zoom level
        longitudeDelta: 0.007, // Initial zoom level
      };

      setLocation(location.coords);
      setRegion(initialRegion);
    })();
  }, []);

  const adjustRadius = (region) => {
    const calculatedRadius = region.latitudeDelta * 3000;
    const calculatedMiddleRadius = calculatedRadius / 2;
    const calculatedInnerRadius = calculatedRadius / 5;

    setMiddleRadius(calculatedMiddleRadius);
    setInnerRadius(calculatedInnerRadius);
  };

  return (
    <View style={styles.container}>
      {location ? (
        <>
          <MapView
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            onRegionChangeComplete={(region) => {
              setRegion(region);
              adjustRadius(region);
            }}
          >
            <Circle
              center={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              radius={50}
              fillColor="rgba(3, 160, 210, 0.3)"
              strokeColor="rgba(3, 160, 210, 0.5)"
            />
            <Circle
              center={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              radius={middleRadius}
              fillColor="white"
            />
            <Circle
              center={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              radius={innerRadius}
              fillColor="#0883AA"
            />
          </MapView>
          <SearchBar />
        </>
      ) : (
        <LottieView
          source={require("../../assets/lottiefiles/MapsLoading.json")}
          autoPlay
          loop
          style={styles.loading}
        />
      )}
    </View>
  );
}
