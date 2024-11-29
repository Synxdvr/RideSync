import React, { useState, useEffect, useRef, useContext } from "react";
import { View, SafeAreaView, Keyboard } from "react-native";
import {
  Header,
  MapComponent,
  SearchModal,
  PlaceDrawer,
  CenterButton,
} from "../../../components";
import animations from "../../../constants/animations";
import * as Location from "expo-location";
import LottieView from "lottie-react-native";
import { router } from "expo-router";
import { getDistance } from "geolib";
import { DarkModeContext } from "../../../context/Darkmode";
import NetInfo from "@react-native-community/netinfo";
import images from "../../../constants/images";

const maps = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [location, setLocation] = useState(null);
  const [region, setRegion] = useState(null);
  const [marker, setMarker] = useState(null);
  const [searchHistory, setSearchHistory] = useState([]);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading] = useState(true);
  const [middleRadius, setMiddleRadius] = useState(20);
  const [innerRadius, setInnerRadius] = useState(10);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [distance, setDistance] = useState(0);
  const [placeSelected, setPlaceSelected] = useState(false);
  const [initialCentered, setInitialCentered] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const mapRef = useRef(null);
  const locationSubscription = useRef(null);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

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
      unsubscribe();
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  }, []);

  useEffect(() => {
    const requestLocationPermission = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Permission to access location was denied");
        setLoading(false);
        router.push("home");
        return;
      }
      watchLocation();
    };

    const watchLocation = async () => {
      locationSubscription.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 0,
          distanceInterval: 0,
        },
        (location) => {
          setLocation(location.coords);
          setLoading(false);

          if (!initialCentered) {
            const newRegion = {
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
              latitudeDelta: 0.007,
              longitudeDelta: 0.007,
            };
            setRegion(newRegion);
            mapRef.current.animateToRegion(newRegion, 1000);
            setInitialCentered(true);
          }
        }
      );
    };

    requestLocationPermission();

    return () => {
      if (locationSubscription.current) {
        locationSubscription.current.remove();
      }
    };
  }, [initialCentered]);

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

      setSelectedPlace(data);
      const distance =
        getDistance(
          { latitude: location.latitude, longitude: location.longitude },
          { latitude: lat, longitude: lng }
        ) / 1000;
      setDistance(distance);
      setPlaceSelected(true);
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

    setSelectedPlace(item);
    const distance =
      getDistance(
        { latitude: location.latitude, longitude: location.longitude },
        { latitude: lat, longitude: lng }
      ) / 1000;
    setDistance(distance);
    setPlaceSelected(true);
  };

  if (!isConnected) {
    return (
      <View className="items-center justify-center flex-1">
        <Image source={images.NoWifi} />
      </View>
    );
  }

  return (
    <SafeAreaView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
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
            placeSelected={placeSelected}
            setPlaceSelected={setPlaceSelected}
          />
          <Header setModalVisible={setModalVisible} />
          <CenterButton
            mapRef={mapRef}
            location={location}
            darkMode={darkMode}
          />
          <SearchModal
            modalVisible={modalVisible}
            setModalVisible={setModalVisible}
            handlePlaceSelect={handlePlaceSelect}
            searchHistory={searchHistory}
            handleRecentSearchSelect={handleRecentSearchSelect}
          />
          <PlaceDrawer
            place={selectedPlace}
            distance={distance}
            visible={placeSelected}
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
