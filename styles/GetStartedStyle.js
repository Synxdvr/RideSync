import { StyleSheet } from "react-native";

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
    color: "#0883AA",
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
    backgroundColor: "#0883AA",
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 25,
    alignItems: "center",
    marginBottom: 10,
  },
  signupText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Satoshi",
    fontWeight: "bold",
  },
  login: {
    backgroundColor: "#FFF",
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 25,
    alignItems: "center",
    borderColor: "#0883AA",
    borderWidth: 2,
  },
  loginText: {
    color: "#000",
    fontSize: 16,
    fontFamily: "Satoshi",
    fontWeight: "bold",
  },
});

export default styles;
