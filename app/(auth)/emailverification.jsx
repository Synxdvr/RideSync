import { View, Text, TextInput, TouchableOpacity } from "react-native";
import { useState, useRef } from "react";
import AntDesign from "@expo/vector-icons/AntDesign";

const emailverification = () => {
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
    <View className="flex-1 my-16 mx-5">
      <View className="flex-1 justify-center">
        <Text className="text-3xl font-sbold my-3">Email Verification</Text>
        <Text className="text-base font-sbold">
          We sent a code to @gmail.com
        </Text>
        <Text className="text-base underline font-smedium">Wrong Email?</Text>
        <View className="flex-row justify-between mt-14">
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(el) => (inputs.current[index] = el)}
              className="font-sbold text-xl w-12 h-14 text-center border border-primary rounded-lg"
              keyboardType="numeric"
              maxLength={1}
              value={digit}
              onChangeText={(value) => handleChange(value, index)}
            />
          ))}
        </View>
      </View>
      <View className="flex-1 flex-row justify-between items-end">
        <TouchableOpacity
          onPress={handleResendCode}
          className="bg-primary justify-center py-4 px-9 rounded-full"
        >
          <Text className="text-lg font-sbold text-white text-center">
            Resend Code
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={handleNext}
          className="bg-primary justify-center p-4 rounded-full"
        >
          <AntDesign name="arrowright" size={30} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default emailverification;
