import React, { useState } from "react";
import { View, TextInput, Text } from "react-native";

const PhilippinesPhoneInput = ({ onPhoneChange }) => {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState("");

  const validatePhoneNumber = (number) => {
    const regex = /^[89]\d{9}$/; // Validate numbers starting with 8 or 9, followed by 9 digits
    return regex.test(number);
  };

  const handlePhoneNumberChange = (input) => {
    let sanitizedInput = input.replace(/[^0-9]/g, ""); // Remove non-numeric characters

    // Remove leading zero if present
    if (sanitizedInput.startsWith("0")) {
      sanitizedInput = sanitizedInput.slice(1);
    }

    setPhoneNumber(sanitizedInput);

    if (validatePhoneNumber(sanitizedInput)) {
      setError("");
      onPhoneChange(`+63${sanitizedInput}`); // Pass formatted phone number
    } else {
      setError("Invalid phone number. Use 10 digits starting with 8 or 9.");
      onPhoneChange(""); // Pass empty string for invalid numbers
    }
  };

  return (
    <View>
      <View className="w-full h-[50px] border border-secondary rounded-lg px-4 py-2 my-2 text-base font-smedium flex-row items-center">
        <Text style={{ marginRight: 5, fontSize: 16 }}>+63</Text>
        <TextInput
          className="flex-1 h-full"
          placeholder="Enter 10-digit number"
          keyboardType="numeric"
          value={phoneNumber}
          onChangeText={handlePhoneNumberChange}
          maxLength={10}
        />
      </View>
      {error ? (
        <Text style={{ color: "red", marginTop: 5 }}>{error}</Text>
      ) : null}
    </View>
  );
};

export default PhilippinesPhoneInput;
