import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginHorizontal: 20,
    marginVertical: 60,
  },
  emailContainer: {
    flex: 1,
    justifyContent: "center",
  },
  emailTitle: {
    fontFamily: "Satoshi-Bold",
    fontSize: 30,
    marginVertical: 10,
  },
  buttonContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  emailText: {
    fontFamily: "Satoshi-Bold",
    fontSize: 14,
  },
  underlineText: {
    textDecorationLine: "underline",
  },
  codeContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  codeInput: {
    fontFamily: "Satoshi-Bold",
    fontSize: 20,
    width: 50,
    height: 60,
    textAlign: "center",
    borderWidth: 1,
    borderRadius: 10,
    borderColor: Colors.light.tint,
  },
  resendButton: {
    backgroundColor: "#4390A870",
    justifyContent: "center",
    width: 200,
    height: 60,
    borderRadius: 30,
  },
  nextButton: {
    backgroundColor: Colors.light.tint,
    justifyContent: "center",
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  resendText: {
    fontFamily: "Satoshi-Bold",
    fontSize: 16,
    color: Colors.light.tint,
    textAlign: "center",
  },
  nextIcon: {
    fontFamily: "Satoshi-Bold",
    fontSize: 30,
    color: Colors.dark.text,
    textAlign: "center",
  },
});

export default styles;
