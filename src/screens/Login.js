import React, { useState } from "react";
import {
  View,
  Text,
  KeyboardAvoidingView,
  TextInput,
  ScrollView,
  Platform,
  Image,
  TouchableOpacity,
} from "react-native";
import styles from "../styles/LoginStyle";
import { LoginBlueButton } from "../components/Buttons";
import { useNavigation } from "@react-navigation/native";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigation = useNavigation();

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
            <Text style={styles.loginText}>Login</Text>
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
            <TouchableOpacity
              onPress={() => navigation.navigate("ForgotPassword")}
            >
              <Text style={styles.forgotPass}>Forgot your password?</Text>
            </TouchableOpacity>
            <View style={styles.dividerContainer}>
              <View style={styles.line} />
              <Text style={styles.orText}>or</Text>
              <View style={styles.line} />
            </View>
            <View style={styles.socialContainer}>
              <Image
                source={require("../../assets/images/google.png")}
                style={styles.image}
              />
              <Image
                source={require("../../assets/images/facebook.png")}
                style={styles.image}
              />
            </View>
            <View style={styles.signupContainer}>
              <Text style={styles.noacc}>Don't have an account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate("SignUp")}>
                <Text style={styles.signup}>Sign Up</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{ flex: 1, width: "auto" }}>
            <LoginBlueButton onPress={() => navigation.navigate("MyTabs")} />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
