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
import styles from "../styles/ForgotPasswordStyle2";

export default function ForgotPassword2() {
  const [code, setCode] = useState(["", "", "", "", ""]);
  const [timer, setTimer] = useState("1:00"); // Timer
  const navigation = useNavigation();

  const handleCodeChange = (text, index) => {
    const newCode = [...code];
    newCode[index] = text;
    setCode(newCode);
  };

  const handleSubmit = () => {
    console.log("Verification Code entered:", code.join(""));
    navigation.navigate("ForgotPassword3");
  };

  const handleResendCode = () => {
    console.log("Resend code clicked");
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
            Enter Verification Code
          </Text>

          <View style={styles.codeInputContainer}>
            {code.map((digit, index) => (
              <TextInput
                key={index}
                style={styles.codeInput}
                keyboardType="numeric"
                maxLength={1}
                value={digit}
                onChangeText={(text) => handleCodeChange(text, index)}
              />
            ))}
          </View>

          <Text style={styles.timerText}>{timer}</Text>

          <Text style={styles.resendText}>
            If you didn’t receive the code,{" "}
            <Text style={styles.resendLink} onPress={handleResendCode}>
              Resend
            </Text>
          </Text>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: Colors.light.tint }]}
            onPress={handleSubmit}
          >
            <Text style={styles.buttonText}>Submit</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
