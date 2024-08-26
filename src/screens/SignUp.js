import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import styles from "../styles/SignUpStyle";
import { SignupButton } from "../components/Buttons";
import { useNavigation } from "@react-navigation/native";

export default function SignUp() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setconfirmPassword] = useState("");
  const navigation = useNavigation();

  const handleSignUp = () => {
    if (password === confirmPassword) {
      console.log("Sign-Up Successful!");
      console.log({ firstName, lastname, email, password });
    } else {
      console.log("Password do not match");
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View style={styles.container}>
          <View style={{ flex: 1, width: "auto" }}>
            <Text style={styles.text}>RideSync</Text>
          </View>
          <View style={{ flex: 3.5, width: "85%" }}>
            <Text style={styles.create}>Create an account</Text>
            <TextInput
              style={styles.input}
              placeholder="First Name"
              value={firstName}
              onChangeText={setFirstName}
            />
            <TextInput
              style={styles.input}
              placeholder="Last Name"
              value={lastName}
              onChangeText={setLastName}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />
            <TextInput
              style={styles.input}
              placeholder="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
            <TextInput
              style={styles.input}
              placeholder="Confirm Password"
              value={confirmPassword}
              onChangeText={setconfirmPassword}
              secureTextEntry
            />
          </View>
          <View style={{ flex: 1, width: "auto" }}>
            <SignupButton
              onPress={() => navigation.navigate("EmailVerification")}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
