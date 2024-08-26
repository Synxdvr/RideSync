import { TouchableOpacity, Text, View } from "react-native";
import styles from "../styles/GetStartedStyle";
import { useNavigation } from "@react-navigation/native";

export function SignupButton() {
  const navigation = useNavigation();

  return (
    <View>
      <TouchableOpacity
        style={styles.signup}
        onPress={() => navigation.navigate("SignUp")}
      >
        <Text style={styles.signupText}>Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}

export function LoginButton() {
  const navigation = useNavigation();

  return (
    <TouchableOpacity
      style={styles.login}
      onPress={() => navigation.navigate("Login")}
    >
      <Text style={styles.loginText}>Login</Text>
    </TouchableOpacity>
  );
}
