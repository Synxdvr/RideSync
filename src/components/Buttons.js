import { TouchableOpacity, Text, View } from "react-native";
import styles from "../styles/ButtonsStyle";
import Ionicons from "@expo/vector-icons/Ionicons";
import Entypo from "@expo/vector-icons/Entypo";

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

export function LoginBlueButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.loginBlue} onPress={onPress}>
      <Text style={styles.loginBlueText}>Login</Text>
    </TouchableOpacity>
  );
}

export function NotifButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.notifButton}>
      <Ionicons name="notifications-outline" size={30} color="white" />
    </TouchableOpacity>
  );
}

export function ChatButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.chatButton}>
      <Entypo name="chat" size={30} color="white" />
    </TouchableOpacity>
  );
}
