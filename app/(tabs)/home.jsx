import React from "react";
import { View, Text, Image, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Home = () => {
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
    <SafeAreaView>
      <ScrollView className="flex-1 bg-gradient-to-t from-blue-100 to-white min-h-screen">
        {/* Posts Section */}
        <View className="flex flex-col items-center px-4">
          <Text className="text-2xl font-sbold text-center mb-6">Home</Text>

          {posts.map((post) => (
            <View
              key={post.id}
              className="bg-white shadow-md rounded-lg p-4 mb-4 w-full max-w-lg"
            >
              <View className="flex flex-row items-start space-x-3">
                <Image
                  source={{ uri: "https://via.placeholder.com/50" }}
                  className="w-12 h-12 rounded-full"
                />
                <View>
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
                        className="w-full h-40 object-cover rounded-lg"
                      />
                      <Text className="mt-2 font-smedium">{post.location}</Text>
                    </View>
                  )}
                </View>
              </View>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Home;
