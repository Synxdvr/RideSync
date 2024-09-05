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
    textAlign: "left",
    width: "100%",
  },

  subText: {
    fontFamily: "Satoshi",
    fontSize: 15,
    marginBottom: 20,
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

  submitButton: {
    position: "absolute",
    bottom: 40,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.light.tint,
    justifyContent: "center",
    alignItems: "center",
  },
});
