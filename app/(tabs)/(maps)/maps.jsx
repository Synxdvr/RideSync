import { View, Keyboard, TouchableOpacity, StyleSheet } from "react-native";
import { SearchBar } from "react-native-elements";
import { useState, useRef, useEffect } from "react";
import LottieView from "lottie-react-native";
import images from "../../../constants/images";
import MapView, { PROVIDER_GOOGLE, Circle } from "react-native-maps";
import * as Location from "expo-location";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";
import { router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";

const maps = () => {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [middleRadius, setMiddleRadius] = useState(20);
  const [innerRadius, setInnerRadius] = useState(10);
  const [region, setRegion] = useState(null);
  const [marker, setMarker] = useState(null);
  const mapRef = useRef(null);
  const [isKeyboardVisible, setIsKeyboardVisible] = useState(false);
  const [search, setSearch] = useState("");
  const regionRef = useRef(null);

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
      regionRef.current = initialRegion;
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

    if (marker) {
      setMarker(null);
    }

    setMarker(coordinate);
  };

  const updateSearch = (search) => {
    setSearch(search);
  };

  return (
    <SafeAreaView className="flex-1">
      {location ? (
        <>
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            region={region}
            onRegionChangeComplete={(newRegion) => {
              if (!isKeyboardVisible && !regionRef.current) {
                setRegion(newRegion);
                adjustRadius(newRegion);
                regionRef.current = newRegion;
              }
            }}
            onPress={handleMapPress}
            style={{ ...StyleSheet.absoluteFillObject }}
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
          <View className="absolute top-14 left-5 right-5 flex-row items-start">
            <View className="flex-1">
              <SearchBar
                placeholder="Type Here..."
                onChangeText={updateSearch}
                value={search}
                placeholderTextColor="gray"
                inputContainerStyle={{
                  backgroundColor: "white",
                  borderRadius: 50,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 4,
                  elevation: 2,
                }}
                containerStyle={{
                  flex: 1,
                  backgroundColor: "white",
                  borderTopWidth: 0,
                  borderBottomWidth: 0,
                  borderRadius: 50,
                  backgroundColor: "transparent",
                  padding: 0,
                  margin: 0,
                }}
              />
            </View>
            <View className="ml-3 flex-col">
              <TouchableOpacity
                className="bg-primary rounded-full p-2 mb-2"
                onPress={() => router.push("/notif")}
              >
                <Ionicons
                  name="notifications-outline"
                  size={30}
                  color="white"
                />
              </TouchableOpacity>
              <TouchableOpacity
                className="bg-primary rounded-full p-2"
                onPress={() => router.push("/chatscreen")}
              >
                <Entypo name="chat" size={30} color="white" />
              </TouchableOpacity>
            </View>
          </View>
          <TouchableOpacity
            className="absolute bottom-7 right-7 bg-white p-3 rounded-full"
            onPress={centerMapOnUser}
            style={{ elevation: 3 }}
          >
            <Ionicons name="locate" size={30} color="black" />
          </TouchableOpacity>
        </>
      ) : (
        <LottieView
          source={images.mapsLoading}
          autoPlay
          loop
          className="self-center w-full h-full"
        />
      )}
    </SafeAreaView>
  );
};

export default maps;
