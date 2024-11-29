import React, { useState, useEffect, useContext } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Modal,
  TextInput,
  Pressable,
  ImageBackground,
  RefreshControl,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import images from "../../constants/images";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import Icon from "react-native-vector-icons/FontAwesome";
import { DarkModeContext } from "../../context/Darkmode";
import animations from "../../constants/animations";
import LottieView from "lottie-react-native";
import NetInfo from "@react-native-community/netinfo";

const { width, height } = Dimensions.get("window");

const Home = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false); // Dropdown visibility state
  const [sortOption, setSortOption] = useState("Newest"); // State for dropdown menu
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState({
    firstName: "",
    lastName: "",
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isConnected, setIsConnected] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const fetchPosts = async (sort = "Newest") => {
    try {
      const snapshot = await firestore()
        .collection("posts")
        .orderBy(
          sort === "Most Liked" ? "likes" : "createdAt",
          sort === "Most Liked" ? "desc" : "desc"
        )
        .get();
      const postsData = await Promise.all(
        snapshot.docs.map(async (doc) => {
          const postData = doc.data();
          const userDoc = await firestore()
            .collection("users")
            .doc(postData.userId)
            .get();
          if (userDoc.exists) {
            const userData = userDoc.data();
            postData.firstName = userData.firstName;
            postData.lastName = userData.lastName;
            postData.profileImage = userData.profileImage;
          }
          postData.id = doc.id;
          postData.createdAtFormatted = postData.createdAt
            ? formatTimestamp(postData.createdAt.toDate())
            : "Unknown";
          return postData;
        })
      );
      setPosts(postsData);
    } catch (error) {
      console.error("Error fetching posts: ", error);
    }
  };

  // Helper function to format timestamp
  const formatTimestamp = (date) => {
    const options = { hour: "numeric", minute: "numeric", hour12: true };
    const time = date.toLocaleTimeString(undefined, options);
    const day = date.toLocaleDateString();
    return `${day}, ${time}`;
  };

  const fetchUserData = async () => {
    const userId = auth().currentUser.uid;
    try {
      const userDoc = await firestore().collection("users").doc(userId).get();
      const userData = userDoc.data();
      setCurrentUser({
        firstName: userData.firstName,
        lastName: userData.lastName,
        profileImage: userData.profileImage,
      });
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts(sortOption);
    if (auth().currentUser) {
      fetchUserData();
    }
  }, [sortOption]);

  const createPost = async (firstName, lastName, content, location) => {
    try {
      const userId = auth().currentUser.uid;
      await firestore()
        .collection("posts")
        .add({
          userId,
          content,
          location: location || "",
          likes: 0,
          likedBy: [],
          createdAt: firestore.FieldValue.serverTimestamp(),
        });
      console.log("Post added!");
      fetchPosts();
    } catch (error) {
      console.error("Error adding post: ", error);
    }
  };

  // Like function
  const toggleLike = async (postId) => {
    const userId = auth().currentUser.uid;
    const postRef = firestore().collection("posts").doc(postId);
    const postDoc = await postRef.get();

    if (!postDoc.exists) return;

    const postData = postDoc.data();
    const isLiked = postData.likedBy && postData.likedBy.includes(userId);

    await postRef.update({
      likes: firestore.FieldValue.increment(isLiked ? -1 : 1),
      likedBy: isLiked
        ? firestore.FieldValue.arrayRemove(userId)
        : firestore.FieldValue.arrayUnion(userId),
    });

    if (!isLiked && userId !== postData.userId) {
      const notificationRef = firestore().collection("notifications").doc();
      await notificationRef.set({
        postId,
        userId: postData.userId,
        likedBy: userId,
        createdAt: firestore.FieldValue.serverTimestamp(),
        type: "like",
      });
    }

    fetchPosts();
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts(sortOption);
    setRefreshing(false);
  };

  if (loading) {
    return (
      <LottieView
        source={animations.HomeLoading}
        autoPlay
        loop
        className={`self-center w-full h-full ${
          darkMode ? "bg-darkmode" : "bg-white"
        }`}
      />
    );
  }

  if (!isConnected) {
    return (
      <View
        className={`flex-1 items-center justify-center ${darkMode ? "bg-darkmode" : "bg-white"}`}
      >
        <ImageBackground
          source={images.NoWifi}
          className={`w-full h-96 ${darkMode ? "bg-darkmode" : "bg-white"}`}
        />
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />
      <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        <ImageBackground
          source={darkMode ? images.rs_dmbg : images.rs_bg}
          style={{ flex: 1 }}
          className="bg-center bg-cover"
        >
          <SafeAreaView className="flex-1">
            {/* Custom Dropdown Menu */}
            <View
              style={{
                position: "flex",
                top: 55,
                left: 20, // Change from right to left
                zIndex: 100,
              }}
            >
              {dropdownVisible && (
                <View
                  style={{
                    position: "absolute",
                    top: 35,
                    left: 0, // Align dropdown options with the left side
                    backgroundColor: darkMode
                      ? "#444"
                      : "rgba(255, 255, 255, 0.8)",
                    borderRadius: 5,
                    borderWidth: 1,
                    borderColor: darkMode ? "#555" : "#ddd",
                    paddingVertical: 5,
                    zIndex: 101,
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      setSortOption("Newest");
                      setDropdownVisible(false);
                    }}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 15,
                    }}
                  >
                    <Text
                      className="text-sm font-sbold"
                      style={{
                        color: darkMode ? "#fff" : "#000",
                      }}
                    >
                      Newest
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setSortOption("Most Liked");
                      setDropdownVisible(false);
                    }}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 15,
                    }}
                  >
                    <Text
                      className="text-sm font-sbold"
                      style={{
                        color: darkMode ? "#fff" : "#000",
                      }}
                    >
                      Most Liked
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Posts */}
            <ScrollView
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
            >
              <View className="flex flex-col items-center px-4 pb-20">
                <Text
                  className={`mb-6 text-2xl text-center font-sbold ${
                    darkMode ? "text-darkmode-lightblue" : "text-black"
                  }`}
                >
                  Home
                </Text>

                <View className="items-start flex-1 w-11/12 mb-3">
                  <TouchableOpacity
                    onPress={() => setDropdownVisible(!dropdownVisible)}
                    style={{
                      backgroundColor: "transparent",
                      borderRadius: 5,
                      borderWidth: 1,
                      borderColor: "transparent",
                    }}
                  >
                    <Text
                      className="text-sm font-sbold"
                      style={{
                        color: darkMode ? "#fff" : "#000",
                      }}
                    >
                      {sortOption} ▼
                    </Text>
                  </TouchableOpacity>
                </View>

                {posts.map((post) => (
                  <View
                    key={post.id}
                    className={`p-4 mb-4 rounded-2xl shadow-md border border-neutral-300 ${
                      darkMode ? "bg-darkmode" : "bg-white"
                    }`}
                    style={{
                      width: width * 0.9,
                    }}
                  >
                    <View className="flex flex-row items-start space-x-3">
                      <Image
                        source={{
                          uri:
                            post.profileImage ||
                            "https://via.placeholder.com/50",
                        }}
                        className="w-12 h-12 rounded-full"
                      />
                      <View className="flex-1">
                        <Text
                          className={`text-sm font-sbold ${
                            darkMode
                              ? "text-darkmode-lightgreen"
                              : "text-gray-600"
                          }`}
                        >
                          {post.firstName || "User"}{" "}
                          {post.lastName || "Deleted"}
                        </Text>

                        <Text
                          className={`mb-2 text-sm font-smedium ${
                            darkMode ? "text-white" : "text-gray-500"
                          }`}
                        >
                          {post.content}
                        </Text>
                        <Text
                          className={`text-xs font-sregular ${
                            darkMode
                              ? "text-darkmode-lightgreen"
                              : "text-gray-400"
                          }`}
                        >
                          {post.createdAtFormatted}
                        </Text>
                        <View className="flex-row items-center justify-between mt-2">
                          <Text className="text-primary font-smedium">
                            {post.location}
                          </Text>
                          <View className="flex-row items-center">
                            <TouchableOpacity
                              onPress={() => toggleLike(post.id)}
                              className={`flex-row items-center ${
                                post.likedBy &&
                                post.likedBy.includes(auth().currentUser.uid)
                                  ? "text-primary"
                                  : "text-gray-500"
                              }`}
                            >
                              <Icon
                                name={
                                  post.likedBy &&
                                  post.likedBy.includes(auth().currentUser.uid)
                                    ? "thumbs-up"
                                    : "thumbs-o-up"
                                }
                                size={20}
                                color={
                                  post.likedBy &&
                                  post.likedBy.includes(auth().currentUser.uid)
                                    ? "#0883AA"
                                    : "gray"
                                }
                              />
                              <Text
                                className={`ml-2 ${
                                  darkMode ? "text-white" : "text-black"
                                }`}
                              >
                                {post.likes}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            </ScrollView>
            <TouchableOpacity
              className="absolute flex items-center justify-center w-16 h-16 rounded-full shadow-lg bottom-5 right-5 bg-primary"
              onPress={() => setModalVisible(true)}
            >
              <Image source={images.homeBtn} className="w-8 h-8" />
            </TouchableOpacity>

            {/* Modal */}
            <Modal
              animationType="fade"
              transparent={true}
              visible={modalVisible}
              onRequestClose={() => setModalVisible(false)}
            >
              <View className="items-center justify-center flex-1">
                <Pressable
                  onPress={() => setModalVisible(false)}
                  className="absolute top-0 bottom-0 left-0 right-0 bg-black opacity-50"
                />

                <View
                  style={{ width: width * 0.9, height: height * 0.37 }}
                  className={`p-6 rounded-3xl shadow-lg border-neutral-300 border ${
                    darkMode ? "bg-darkmode-lightgray" : "bg-white"
                  }`}
                >
                  <View className="flex items-center">
                    <Image
                      source={{
                        uri:
                          currentUser.profileImage ||
                          "https://via.placeholder.com/50",
                      }}
                      className="w-12 h-12 rounded-full"
                    />
                    <Text
                      className={`mt-2 text-lg text-center font-sbold ${
                        darkMode ? "text-darkmode-lightblue" : "text-black"
                      }`}
                    >
                      {currentUser.firstName} {currentUser.lastName}
                    </Text>
                  </View>

                  {/* Post Content */}
                  <View className="w-full h-32 p-4 mt-4 border rounded-lg border-primary">
                    <TextInput
                      placeholder="What's on your mind?"
                      placeholderTextColor={darkMode ? "#CCE7F5" : "#A0AEC0"}
                      multiline
                      textAlignVertical="top"
                      onChangeText={setContent}
                      className={`flex-1 text-base font-smedium ${
                        darkMode ? "text-white" : "text-gray-700"
                      }`}
                    />
                  </View>

                  {/* Add Place */}
                  <View className="flex-row items-center justify-between mt-6">
                    <View className="flex-row items-center w-1/2 p-2 border rounded-lg border-primary">
                      <TextInput
                        placeholder="Add place"
                        placeholderTextColor={darkMode ? "#CCE7F5" : "#A0AEC0"}
                        onChangeText={setLocation}
                        className={`flex-1 h-5 text-base text-gray-700 font-sregular ${
                          darkMode ? "text-white" : "text-gray-700"
                        }`}
                      />
                    </View>

                    {/* Post Button */}
                    <TouchableOpacity
                      onPress={() => {
                        if (!content.trim() || !location.trim()) {
                          alert(
                            "Please fill in both the content and location fields before posting."
                          );
                          return;
                        }
                        createPost(
                          currentUser.firstName,
                          currentUser.lastName,
                          content,
                          location
                        );
                        setModalVisible(false);
                        setContent("");
                        setLocation("");
                      }}
                      className="flex items-center justify-center w-20 h-10 ml-4 border rounded-lg bg-primary border-primary"
                    >
                      <Text className="text-white font-sbold">Post</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </SafeAreaView>
        </ImageBackground>
      </View>
    </>
  );
};

export default Home;
