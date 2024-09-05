import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

export default StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 100,
    backgroundColor: "#fff",
  },

  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
  },
  headerText: {
    fontFamily: "Satoshi-Bold",
    fontSize: 27,
    marginVertical: 50,
    marginBottom: 15,
    textAlign: "left",
    width: "100%",
  },
  subText: {
    fontFamily: "Satoshi",
    fontSize: 15,
    marginBottom: 50,
    color: Colors.light.text,
    textAlign: "left",
    width: "100%",
  },
  input: {
    width: "100%",
    padding: 15,
    borderWidth: 1,
    borderRadius: 5,
    marginVertical: 10,
  },
  button: {
    padding: 15,
    borderRadius: 30,
    width: "100%",
    alignItems: "center",
    marginVertical: 10,
  },
  buttonText: {
    fontFamily: "Satoshi-Bold",
    color: "#fff",
    fontSize: 16,
  },
});
