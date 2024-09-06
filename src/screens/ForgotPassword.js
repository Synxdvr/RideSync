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
import styles from "../styles/ForgotPasswordStyle";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const navigation = useNavigation();

  const handleForgotPassword = () => {
    //console.log("Password reset link sent to:", email);
    navigation.navigate("ForgotPassword2");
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
            Forgot Password
          </Text>
          <Text style={[styles.subText, { color: Colors.light.text }]}>
            Don’t worry! It happens. Please enter the valid email address.
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                borderColor: Colors.light.border,
                color: Colors.light.text,
              },
            ]}
            placeholder="Email"
            placeholderTextColor={Colors.light.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={[styles.button, { backgroundColor: Colors.light.tint }]}
            onPress={handleForgotPassword}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
