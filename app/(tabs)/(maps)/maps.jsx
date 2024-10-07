import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  TouchableOpacity,
  Keyboard,
  ActivityIndicator,
} from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Header, MapComponent, SearchModal } from "../../../components";
import animations from "../../../constants/animations";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import { router } from "expo-router";

const maps = () => {
  const [location, setLocation] = useState(null);
  const [region, setRegion] = useState(null);
  const [marker, setMarker] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [middleRadius, setMiddleRadius] = useState(20);
  const [innerRadius, setInnerRadius] = useState(10);
  const mapRef = useRef(null);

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

  useEffect(() => {
    (async () => {
      try {
        let { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          console.log("Permission to access location was denied");
          setLoading(false);
          router.push("home");
          return;
        }

        let location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.BestForNavigation,
        });

        const initialRegion = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.007,
          longitudeDelta: 0.007,
        };

        setLocation(location.coords);
        setRegion(initialRegion);
        setLoading(false);
      } catch (error) {
        console.error("Error getting location:", error);
        setLoading(false);
      }
    })();
  }, []);

  const handlePlaceSelect = (data, details) => {
    console.log("Place selected:", data, details);
    if (details) {
      const { lat, lng } = details.geometry.location;
      const newRegion = {
        latitude: lat,
        longitude: lng,
        latitudeDelta: 0.007,
        longitudeDelta: 0.007,
      };

      setRegion(newRegion);
      setMarker({ latitude: lat, longitude: lng });
      mapRef.current.animateToRegion(newRegion, 1000);
      setModalVisible(false);

      setSearchHistory((prevHistory) => [
        { description: data.description, details },
        ...prevHistory.filter((item) => item.description !== data.description),
      ]);
    }
  };

  const handleRecentSearchSelect = (item) => {
    const { lat, lng } = item.details.geometry.location;
    const newRegion = {
      latitude: lat,
      longitude: lng,
      latitudeDelta: 0.007,
      longitudeDelta: 0.007,
    };

    setRegion(newRegion);
    setMarker({ latitude: lat, longitude: lng });
    mapRef.current.animateToRegion(newRegion, 1000);
    setModalVisible(false);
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

  return (
    <SafeAreaView className="flex-1">
      {location ? (
        <>
          <MapComponent
            location={location}
            region={region}
            setRegion={setRegion}
            marker={marker}
            setMarker={setMarker}
            isKeyboardVisible={isKeyboardVisible}
            middleRadius={middleRadius}
            innerRadius={innerRadius}
            mapRef={mapRef}
          />
          <Header setModalVisible={setModalVisible} />
          <TouchableOpacity
            className="absolute bottom-7 right-7 bg-white p-3 rounded-full shadow-lg border border-gray-300"
            onPress={centerMapOnUser}
          >
            <Ionicons name="locate" size={30} color="black" />
          </TouchableOpacity>
          <SearchModal
            modalVisible={modalVisible}
            setModalVisible={setModalVisible}
            handlePlaceSelect={handlePlaceSelect}
            searchHistory={searchHistory}
            handleRecentSearchSelect={handleRecentSearchSelect}
          />
        </>
      ) : (
        <LottieView
          source={animations.mapsLoading}
          autoPlay
          loop
          className="self-center w-full h-full"
        />
      )}
    </SafeAreaView>
  );
};

export default maps;
