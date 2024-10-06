import React, { useState } from "react";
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import images from "../../constants/images";

const { width, height } = Dimensions.get("window");

const Home = () => {
  const [modalVisible, setModalVisible] = useState(false);

  const posts = [
    {
      id: 1,
      username: "@naval",
      content:
        "Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa loob ng aklatan. Siya ay nakaupo sa isang silya na malapit sa pintuan.",
      location: "San Juan City",
      image: null,
    },
    {
      id: 2,
      username: "@naval",
      content:
        "Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa loob ng aklatan. Siya ay nakaupo sa isang silya na malapit sa pintuan.",
      location: "San Juan City",
      image: null,
    },
    {
      id: 3,
      username: "@naval",
      content:
        "Ang isang batang babae ay nagsusulat ng kaniyang kuwento sa loob ng aklatan. Siya ay nakaupo sa isang silya na malapit sa pintuan.",
      location: "StreetKohi Maginhawa",
      image: "https://via.placeholder.com/300x200",
    },
  ];

  return (
    <View className="flex-1">
      <ScrollView className="flex-1 bg-gradient-to-t from-blue-100 to-white min-h-screen">
        <SafeAreaView className="flex-1">
          <View className="flex flex-col items-center px-4">
            <Text className="text-2xl font-sbold text-center mb-6">Home</Text>

            {posts.map((post) => (
              <View
                key={post.id}
                className="bg-white shadow-md rounded-lg p-4 mb-4"
                style={{
                  width: width * 0.9,
                }}
              >
                <View className="flex flex-row items-start space-x-3">
                  <Image
                    source={{ uri: "https://via.placeholder.com/50" }}
                    className="w-12 h-12 rounded-full"
                  />
                  <View className="flex-1">
                    <Text className="text-sm font-sregular text-gray-600">
                      {post.username}
                    </Text>

                    <Text className="text-sm font-sregular text-gray-500 mb-2">
                      {post.content}
                    </Text>

                    <Text className="text-primary font-smedium">
                      {post.location}
                    </Text>

                    {post.image && (
                      <View className="mt-3">
                        <Image
                          source={{ uri: post.image }}
                          style={{
                            width: width * 0.65,
                            height: width * 0.65 * 0.67,
                          }}
                          className="object-cover rounded-lg"
                        />
                        <Text className="mt-2 font-smedium">
                          {post.location}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </View>
            ))}
          </View>
        </SafeAreaView>
      </ScrollView>

      {/* Floating Button*/}
      <TouchableOpacity
        className="absolute bottom-5 right-5 w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-lg"
        onPress={() => setModalVisible(true)}
      >
        <Image source={images.homeBtn} className="w-8 h-8" />
      </TouchableOpacity>

      {/* Modal*/}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 items-center justify-center">
          <Pressable
            onPress={() => setModalVisible(false)}
            className="absolute top-0 left-0 right-0 bottom-0 bg-black opacity-50"
          />

          <View
            style={{ width: width * 0.9, height: height * 0.45 }}
            className="bg-white rounded-lg p-6 shadow-lg"
          >
            <View className="flex items-center">
              <Image
                source={{ uri: "https://via.placeholder.com/50" }}
                className="w-12 h-12 rounded-full"
              />
              <Text className="mt-2 font-sbold text-lg text-center">
                Steve de Vera
              </Text>
            </View>

            {/*Post */}
            <View className="w-full h-32 border border-primary rounded-lg p-4 mt-4">
              <TextInput
                placeholder="What's on your mind?"
                multiline
                textAlignVertical="top"
                className="flex-1 text-base font-sregular text-gray-700"
              />
            </View>

            {/* Add Place*/}
            <View className="flex-row items-center justify-between mt-6">
              <View className="w-1/2 flex-row items-center border border-primary rounded-lg p-2">
                <TextInput
                  placeholder="Add place"
                  className="flex-1 h-5 text-base font-sregular text-gray-700"
                />
              </View>

              {/* Post Button */}
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                className="ml-4 w-20 h-10 rounded-lg bg-primary border border-primary flex items-center justify-center"
              >
                <Text className="text-white text-lg font-sbold">Post</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default Home;
