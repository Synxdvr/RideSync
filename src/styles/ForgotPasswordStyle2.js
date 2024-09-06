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
    marginBottom: 60,
    textAlign: "left",
    width: "100%",
  },

  codeInputContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "80%",
    marginBottom: 30,
  },

  codeInput: {
    width: 50,
    height: 50,
    borderWidth: 1,
    borderColor: Colors.light.border,
    borderRadius: 5,
    textAlign: "center",
    fontSize: 18,
    color: Colors.light.text,
  },

  timerText: {
    fontFamily: "Satoshi",
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 20,
  },

  resendText: {
    fontFamily: "Satoshi",
    fontSize: 14,
    color: Colors.light.text,
    marginBottom: 30,
  },

  resendLink: {
    color: "red",
    fontFamily: "Satoshi-Bold",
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
