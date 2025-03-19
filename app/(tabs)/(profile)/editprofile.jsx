import React, { useState, useEffect, useContext, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
  Alert,
  BackHandler,
} from "react-native";
import auth from "@react-native-firebase/auth";
import firestore from "@react-native-firebase/firestore";
import * as ImagePicker from "expo-image-picker";
import { DarkModeContext } from "../../../context/Darkmode";
import Feather from "@expo/vector-icons/Feather";
import storage from "@react-native-firebase/storage";
import { useNavigation, useFocusEffect } from "@react-navigation/native";

const EditProfile = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [editName, setEditName] = useState(false);
  const [editPassword, setEditPassword] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [profileImage, setProfileImage] = useState(null);
  const [newProfileImage, setNewProfileImage] = useState(null);
  const [error, setError] = useState("");
  const [isSaveDisabled, setIsSaveDisabled] = useState(true);
  const [validationErrors, setValidationErrors] = useState({});
  const [showValidationErrors, setShowValidationErrors] = useState(false);
  const currentUser = auth().currentUser;
  const [selectedOption, setSelectedOption] = useState("");
  const [initialData, setInitialData] = useState({});
  const navigation = useNavigation();
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmNewPassword, setShowConfirmNewPassword] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      if (currentUser) {
        const userDoc = await firestore()
          .collection("users")
          .doc(currentUser.uid)
          .get();
        if (userDoc.exists) {
          const userData = userDoc.data();
          setFirstName(userData.firstName);
          setLastName(userData.lastName);
          setSelectedOption(userData.vehicleType || ""); // Set the preferred vehicle type
          setProfileImage(
            userData.profileImage ||
              "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg"
          );
          setInitialData({
            firstName: userData.firstName,
            lastName: userData.lastName,
            vehicleType: userData.vehicleType || "",
            profileImage:
              userData.profileImage ||
              "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg",
          });
          setIsSaveDisabled(true);
        }
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    validateFields();
  }, [
    firstName,
    lastName,
    password,
    newPassword,
    confirmNewPassword,
    newProfileImage,
    selectedOption,
  ]);

  useEffect(() => {
    const isReverted =
      firstName === initialData.firstName &&
      lastName === initialData.lastName &&
      selectedOption === initialData.vehicleType &&
      newProfileImage === null;

    setIsSaveDisabled(isReverted || Object.keys(validationErrors).length > 0);
  }, [
    firstName,
    lastName,
    selectedOption,
    newProfileImage,
    initialData,
    validationErrors,
  ]);

  const validateFields = () => {
    let errors = {};

    if (!firstName.trim()) {
      errors.firstName = "First Name is required.";
    } else if (/[^a-zA-Z' -]/.test(firstName)) {
      errors.firstName =
        "First name can only contain letters, ', -, and space.";
    }

    if (!lastName.trim()) {
      errors.lastName = "Last Name is required.";
    } else if (/[^a-zA-Z' -]/.test(lastName)) {
      errors.lastName = "Last name can only contain letters, ', -, and space.";
    }

    if (!selectedOption) {
      errors.selectedOption = "Preferred Vehicle is required.";
    }

    if (editPassword) {
      if (!password) {
        errors.password = "Current Password is required.";
      }

      if (
        newPassword &&
        !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/.test(
          newPassword
        )
      ) {
        errors.newPassword =
          "Password must be at least 8 characters long, with one uppercase, one lowercase, one digit, and one special character.";
      }

      if (newPassword !== confirmNewPassword) {
        errors.confirmNewPassword =
          "New Password and Confirm Password must match.";
      }
    }

    setValidationErrors(errors);
    const hasErrors = Object.keys(errors).length > 0;
    setIsSaveDisabled(hasErrors);
  };

  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 1,
    });

    if (!result.canceled) {
      setNewProfileImage(result.assets[0].uri);
    }
  };

  const uploadImage = async (uri) => {
    const fileName = uri.substring(uri.lastIndexOf("/") + 1);
    const reference = storage().ref(fileName);

    await reference.putFile(uri);
    const url = await reference.getDownloadURL();
    return url;
  };

  const reauthenticateUser = async () => {
    const credentials = auth.EmailAuthProvider.credential(
      currentUser.email,
      password
    );
    try {
      await currentUser.reauthenticateWithCredential(credentials);
      console.log("Reauthenticated successfully.");
    } catch (error) {
      console.error("Error reauthenticating:", error);
      setError("Reauthentication failed. Please try again.");
      throw error;
    }
  };

  const handleProfileUpdate = async () => {
    setError("");

    if (newPassword && newPassword !== confirmNewPassword) {
      setError("New passwords do not match.");
      return;
    }

    try {
      const updates = {};

      if (firstName) updates.firstName = firstName;
      if (lastName) updates.lastName = lastName;
      if (selectedOption) updates.vehicleType = selectedOption;

      if (newProfileImage && newProfileImage !== initialData.profileImage) {
        const imageUrl = await uploadImage(newProfileImage);
        updates.profileImage = imageUrl;
      }

      if (Object.keys(updates).length > 0) {
        await firestore()
          .collection("users")
          .doc(currentUser.uid)
          .update(updates);
      }

      if (password && newPassword) {
        await reauthenticateUser();
        await currentUser.updatePassword(newPassword);
        console.log("Password updated successfully.");
      }

      // Fetch updated user data
      const userDoc = await firestore()
        .collection("users")
        .doc(currentUser.uid)
        .get();
      if (userDoc.exists) {
        const userData = userDoc.data();
        setInitialData({
          firstName: userData.firstName,
          lastName: userData.lastName,
          vehicleType: userData.vehicleType || "",
          profileImage:
            userData.profileImage ||
            "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg",
        });
        setFirstName(userData.firstName);
        setLastName(userData.lastName);
        setSelectedOption(userData.vehicleType || "");
        setProfileImage(
          userData.profileImage ||
            "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg"
        );
        setNewProfileImage(null); // Reset the new profile image state
      }

      // Reset form fields to initial values
      setPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsSaveDisabled(true);

      Alert.alert("Success", "Profile updated successfully.", [
        { text: "OK", onPress: () => navigation.navigate("profile") },
      ]);
    } catch (error) {
      console.error("Error updating profile:", error);
      if (error.code === "auth/requires-recent-login") {
        setError(
          "This operation requires recent authentication. Please log in again."
        );
      } else {
        setError("An error occurred while updating the profile.");
      }
    }
  };

  useFocusEffect(
    useCallback(() => {
      const onBackPress = () => {
        if (!isSaveDisabled) {
          Alert.alert(
            "Unsaved Changes",
            "You have unsaved changes. Are you sure you want to discard them?",
            [
              { text: "Cancel", style: "cancel", onPress: () => {} },
              {
                text: "Discard",
                style: "destructive",
                onPress: () => navigation.goBack(),
              },
            ]
          );
          return true;
        }
        return false;
      };

      const backHandler = BackHandler.addEventListener(
        "hardwareBackPress",
        onBackPress
      );

      return () => backHandler.remove();
    }, [isSaveDisabled])
  );

  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", (e) => {
      if (isSaveDisabled) {
        return;
      }

      e.preventDefault();

      Alert.alert(
        "Unsaved Changes",
        "You have unsaved changes. Are you sure you want to discard them?",
        [
          { text: "Cancel", style: "cancel", onPress: () => {} },
          {
            text: "Discard",
            style: "destructive",
            onPress: () => navigation.dispatch(e.data.action),
          },
        ]
      );
    });

    return unsubscribe;
  }, [navigation, isSaveDisabled]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScrollView className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <View className="px-6 py-8">
          <View className="items-center mb-6">
            <TouchableOpacity
              className="bg-[#E6F0FA] rounded-full p-4"
              onPress={pickImage}
            >
              {newProfileImage ? (
                <Image
                  source={{ uri: newProfileImage }}
                  className="w-12 h-12 rounded-full"
                />
              ) : profileImage ? (
                <Image
                  source={{ uri: profileImage }}
                  className="w-12 h-12 rounded-full"
                />
              ) : (
                <Image
                  source={{
                    uri: "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg",
                  }}
                  className="w-12 h-12"
                />
              )}
            </TouchableOpacity>
          </View>

          {/* Full Name */}
          <View className="flex-row items-center justify-between mb-4">
            <Text
              className={`text-xl font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Full Name
            </Text>
            <TouchableOpacity onPress={() => setEditName(!editName)}>
              <Feather
                name="edit"
                size={24}
                color={`${darkMode ? "white" : "black"}`}
              />
            </TouchableOpacity>
          </View>

          {editName && (
            <View className="flex-row justify-between mb-4">
              <View className="flex-1 mr-2">
                <TextInput
                  value={firstName}
                  onChangeText={(text) => {
                    setFirstName(text);
                    setShowValidationErrors(true); // Show validation errors when user starts typing
                  }}
                  placeholder="First Name"
                  maxLength={15}
                  className={`p-2 border border-gray-300 rounded font-sregular ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                />
              </View>
              <View className="flex-1">
                <TextInput
                  value={lastName}
                  onChangeText={(text) => {
                    setLastName(text);
                    setShowValidationErrors(true); // Show validation errors when user starts typing
                  }}
                  placeholder="Last Name"
                  maxLength={15}
                  className={`p-2 border border-gray-300 rounded font-sregular ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                />
              </View>
            </View>
          )}
          {showValidationErrors &&
            validationErrors.firstName &&
            validationErrors.lastName && (
              <Text className="text-red-500 text-xs mb-4">
                First name and Last name can only contain letters, ', -, and
                space.
              </Text>
            )}
          {showValidationErrors &&
            validationErrors.firstName &&
            !validationErrors.lastName && (
              <Text className="text-red-500 text-xs mb-4">
                First name can only contain letters, ', -, and space.
              </Text>
            )}
          {showValidationErrors &&
            !validationErrors.firstName &&
            validationErrors.lastName && (
              <Text className="text-red-500 text-xs mb-4">
                Last name can only contain letters, ', -, and space.
              </Text>
            )}

          {/* Password */}
          <View className="flex-row items-center justify-between mb-4">
            <Text
              className={`text-xl font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Password
            </Text>
            <TouchableOpacity onPress={() => setEditPassword(!editPassword)}>
              <Feather
                name="edit"
                size={24}
                color={`${darkMode ? "white" : "black"}`}
              />
            </TouchableOpacity>
          </View>

          {editPassword && (
            <>
              <View className="flex-row items-center mb-4">
                <TextInput
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Current Password"
                  placeholderTextColor={darkMode ? "white" : "black"}
                  secureTextEntry={!showPassword}
                  className={`p-2 border border-gray-300 rounded font-sregular ${
                    darkMode ? "text-white" : "text-black"
                  } flex-1`}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  className="absolute right-2"
                >
                  <Feather
                    name={showPassword ? "eye-off" : "eye"}
                    size={24}
                    color={`${darkMode ? "white" : "black"}`}
                  />
                </TouchableOpacity>
              </View>
              {validationErrors.password && (
                <Text className="text-red-500 text-xs mb-4">
                  {validationErrors.password}
                </Text>
              )}
              <View className="flex-row items-center mb-4">
                <TextInput
                  value={newPassword}
                  onChangeText={setNewPassword}
                  placeholder="New Password"
                  placeholderTextColor={darkMode ? "white" : "black"}
                  secureTextEntry={!showNewPassword}
                  className="p-2 border border-gray-300 rounded font-sregular flex-1"
                />
                <TouchableOpacity
                  onPress={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-2"
                >
                  <Feather
                    name={showNewPassword ? "eye-off" : "eye"}
                    size={24}
                    color={`${darkMode ? "white" : "black"}`}
                  />
                </TouchableOpacity>
              </View>
              {validationErrors.newPassword && (
                <Text className="text-red-500 text-xs mb-4">
                  {validationErrors.newPassword}
                </Text>
              )}
              <View className="flex-row items-center mb-4">
                <TextInput
                  value={confirmNewPassword}
                  onChangeText={setConfirmNewPassword}
                  placeholder="Confirm New Password"
                  placeholderTextColor={darkMode ? "white" : "black"}
                  secureTextEntry={!showConfirmNewPassword}
                  className="p-2 border border-gray-300 rounded font-sregular flex-1"
                />
                <TouchableOpacity
                  onPress={() =>
                    setShowConfirmNewPassword(!showConfirmNewPassword)
                  }
                  className="absolute right-2"
                >
                  <Feather
                    name={showConfirmNewPassword ? "eye-off" : "eye"}
                    size={24}
                    color={`${darkMode ? "white" : "black"}`}
                  />
                </TouchableOpacity>
              </View>
              {validationErrors.confirmNewPassword && (
                <Text className="text-red-500 text-xs mb-4">
                  {validationErrors.confirmNewPassword}
                </Text>
              )}
            </>
          )}

          {/* Preferred Vehicle */}
          <View className="mb-4">
            <Text
              className={`text-xl font-sbold ${
                darkMode ? "text-white" : "text-black"
              }`}
            >
              Preferred Vehicle
            </Text>

            {["Car", "Motorcycle", "Bicycle"].map((option) => (
              <TouchableOpacity
                key={option}
                onPress={() => setSelectedOption(option)}
                className="flex-row items-center mt-2"
              >
                <View
                  className={`w-5 h-5 rounded-full border-2 ${
                    selectedOption === option
                      ? "bg-primary border-primary"
                      : "border-gray-400"
                  }`}
                />
                <Text
                  className={`ml-2 font-sregular ${
                    darkMode ? "text-white" : "text-black"
                  }`}
                >
                  {option}
                </Text>
              </TouchableOpacity>
            ))}
            {showValidationErrors && validationErrors.selectedOption && (
              <Text className="text-red-500 text-xs mb-4">
                {validationErrors.selectedOption}
              </Text>
            )}
          </View>

          {/* Error message */}
          {error ? (
            <Text className="mb-4 text-red-500 font-sregular">{error}</Text>
          ) : null}

          {/* Submit Button */}
          <TouchableOpacity
            onPress={handleProfileUpdate}
            className={`py-3 rounded ${
              isSaveDisabled ? "bg-gray-400" : "bg-primary"
            }`}
            disabled={isSaveDisabled}
          >
            <Text className="text-center text-white font-sbold">
              Save Changes
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default EditProfile;
