import React from "react";
import { StyleSheet } from "react-native";
import MapView, { PROVIDER_GOOGLE, Circle } from "react-native-maps";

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
}) => {
  const handleMapPress = (event) => {
    const { coordinate } = event.nativeEvent;

    if (marker) {
      setMarker(null);
    }

    setMarker(coordinate);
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
  );
};

export default MapComponent;
