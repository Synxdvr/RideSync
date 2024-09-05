import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from "react-native-vector-icons/Ionicons";
import Colors from "../constants/Colors";
import styles from "../styles/ForgotPasswordStyle3";

export default function ForgotPassword3() {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const navigation = useNavigation();

  const handleChangePassword = () => {
    if (newPassword === confirmPassword) {
      console.log("Password updated successfully");
      // Redirect to a success screen or any other screen
      navigation.navigate("Login");
    } else {
      console.log("Passwords do not match");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>
          {/* Back button */}
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Icon name="arrow-back" size={30} color={Colors.light.text} />
          </TouchableOpacity>

          <Text style={[styles.headerText, { color: Colors.light.text }]}>
            Change Password
          </Text>

          <Text style={styles.subText}>Enter New Password</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: Colors.light.border,
                color: Colors.light.text,
              },
            ]}
            placeholder="At least 8 characters"
            placeholderTextColor={Colors.light.input}
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <Text style={styles.subText}>Confirm Password</Text>
          <TextInput
            style={[
              styles.input,
              {
                borderColor: Colors.light.border,
                color: Colors.light.text,
              },
            ]}
            placeholder="Confirm Password"
            placeholderTextColor={Colors.light.input}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          {/* Submit button */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleChangePassword}
          >
            <Icon name="arrow-forward" size={25} color="#fff" />
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
