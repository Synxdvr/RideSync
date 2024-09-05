import React, { useState, useEffect, useRef } from "react";
import { View, TouchableOpacity, Keyboard, Platform } from "react-native";
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from "react-native-maps";
import * as Location from "expo-location";
import styles from "../styles/MapsStyle";
import SearchBar from "../components/SearchBar";
import LottieView from "lottie-react-native";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function Maps() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [middleRadius, setMiddleRadius] = useState(20);
  const [innerRadius, setInnerRadius] = useState(10);
  const [region, setRegion] = useState(null);
  const [marker, setMarker] = useState(null);
  const mapRef = useRef(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);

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
        latitudeDelta: 0.007,
        longitudeDelta: 0.007,
      };

      setLocation(location.coords);
      setRegion(initialRegion);
    })();
  }, []);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      () => {
        setIsKeyboardVisible(true);
      }
    );

    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      () => {
        setIsKeyboardVisible(false);
      }
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  const adjustRadius = (region) => {
    const calculatedRadius = region.latitudeDelta * 3000;
    const calculatedMiddleRadius = calculatedRadius / 2;
    const calculatedInnerRadius = calculatedRadius / 5;

    setMiddleRadius(calculatedMiddleRadius);
    setInnerRadius(calculatedInnerRadius);
  };

  const centerMapOnUser = () => {
    if (mapRef.current && location) {
      const newRegion = {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: 0.007,
        longitudeDelta: 0.007,
      };

      mapRef.current.animateToRegion(newRegion, 1000);
    } else {
      console.log("Map reference or location is not available");
    }
  };

  const handleMapPress = (event) => {
    const { coordinate } = event.nativeEvent;
    setMarker(coordinate);
  };

  return (
    <View style={styles.container}>
      {location ? (
        <>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            region={region}
            onRegionChangeComplete={(region) => {
              if (!isKeyboardVisible) {
                setRegion(region);
                adjustRadius(region);
              }
            }}
            onPress={handleMapPress}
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
            {marker && <Marker coordinate={marker} />}
          </MapView>
          <SearchBar />
          <TouchableOpacity
            style={styles.centerButton}
            onPress={centerMapOnUser}
          >
            <Ionicons name="locate" size={30} color="black" />
          </TouchableOpacity>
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
