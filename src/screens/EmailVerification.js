import React, { useState, useRef } from "react";
import { View, Text, TextInput, TouchableOpacity } from "react-native";
import styles from "../styles/EmailVerificationStyle";
import AntDesign from "@expo/vector-icons/AntDesign";

export default function EmailVerification() {
  const [code, setCode] = useState(["", "", "", "", "", ""]);
  const inputs = useRef([]);

  const handleChange = (value, index) => {
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    if (value && index < 5) {
      inputs.current[index + 1].focus();
    }
  };

  const handleResendCode = () => {
    // Logic to resend the verification code
    console.log("Resend code clicked");
  };

  const handleNext = () => {
    // Logic to verify the code and proceed to the next step
    console.log("Next button clicked");
  };

  return (
    <View style={styles.container}>
      <View style={styles.emailContainer}>
        <Text style={styles.emailTitle}>Email Verification</Text>
        <Text style={styles.emailText}>We sent a code to @gmail.com</Text>
        <Text style={[styles.emailText, styles.underlineText]}>
          Wrong Email?
        </Text>
        <View style={styles.codeContainer}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => (inputs.current[index] = el)}
              style={styles.codeInput}
              keyboardType="numeric"
              maxLength={1}
              value={digit}
              onChangeText={(value) => handleChange(value, index)}
            />
          ))}
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          onPress={handleResendCode}
          style={styles.resendButton}
        >
          <Text style={styles.resendText}>Resend Code</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleNext} style={styles.nextButton}>
          <AntDesign name="arrowright" style={styles.nextIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
