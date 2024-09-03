import { StyleSheet } from "react-native";

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  searchContainer: {
    flex: 1,
    backgroundColor: "white",
    borderTopWidth: 0,
    borderBottomWidth: 0,
    borderRadius: 50,
    backgroundColor: "transparent",
  },
  inputContainer: {
    backgroundColor: "white",
    borderRadius: 50,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  input: {
    backgroundColor: "white",
    color: "black",
  },
  buttonContainer: {
    flexDirection: "column",
    marginLeft: 10,
  },
});

export default styles;
