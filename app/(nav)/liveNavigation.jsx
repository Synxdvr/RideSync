import MapView, { PROVIDER_GOOGLE, Marker } from "react-native-maps";
import { StyleSheet, PermissionsAndroid, Platform, View } from "react-native";
import React, { useState, useEffect, useRef, useContext } from "react";
import Geolocation from "@react-native-community/geolocation";
import LottieView from "lottie-react-native";
import MapViewDirections from "react-native-maps-directions";
import animations from "../../constants/animations";
import { NavDrawer, TurnDrawer, NavCenterButton } from "../../components";
import { useRoute } from "@react-navigation/native";
import { DarkModeContext } from "../../context/Darkmode";
import darkModeMapStyle from "../../constants/darkModeMap";

const GOOGLE_MAPS_APIKEY = "AIzaSyCemsGSnQkZnwTuGGYFOnODHNkSXoL2dmA";

const liveNavigation = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [region, setRegion] = useState(null);
  const [heading, setHeading] = useState(0);
  const [distance, setDistance] = useState(0);
  const [duration, setDuration] = useState(0);
  const [eta, setEta] = useState("");
  const [strokeWidth, setStrokeWidth] = useState(10);
  const mapRef = useRef(null);

  const route = useRoute();
  const { destination } = route.params;

  useEffect(() => {
    const requestLocationPermission = async () => {
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: "Location Permission",
            message: "App needs access to your location",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK",
          }
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          console.log("Location permission denied");
          return;
        }
      }

      Geolocation.getCurrentPosition(
        (position) => {
          const newRegion = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            latitudeDelta: 0.002,
            longitudeDelta: 0.002,
          };
          setRegion(newRegion);
          setHeading(position.coords.heading);
          if (mapRef.current) {
            mapRef.current.animateCamera(
              {
                center: newRegion,
                pitch: 50,
                heading: position.coords.heading,
                altitude: 1000,
                zoom: 20,
              },
              { duration: 1000 }
            );
          }
        },
        (error) => console.log("Geolocation error (initial):", error),
        {
          enableHighAccuracy: true,
        }
      );

      Geolocation.watchPosition(
        (position) => {
          const newRegion = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            latitudeDelta: 0.002,
            longitudeDelta: 0.002,
          };
          setRegion(newRegion);
          setHeading(position.coords.heading);
          if (mapRef.current) {
            mapRef.current.animateCamera(
              {
                center: newRegion,
                pitch: 50,
                heading: position.coords.heading,
                altitude: 1000,
                zoom: 20,
              },
              { duration: 1000 }
            );
          }
        },
        (error) => console.log("Geolocation error (watch):", error),
        {
          enableHighAccuracy: true,
          distanceFilter: 10,
          interval: 5000,
          fastestInterval: 2000,
        }
      );
    };

    requestLocationPermission();
  }, []);

  const calculateEta = (duration) => {
    const now = new Date();
    now.setMinutes(now.getMinutes() + duration);
    return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDuration = (duration) => {
    const roundedDuration = Math.round(duration);
    if (roundedDuration >= 60) {
      const hours = Math.floor(roundedDuration / 60);
      const minutes = roundedDuration % 60;
      return `${hours} hr ${minutes} min`;
    }
    return `${roundedDuration} min`;
  };

  const handleRegionChangeComplete = (newRegion) => {
    const zoomLevel = Math.log2(
      360 * (newRegion.width / 256 / newRegion.longitudeDelta)
    );
    if (zoomLevel > 15) {
      setStrokeWidth(20);
    } else {
      setStrokeWidth(5);
    }
  };

  return (
    <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
      {!region ? (
        <LottieView
          source={animations.mapsLoading}
          autoPlay
          loop
          className="self-center w-full h-full"
        />
      ) : (
        <>
          <MapView
            style={{ ...StyleSheet.absoluteFillObject }}
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            initialRegion={region}
            showsUserLocation={true}
            showsMyLocationButton={false}
            rotateEnabled={true}
            showsCompass={false}
            pitchEnabled={false}
            heading={heading}
            customMapStyle={darkMode ? darkModeMapStyle : []}
            onRegionChangeComplete={handleRegionChangeComplete}
          >
            {destination.latitude && destination.longitude && (
              <Marker coordinate={destination} title="Destination" />
            )}
            <MapViewDirections
              origin={region}
              destination={destination}
              apikey={GOOGLE_MAPS_APIKEY}
              strokeWidth={strokeWidth}
              strokeColor="#0883AA"
              onReady={(result) => {
                setDistance(Math.round(result.distance));
                setDuration(formatDuration(result.duration));
                setEta(calculateEta(result.duration));
              }}
            />
          </MapView>
          <NavDrawer distance={distance} duration={duration} eta={eta} />
          <TurnDrawer origin={region} destination={destination} />
          <NavCenterButton
            mapRef={mapRef}
            location={region}
            darkMode={darkMode}
          />
        </>
      )}
    </View>
  );
};

export default liveNavigation;
