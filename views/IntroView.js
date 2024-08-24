import { View, ImageBackground, Text, TouchableOpacity } from "react-native";
import styles from "../styles/IntroStyle";

export default function Intro() {
  return (
    <ImageBackground
      style={styles.imageBackground}
      source={require("../assets/images/image1.jpg")}
    >
      <View style={styles.container}>
        <Text style={styles.title}>RideSync</Text>
      </View>
      <View style={styles.container}></View>
      <View style={styles.container}>
        <TouchableOpacity style={styles.getstarted}>
          <Text style={styles.startText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}
