
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { createClient } from "@supabase/supabase-js";

// Supabase configuration
const SUPABASE_URL = "https://wbemowosurxlmscwtpyp.supabase.co";
const SUPABASE_KEY = "sb_publishable_KeVzafiOp_ZiuUfhPBOp_Q_sjew844D";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const stories = [
  { name: "My Story", color: "#8B5CF6", own: true },
  { name: "Lemi", color: "#F472B6" },
  { name: "Meti", color: "#FB923C" },
  { name: "Dawit", color: "#38BDF8" },
  { name: "Awwale", color: "#A78BFA" },
];

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Orogram</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity>
            <Ionicons name="add-circle-outline" size={27} color="#222" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="heart-outline" size={27} color="#222" />
          </TouchableOpacity>
          <TouchableOpacity>
            <Ionicons name="paper-plane-outline" size={27} color="#222" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Stories */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.stories}
        >
          {stories.map((story, index) => (
            <TouchableOpacity key={story.name} style={styles.story}>
              <View
                style={[
                  styles.storyCircle,
                  { borderColor: story.color },
                ]}
              >
                <View style={styles.storyInner}>
                  <Ionicons
                    name={story.own ? "add" : "person"}
                    size={30}
                    color={story.color}
                  />
                </View>
              </View>
              <Text style={styles.storyName}>{story.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Post 1 */}
        <View style={styles.post}>
          <View style={styles.postHeader}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={22} color="#8B5CF6" />
            </View>
            <View style={styles.postUser}>
              <Text style={styles.username}>Orogram User</Text>
              <Text style={styles.location}>Welcome to Orogram</Text>
            </View>
            <Ionicons name="ellipsis-horizontal" size={24} color="#222" />
          </View>

          <View style={styles.postImage}>
            <Ionicons name="image-outline" size={65} color="#A78BFA" />
            <Text style={styles.imageText}>Your post will appear here</Text>
          </View>

          <View style={styles.postActions}>
            <View style={styles.leftActions}>
              <TouchableOpacity>
                <Ionicons name="heart-outline" size={27} color="#222" />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="chatbubble-outline" size={25} color="#222" />
              </TouchableOpacity>
              <TouchableOpacity>
                <Ionicons name="paper-plane-outline" size={25} color="#222" />
              </TouchableOpacity>
            </View>
            <Ionicons name="bookmark-outline" size={25} color="#222" />
          </View>

          <Text style={styles.caption}>
            Welcome to Orogram! Share your moments with the world. 💜
          </Text>
        </View>

        {/* Second Post */}
        <View style={styles.post}>
          <View style={styles.postHeader}>
            <View style={styles.avatar}>
              <Ionicons name="person" size={22} color="#F472B6" />
            </View>
            <View style={styles.postUser}>
              <Text style={styles.username}>Orogram Community</Text>
              <Text style={styles.location}>Connecting people</Text>
            </View>
            <Ionicons name="ellipsis-horizontal" size={24} color="#222" />
          </View>

          <View style={[styles.postImage, styles.secondPost]}>
            <Ionicons name="people-outline" size={65} color="#EC4899" />
            <Text style={styles.imageText}>Connect with everyone</Text>
          </View>

          <View style={styles.postActions}>
            <View style={styles.leftActions}>
              <Ionicons name="heart-outline" size={27} color="#222" />
              <Ionicons name="chatbubble-outline" size={25} color="#222" />
              <Ionicons name="paper-plane-outline" size={25} color="#222" />
            </View>
            <Ionicons name="bookmark-outline" size={25} color="#222" />
          </View>

          <Text style={styles.caption}>
            Orogram — Your world, your community. 🌍
          </Text>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <Ionicons name="home" size={26} color="#8B5CF6" />
        <Ionicons name="search-outline" size={26} color="#444" />
        <Ionicons name="add-circle-outline" size={28} color="#444" />
        <Ionicons name="videocam-outline" size={27} color="#444" />
        <Ionicons name="person-circle-outline" size={28} color="#444" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EEEEEE",
  },
  logo: {
    fontSize: 27,
    fontWeight: "bold",
    color: "#8B5CF6",
  },
  headerIcons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 18,
  },
  stories: {
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: "#EEEEEE",
  },
  story: {
    alignItems: "center",
    marginHorizontal: 9,
  },
  storyCircle: {
    width: 66,
    height: 66,
    borderRadius: 33,
    borderWidth: 3,
    alignItems: "center",
    justifyContent: "center",
  },
  storyInner: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: "#F5F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  storyName: {
    fontSize: 12,
    color: "#333",
    marginTop: 5,
  },
  post: {
    marginBottom: 18,
  },
  postHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  postUser: {
    flex: 1,
    marginLeft: 10,
  },
  username: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#222",
  },
  location: {
    fontSize: 11,
    color: "#888",
    marginTop: 2,
  },
  postImage: {
    height: 300,
    backgroundColor: "#F5F0FF",
    alignItems: "center",
    justifyContent: "center",
  },
  secondPost: {
    backgroundColor: "#FFF0F7",
  },
  imageText: {
    color: "#777",
    marginTop: 10,
    fontSize: 13,
  },
  postActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
  },
  leftActions: {
    flexDirection: "row",
    gap: 17,
  },
  caption: {
    paddingHorizontal: 12,
    fontSize: 13,
    color: "#333",
    marginBottom: 8,
  },
  bottomNav: {
    height: 55,
    borderTopWidth: 0.5,
    borderTopColor: "#EEEEEE",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    backgroundColor: "#FFFFFF",
  },
});
