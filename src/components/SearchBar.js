import React, { useState } from "react";
import { View } from "react-native";
import { SearchBar } from "react-native-elements";
import styles from "../styles/SearchBarStyle";
import { ChatButton, NotifButton } from "./Buttons";

export default function Searchbar() {
  const [search, setSearch] = useState("");

  const updateSearch = (search) => {
    setSearch(search);
  };

  return (
    <View style={styles.container}>
      <SearchBar
        placeholder="Type Here..."
        onChangeText={updateSearch}
        value={search}
        containerStyle={styles.searchContainer}
        inputContainerStyle={styles.inputContainer}
        inputStyle={styles.input}
        placeholderTextColor="gray"
      />
      <View style={styles.buttonContainer}>
        <NotifButton />
        <ChatButton />
      </View>
    </View>
  );
}
