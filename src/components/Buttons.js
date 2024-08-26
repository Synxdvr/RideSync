import { TouchableOpacity, Text, View } from "react-native";
import styles from "../styles/GetStartedStyle";

export function SignupButton({ onPress }) {
  return (
    <View>
      <TouchableOpacity style={styles.signup} onPress={onPress}>
        <Text style={styles.signupText}>Sign up</Text>
      </TouchableOpacity>
    </View>
  );
}

export function LoginButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.login} onPress={onPress}>
      <Text style={styles.loginText}>Login</Text>
    </TouchableOpacity>
  );
}
