import { Image, Text, View, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import styles from "../styles/GetStartedStyle";
import { SignupButton, LoginButton } from "../components/Buttons";

export default function GetStarted() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>RideSync</Text>
      </View>
      <View style={{ flex: 2 }}>
        <Text style={styles.slogan}>Plan your rides with us</Text>
        <Image
          source={require("../../assets/images/vector1.png")}
          style={styles.image}
        />
      </View>
      <View style={{ flex: 1 }}>
        <SignupButton />
        <LoginButton />
      </View>
    </View>
  );
}
