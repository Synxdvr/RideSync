import React, { useContext } from "react";
import { StyleSheet } from "react-native";
import MapView, { PROVIDER_GOOGLE, Marker, Circle } from "react-native-maps";
import darkModeMapStyle from "../constants/darkModeMap";
import { DarkModeContext } from "../context/Darkmode";

const MapComponent = ({
  location,
  region,
  setRegion,
  marker,
  setMarker,
  isKeyboardVisible,
  middleRadius,
  innerRadius,
  mapRef,
  placeSelected,
  setPlaceSelected,
}) => {
  const { darkMode } = useContext(DarkModeContext);
  const handleMapPress = () => {
    if (placeSelected) {
      setMarker(null);
      setPlaceSelected(false);
    }
  };

  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_GOOGLE}
      region={region}
      onRegionChangeComplete={(newRegion) => {
        if (!isKeyboardVisible) {
          setRegion(newRegion);
        }
      }}
      onPress={handleMapPress}
      style={{ ...StyleSheet.absoluteFillObject }}
      showsUserLocation={true}
      followsUserLocation={true}
      showsBuildings={true}
      showsMyLocationButton={false}
      customMapStyle={darkMode ? darkModeMapStyle : []}
    >
      {/* <Circle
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
      /> */}
      {marker && <Marker coordinate={marker} />}
    </MapView>
  );
};

export default MapComponent;
