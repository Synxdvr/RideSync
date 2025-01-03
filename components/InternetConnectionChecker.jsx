import React, { useEffect, useState } from "react";
import { Alert } from "react-native";
import NetInfo from "@react-native-community/netinfo";

const InternetConnectionChecker = () => {
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const checkInternetConnection = async () => {
      const state = await NetInfo.fetch();
      if (!state.isConnected) {
        setIsConnected(false);
        Alert.alert(
          "No Internet Connection",
          "This app needs to have an internet connection."
        );
      } else {
        setIsConnected(true);
      }
    };

    checkInternetConnection();

    const unsubscribe = NetInfo.addEventListener((state) => {
      if (!state.isConnected) {
        if (isConnected) {
          setIsConnected(false);
          Alert.alert(
            "No Internet Connection",
            "This app needs to have an internet connection."
          );
        }
      } else {
        setIsConnected(true);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [isConnected]);

  return null;
};

export default InternetConnectionChecker;