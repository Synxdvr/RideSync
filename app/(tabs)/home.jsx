import React, { useState, useEffect, useContext, useRef } from "react";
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
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import images from "../../constants/images";
import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import Icon from "react-native-vector-icons/FontAwesome";
import { DarkModeContext } from "../../context/Darkmode";
import animations from "../../constants/animations";
import LottieView from "lottie-react-native";
import InternetConnectionChecker from "../../components/InternetConnectionChecker";
import * as Location from "expo-location";

const { width, height } = Dimensions.get("window");

const Home = () => {
  const { darkMode } = useContext(DarkModeContext);
  const [modalVisible, setModalVisible] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [sortOption, setSortOption] = useState("Newest");
  const [content, setContent] = useState("");
  const [location, setLocation] = useState("");
  const [locationLoading, setLocationLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState({
    firstName: "",
    lastName: "",
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const [charCount, setCharCount] = useState(0);
  const [contentError, setContentError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [lastVisible, setLastVisible] = useState(null);
  const [expandedPosts, setExpandedPosts] = useState({});
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollRef = useRef(null);

  const handleScroll = (event) => {
    const scrollY = event.nativeEvent.contentOffset.y;
    setShowScrollToTop(scrollY > 100);
  };

  const scrollToTop = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ y: 0, animated: true });
    }
  };

  const fetchPosts = async (sort = "Newest", loadMore = false) => {
    try {
      if (loadMore) {
        setLoadingMore(true);
      } else {
        setLoading(true);
      }

      let query = firestore()
        .collection("posts")
        .orderBy(
          sort === "Most Liked" ? "likes" : "createdAt",
          sort === "Most Liked" ? "desc" : "desc"
        )
        .limit(10);

      if (loadMore && lastVisible) {
        query = query.startAfter(lastVisible);
      }

      const snapshot = await query.get();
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

      if (loadMore) {
        setPosts((prevPosts) => [...prevPosts, ...postsData]);
      } else {
        setPosts(postsData);
      }

      setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
    } catch (error) {
      console.error("Error fetching posts: ", error);
    } finally {
      if (loadMore) {
        setLoadingMore(false);
      } else {
        setLoading(false);
      }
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

  // Disable the automatic posts listener since it may overwrite user data
  // We'll handle updates manually in the toggleLike function and elsewhere
  useEffect(() => {
    // Instead of using onSnapshot that automatically updates posts,
    // we'll just do the initial fetch of posts
    fetchPosts(sortOption);

    return () => {};
  }, []);

  useEffect(() => {
    const checkLocationServices = async () => {
      const isLocationEnabled = await Location.hasServicesEnabledAsync();
      if (!isLocationEnabled) {
        setLocationError("Location services are turned off.");
        setLocation("");
      } else {
        setLocationError("");
      }
    };

    const monitorLocationServices = async () => {
      await checkLocationServices(); //

      const intervalId = setInterval(async () => {
        await checkLocationServices();
      }, 5000);

      return () => clearInterval(intervalId);
    };

    monitorLocationServices();

    return () => {};
  }, []);

  //new post with real-time update
  const createPost = async (firstName, lastName, content, location) => {
    try {
      const userId = auth().currentUser.uid;

      // Create new post document
      const postRef = await firestore()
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

      // Create new post object with user data for immediate display
      const newPost = {
        id: postRef.id,
        userId,
        content,
        location: location || "",
        likes: 0,
        likedBy: [],
        firstName: currentUser.firstName,
        lastName: currentUser.lastName,
        profileImage: currentUser.profileImage,
        createdAt: new Date(), // Use current date for immediate display
        createdAtFormatted: formatTimestamp(new Date()), // Format timestamp for display
      };

      // Update posts state with new post at the beginning (for "Newest" sort)
      if (sortOption === "Newest") {
        setPosts((prevPosts) => [newPost, ...prevPosts]);
      } else {
        // For "Most Liked" we'll need to refetch to maintain proper order
        fetchPosts(sortOption);
      }

      // Clear form
      setContent("");
      setLocation("");
      setCharCount(0);
      setModalVisible(false);
    } catch (error) {
      console.error("Error adding post: ", error);
    }
  };

  // Like function - FIXED
  const toggleLike = async (postId) => {
    const userId = auth().currentUser.uid;

    // First, find the post to ensure we have all the necessary data
    const postToUpdate = posts.find((post) => post.id === postId);
    if (!postToUpdate) return;

    // Make a copy of the current state for optimistic update
    const isCurrentlyLiked =
      postToUpdate.likedBy && postToUpdate.likedBy.includes(userId);
    const updatedLikedBy = isCurrentlyLiked
      ? (postToUpdate.likedBy || []).filter((id) => id !== userId)
      : [...(postToUpdate.likedBy || []), userId];

    const updatedLikedByNames = isCurrentlyLiked
      ? (postToUpdate.likedByNames || []).filter(
          (name) => name !== currentUser.firstName
        )
      : [...(postToUpdate.likedByNames || []), currentUser.firstName];

    // Create updated post object with ALL existing fields preserved
    const updatedPost = {
      ...postToUpdate,
      likes: isCurrentlyLiked
        ? (postToUpdate.likes || 0) - 1
        : (postToUpdate.likes || 0) + 1,
      likedBy: updatedLikedBy,
      likedByNames: updatedLikedByNames,
    };

    // Optimistically update the local state
    setPosts((prevPosts) =>
      prevPosts.map((post) => (post.id === postId ? updatedPost : post))
    );

    try {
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
        likedByNames: isLiked
          ? firestore.FieldValue.arrayRemove(currentUser.firstName)
          : firestore.FieldValue.arrayUnion(currentUser.firstName),
      });

      // Manually fetch the updated post to ensure we have latest data
      const updatedPostDoc = await postRef.get();
      if (updatedPostDoc.exists) {
        const updatedPostData = updatedPostDoc.data();

        // Manually update our local state with the latest data while preserving user info
        setPosts((prevPosts) =>
          prevPosts.map((post) => {
            if (post.id === postId) {
              return {
                ...updatedPostData,
                id: postId,
                firstName: post.firstName,
                lastName: post.lastName,
                profileImage: post.profileImage,
                createdAtFormatted: post.createdAtFormatted,
              };
            }
            return post;
          })
        );
      }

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
    } catch (error) {
      console.error("Error updating like:", error);
      // If there's an error, revert to the previous posts state
      fetchPosts(sortOption);
    }
  };

  //refresh
  const onRefresh = async () => {
    setRefreshing(true);
    await fetchPosts(sortOption);
    setRefreshing(false);
  };

  const handleContentChange = (text) => {
    setContent(text);
    setCharCount(text.length);
    setContentError(text.trim() ? "" : "Content is required.");
  };

  const handleLocationChange = (text) => {
    setLocation(text);
    setLocationError(text.trim() ? "" : "Location is required.");
  };

  const resetValidation = () => {
    setContentError("");
    setLocationError("");
  };

  const toggleExpandPost = (postId) => {
    setExpandedPosts((prev) => ({
      ...prev,
      [postId]: !prev[postId],
    }));
  };

  const fetchLocationName = async () => {
    try {
      setLocationLoading(true);
      console.log("Requesting location permissions...");
      const { status } = await Location.requestForegroundPermissionsAsync();
      console.log("Permission status:", status);
      if (status !== "granted") {
        setLocationError("Permission to access location was denied.");
        setLocation("");
        return;
      }

      console.log("Checking if location services are enabled...");
      const isLocationEnabled = await Location.hasServicesEnabledAsync();
      if (!isLocationEnabled) {
        setLocationError("Location services are turned off.");
        setLocation("");

        try {
          // Attempt to enable location services programmatically
          await Location.enableNetworkProviderAsync();
        } catch (error) {
          console.error("Error enabling location services:", error);
          setLocationError(
            "Failed to enable location services automatically. Please enable them manually in your device settings."
          );
          return;
        }
      }

      console.log("Fetching current position...");
      const { coords } = await Location.getCurrentPositionAsync({});
      console.log("Coordinates:", coords);

      console.log("Performing reverse geocoding...");
      const [place] = await Location.reverseGeocodeAsync({
        latitude: coords.latitude,
        longitude: coords.longitude,
      });
      console.log("Reverse geocoding result:", place);

      if (place && place.city && place.region) {
        setLocation(`${place.city}, ${place.region}`);
        setLocationError("");
      } else {
        setLocationError("Unable to fetch a valid location name.");
        setLocation("");
      }
    } catch (error) {
      console.error("Error fetching location name:", error);
      setLocationError("An error occurred while fetching location.");
      setLocation("");
    } finally {
      setLocationLoading(false);
    }
  };

  if (loading) {
    return (
      <LottieView
        source={animations.loading}
        autoPlay
        loop
        className={`self-center w-full h-full ${darkMode ? "bg-darkmode" : "bg-white"}`}
      />
    );
  }

  return (
    <>
      <InternetConnectionChecker />
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />
      <View className={`flex-1 ${darkMode ? "bg-darkmode" : "bg-white"}`}>
        {/* Background Image */}
        <ImageBackground
          source={darkMode ? images.rs_dmbg : images.rs_bg}
          style={{ flex: 1 }}
          className="bg-center bg-cover"
        >
          <ScrollView
            ref={scrollRef}
            className={`flex-1 ${
              darkMode
                ? "bg-gradient-to-t from-gray-800 to-gray-900"
                : "bg-gradient-to-t from-blue-100 to-white"
            }`}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            onScroll={handleScroll}
            scrollEventThrottle={16}
          >
            <SafeAreaView className="flex-1 mt-2">
              <View className="flex flex-col items-center px-4 pb-20">
                <Text
                  className={`mb-6 text-2xl text-center font-sbold ${
                    darkMode ? "text-darkmode-lightblue" : "text-black"
                  }`}
                >
                  Home
                </Text>
                {/* Custom Dropdown Menu */}
                <View
                  style={{
                    position: "absolute",
                    top: 30,
                    left: 20,
                    zIndex: 100,
                  }}
                >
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

                  {dropdownVisible && (
                    <View
                      style={{
                        position: "absolute",
                        top: 35,
                        left: 0,
                        backgroundColor: darkMode
                          ? "rgba(66, 68, 68, 0.9)"
                          : "rgba(255, 255, 255, 0.9)",
                        borderRadius: 5,
                        borderWidth: 1,
                        borderColor: darkMode ? "#555" : "#ddd",
                        paddingVertical: 5,
                        zIndex: 101,
                        width: 100,
                      }}
                    >
                      <TouchableOpacity
                        onPress={() => {
                          setSortOption("Newest");
                          setDropdownVisible(false);
                        }}
                        style={{
                          paddingVertical: 5,
                          paddingHorizontal: 10,
                          borderBottomWidth: 0.5,
                          borderBottomColor: darkMode ? "#555" : "#ddd",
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
                          paddingVertical: 5,
                          paddingHorizontal: 10,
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
                            "https://icon-library.com/images/default-profile-icon/default-profile-icon-5.jpg",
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
                          {post.firstName || ""} {post.lastName || ""}
                        </Text>

                        <Text
                          className={`mb-2 text-sm font-smedium ${
                            darkMode ? "text-white" : "text-gray-500"
                          }`}
                        >
                          {expandedPosts[post.id] || post.content.length <= 100
                            ? post.content
                            : `${post.content.substring(0, 100)}...`}
                        </Text>
                        {post.content.length > 100 && (
                          <TouchableOpacity
                            onPress={() => toggleExpandPost(post.id)}
                          >
                            <Text className="text-primary font-smedium">
                              {expandedPosts[post.id] ? "See less" : "See more"}
                            </Text>
                          </TouchableOpacity>
                        )}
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
                {posts.length >= 10 &&
                  lastVisible &&
                  posts.length % 10 === 0 && (
                    <TouchableOpacity
                      onPress={() => fetchPosts(sortOption, true)}
                      className="mt-4 p-2 bg-primary rounded-lg"
                      style={{
                        width: 150,
                        height: 40,
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      {loadingMore ? (
                        <ActivityIndicator size="small" color="#fff" />
                      ) : (
                        <Text className="text-white text-center font-sbold">
                          Load More
                        </Text>
                      )}
                    </TouchableOpacity>
                  )}
              </View>
            </SafeAreaView>
          </ScrollView>

          {/* Floating Button */}
          <TouchableOpacity
            className="absolute flex items-center justify-center w-16 h-16 rounded-full shadow-lg bottom-5 right-5 bg-primary"
            onPress={() => {
              setModalVisible(true);
              resetValidation();
            }}
          >
            <Image source={images.homeBtn} className="w-8 h-8" />
          </TouchableOpacity>

          {showScrollToTop && (
            <TouchableOpacity
              className="absolute flex items-center justify-center w-12 h-12 rounded-full shadow-lg bottom-5 left-5 bg-primary opacity-80"
              onPress={scrollToTop}
            >
              <Icon name="arrow-up" size={20} color="white" />
            </TouchableOpacity>
          )}

          {/* Modal */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={modalVisible}
            onRequestClose={() => {
              setModalVisible(false);
              resetValidation();
            }}
          >
            <View className="items-center justify-center flex-1">
              <Pressable
                onPress={() => {
                  setModalVisible(false);
                  resetValidation();
                }}
                className="absolute top-0 bottom-0 left-0 right-0 bg-black opacity-50"
              />

              <View
                style={{ width: width * 0.95, height: height * 0.55 }}
                className={`p-6 rounded-lg shadow-lg ${
                  darkMode ? "bg-darkmode" : "bg-white"
                }`}
              >
                <TouchableOpacity
                  style={{ position: "absolute", top: 10, right: 10 }}
                  onPress={() => {
                    setModalVisible(false);
                    resetValidation();
                  }}
                >
                  <Icon
                    name="times"
                    size={24}
                    color={darkMode ? "#CCE7F5" : "#A0AEC0"}
                  />
                </TouchableOpacity>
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
                <View className="w-full h-40 p-4 mt-4 border rounded-lg border-primary">
                  <TextInput
                    placeholder="What's on your mind?"
                    maxLength={300}
                    placeholderTextColor={darkMode ? "#CCE7F5" : "#A0AEC0"}
                    multiline
                    textAlignVertical="top"
                    onChangeText={handleContentChange}
                    className={`flex-1 text-base font-smedium ${
                      darkMode ? "text-white" : "text-gray-700"
                    }`}
                  />
                  <Text
                    className={`text-right mt-1 ${
                      darkMode ? "text-white" : "text-gray-700"
                    }`}
                  >
                    {charCount} / 300 characters
                  </Text>
                </View>
                {contentError ? (
                  <Text className="text-red-500 text-xs mt-2 text-left">
                    {contentError}
                  </Text>
                ) : null}

                {/* Get Location and Post Buttons */}
                <View className="flex-row items-center justify-between mt-10">
                  {location ? (
                    <Text
                      className={`ml-4 text-sm font-sbold ${
                        darkMode ? "text-darkmode-lightblue" : "text-gray-700"
                      }`}
                    >
                      {location}
                    </Text>
                  ) : (
                    <View className="flex items-center">
                      <TouchableOpacity
                        onPress={fetchLocationName}
                        className="flex items-center justify-center h-10 border rounded-lg bg-primary border-primary"
                        style={{ width: 120 }}
                        disabled={locationLoading}
                      >
                        {locationLoading ? (
                          <ActivityIndicator size="small" color="#fff" />
                        ) : (
                          <Text className="text-white font-sbold">
                            Get Location
                          </Text>
                        )}
                      </TouchableOpacity>
                      {locationError ? (
                        <Text className="text-red-500 text-xs mt-1 text-center">
                          {locationError}
                        </Text>
                      ) : null}
                    </View>
                  )}
                  <TouchableOpacity
                    onPress={() => {
                      createPost(
                        currentUser.firstName,
                        currentUser.lastName,
                        content,
                        location
                      );
                    }}
                    className={`flex items-center justify-center w-20 h-10 ml-4 border rounded-lg ${
                      !content.trim() || !location.trim()
                        ? "bg-gray-400 border-gray-400"
                        : "bg-primary border-primary"
                    }`}
                    disabled={!content.trim() || !location.trim()}
                  >
                    <Text className="text-white font-sbold">Post</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </Modal>
        </ImageBackground>
      </View>
    </>
  );
};

export default Home;
