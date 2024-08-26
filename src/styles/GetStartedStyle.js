import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontFamily: "Satoshi",
    fontSize: 27,
    color: Colors.light.tint,
    fontWeight: "bold",
  },
  slogan: {
    fontFamily: "Satoshi",
    fontSize: 35,
    fontWeight: "bold",
  },
  image: {
    width: 350,
    height: 250,
    resizeMode: "cover",
  },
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
    fontFamily: "Satoshi",
    fontWeight: "bold",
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
    fontFamily: "Satoshi",
    fontWeight: "bold",
  },
});

export default styles;
