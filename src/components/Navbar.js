import { View, Text, TouchableOpacity } from "react-native";
import styles from "../styles/NavbarStyle";
import Feather from "@expo/vector-icons/Feather";
import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";

export default function Navbar() {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button}>
        <Feather name="home" size={40} color="black" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.button}>
        <AntDesign name="book" size={40} color="black" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.button}>
        <Entypo name="location" size={40} color="black" />
      </TouchableOpacity>
      <TouchableOpacity style={styles.button}>
        <MaterialCommunityIcons
          name="account-group-outline"
          size={40}
          color="black"
        />
      </TouchableOpacity>
      <TouchableOpacity style={styles.button}>
        <FontAwesome5 name="user-circle" size={40} color="black" />
      </TouchableOpacity>
    </View>
  );
}
