import { StyleSheet } from "react-native";
import Colors from "../constants/Colors";

const styles = StyleSheet.create({
  imageBackground: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontFamily: "Satoshi-Bold",
    fontSize: 70,
    color: Colors.light.tint,
  },
  getstarted: {
    backgroundColor: Colors.light.tint,
    paddingVertical: 15,
    paddingHorizontal: 150,
    borderRadius: 10,
    alignItems: "center",
  },
  startText: {
    fontFamily: "Satoshi-Medium",
    color: Colors.dark.text,
    fontSize: 16,
  },
});

export default styles;
