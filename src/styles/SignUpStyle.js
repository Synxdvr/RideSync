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
    justifyContent: "center",
    alignItems: "center",
    fontFamily: "Satoshi-Bold",
    color: Colors.light.tint,
    fontSize: 30,
  },
  create: {
    fontFamily: "Satoshi-Bold",
    color: Colors.light.tint,
    fontSize: 25,
    marginBottom: 10,
  },
  input: {
    width: "100%",
    height: 50,
    borderColor: Colors.light.border,
    borderWidth: 2,
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginVertical: 10,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
});

export default styles;
