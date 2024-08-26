import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

const styles = StyleSheet.create({
  signup: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 10,
  },
  signupText: {
    color: Colors.dark.text,
    fontSize: 16,
    fontFamily: "Satoshi-Bold",
  },
  login: {
    backgroundColor: Colors.dark.text,
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 25,
    alignItems: "center",
    borderColor: Colors.light.tint,
    borderWidth: 2,
  },
  loginText: {
    color: Colors.light.text,
    fontSize: 16,
    fontFamily: "Satoshi-Bold",
  },
  loginBlue: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 25,
    alignItems: "center",
    borderColor: Colors.light.tint,
    borderWidth: 2,
  },
  loginBlueText: {
    color: Colors.dark.text,
    fontSize: 16,
    fontFamily: "Satoshi-Bold",
  },
});

export default styles;
