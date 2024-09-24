import {
  View,
  Keyboard,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
  Text,
} from "react-native";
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
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";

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
  const [modalVisible, setModalVisible] = useState(false);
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
    }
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
              <TouchableOpacity onPress={() => setModalVisible(true)}>
                <View className="bg-white rounded-full shadow-md border border-gray-300 p-2 flex-row items-center">
                  <TextInput
                    placeholder="Type Here..."
                    className="bg-white rounded-lg flex-1 h-7 font-sbold"
                    editable={false}
                  />
                </View>
              </TouchableOpacity>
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
            className="absolute bottom-7 right-7 bg-white p-3 rounded-full shadow-lg border border-gray-300"
            onPress={centerMapOnUser}
          >
            <Ionicons name="locate" size={30} color="black" />
          </TouchableOpacity>
          <Modal
            animationType="slide"
            transparent={false}
            visible={modalVisible}
            onRequestClose={() => setModalVisible(false)}
          >
            <SafeAreaView className="flex-1 bg-white p-5">
              <GooglePlacesAutocomplete
                placeholder="Type Here..."
                onPress={handlePlaceSelect}
                fetchDetails={true}
                query={{
                  key: "AIzaSyBBjUZ43TPwlKJEXVZELyGV8cvybqtDUKY",
                  language: "en",
                  components: "country:ph",
                }}
                styles={{
                  textInputContainer: {
                    backgroundColor: "white",
                    borderRadius: 50,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                    elevation: 5,
                    borderWidth: 1,
                    borderColor: "#ccc",
                    padding: 5,
                    flexDirection: "row",
                    alignItems: "center",
                  },
                  textInput: {
                    backgroundColor: "white",
                    borderRadius: 50,
                    height: 30,
                    fontSize: 16,
                    fontFamily: "smedium",
                  },
                  listView: {
                    backgroundColor: "white",
                    borderRadius: 10,
                    fontFamily: "sregular",
                  },
                }}
                renderRow={(data) => {
                  const {
                    structured_formatting: { main_text, secondary_text },
                  } = data;
                  return (
                    <View className="flex-1">
                      <Text className="font-sbold text-lg">{main_text}</Text>
                      <Text className="font-sregular text-sm">
                        {secondary_text}
                      </Text>
                    </View>
                  );
                }}
                onFail={(error) => console.error(error)}
              />
            </SafeAreaView>
          </Modal>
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
