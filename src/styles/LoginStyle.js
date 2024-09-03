import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 100,
    justifyContent: "center",
    alignItems: "center",
  },
  text: {
    fontFamily: "Satoshi-Bold",
    color: Colors.light.tint,
    fontSize: 30,
  },
  loginText: {
    fontFamily: "Satoshi-Bold",
    color: Colors.light.tint,
    fontSize: 25,
    marginBottom: 10,
  },
  input: {
    width: "100%",
    height: 60,
    borderColor: Colors.light.input,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 15,
    marginVertical: 10,
    fontSize: 16,
    fontFamily: "Satoshi-Bold",
  },
  forgotPass: {
    fontFamily: "Satoshi",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
  },
  line: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.light.border,
  },
  orText: {
    marginHorizontal: 10,
    fontSize: 16,
    color: Colors.light.border,
  },
  socialContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row",
  },
  image: {
    width: 40,
    height: 40,
    marginHorizontal: 15,
    marginVertical: 15,
  },
  signupContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
  },
  noacc: {
    fontSize: 16,
    color: "#5A5A5A",
    fontFamily: "Poppins-Bold",
  },
  signup: {
    fontSize: 16,
    color: Colors.light.tint,
    fontFamily: "Poppins-Bold",
    marginLeft: 5,
  },
});

export default styles;
