import React from "react";
import { View, Text, StyleSheet } from "react-native";
import styles from "../styles/EmailVerificationStyle";

export default function EmailVerification() {
  return (
    <View style={styles.container}>
      <View style={{ flex: 1, width: "100%", backgroundColor: "red" }} />
      <View style={{ flex: 1, width: "100%", backgroundColor: "green" }} />
      <View style={{ flex: 1, width: "100%", backgroundColor: "blue" }} />
    </View>
  );
}
