import { Image, Text, View, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import styles from "../styles/GetStartedStyle";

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
          source={require("../assets/images/vector1.png")}
          style={styles.image}
        />
      </View>
      <View style={{ flex: 1 }}>
        <TouchableOpacity
          style={styles.signup}
          onPress={() => navigation.navigate("SignUp")}
        >
          <Text style={styles.signupText}>Sign up</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.login}
          onPress={() => navigation.navigate("Login")}
        >
          <Text style={styles.loginText}>Login</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
