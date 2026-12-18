
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  SafeAreaView
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const stories = [
  { name: "Your story", color: "#8B5CF6", own: true },
  { name: "Abdi", color: "#F472B6" },
  { name: "Hana", color: "#FB923C" },
  { name: "Daniel", color: "#38BDF8" },
  { name: "Sara", color: "#A78BFA" },
];

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Orogram</Text>
        <View style={styles.headerIcons}>
          <Ionicons name="add-circle-outline" size={27} color="#222" />
          <Ionicons name="heart-outline" size={27} color="#222" />
          <Ionicons name="paper-plane-outline" size={27} color="#222" />
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.stories}>
          {stories.map((story, index) => (
            <TouchableOpacity key={index} style={styles.story}>
              <View style={[styles.storyRing, { borderColor: story.color }]}>
                <View style={styles.storyAvatar}>
                  <Ionicons
                    name={story.own ? "person" : "person-circle"}
                    size={38}
                    color={story.color}
                  />
                </View>
              </View>
              <Text style={styles.storyName}>{story.name}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.post}>
          <View style={styles.postHeader}>
            <Ionicons name="person-circle" size={42} color="#8B5CF6" />
            <View style={{ flex: 1, marginLeft: 9 }}>
              <Text style={styles.username}>orogram_user</Text>
              <Text style={styles.location}>Discover the world</Text>
            </View>
            <Ionicons name="ellipsis-horizontal" size={24} color="#222" />
          </View>

          <View style={styles.photo}>
            <Ionicons name="image-outline" size={85} color="#A78BFA" />
            <Text style={styles.photoText}>Your photo will appear here</Text>
          </View>

          <View style={styles.actions}>
            <Ionicons name="heart-outline" size={28} color="#222" />
            <Ionicons name="chatbubble-outline" size={27} color="#222" />
            <Ionicons name="paper-plane-outline" size={27} color="#222" />
            <View style={{ flex: 1 }} />
            <Ionicons name="bookmark-outline" size={27} color="#222" />
          </View>

          <Text style={styles.likes}>Be the first to like this</Text>
          <Text style={styles.caption}>
            <Text style={styles.username}>orogram_user </Text>
            Welcome to Orogram! Connect, Share and Explore. 💜
          </Text>
        </View>

        <View style={styles.post}>
          <View style={styles.postHeader}>
            <Ionicons name="person-circle" size={42} color="#EC4899" />
            <Text style={[styles.username, { flex: 1, marginLeft: 9 }]}>
              global_creator
            </Text>
            <Ionicons name="ellipsis-horizontal" size={24} />
          </View>
          <View style={[styles.photo, { backgroundColor: "#FCE7F3" }]}>
            <Ionicons name="videocam-outline" size={85} color="#DB2777" />
            <Text style={styles.photoText}>Amazing moments start here!</Text>
          </View>
          <View style={styles.actions}>
            <Ionicons name="heart-outline" size={28} />
            <Ionicons name="chatbubble-outline" size={27} />
            <Ionicons name="paper-plane-outline" size={27} />
            <View style={{ flex: 1 }} />
            <Ionicons name="bookmark-outline" size={27} />
          </View>
        </View>
      </ScrollView>

      <View style={styles.bottom}>
        <Ionicons name="home" size={27} color="#8B5CF6" />
        <Ionicons name="search-outline" size={27} color="#555" />
        <Ionicons name="add-circle-outline" size={30} color="#8B5CF6" />
        <Ionicons name="play-circle-outline" size={28} color="#555" />
        <Ionicons name="person-outline" size={27} color="#555" />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  header: {
    height: 58, flexDirection: "row", alignItems: "center",
    justifyContent: "space-between", paddingHorizontal: 17
  },
  logo: { fontSize: 27, fontWeight: "bold", color: "#8B5CF6" },
  headerIcons: { flexDirection: "row", gap: 17 },
  stories: {
    flexDirection: "row", paddingVertical: 14,
    paddingHorizontal: 10, borderBottomWidth: 1,
    borderColor: "#EEEEEE"
  },
  story: { alignItems: "center", marginHorizontal: 7 },
  storyRing: {
    width: 65, height: 65, borderRadius: 33,
    borderWidth: 2.5, alignItems: "center", justifyContent: "center"
  },
  storyAvatar: {
    width: 55, height: 55, borderRadius: 28,
    backgroundColor: "#F3E8FF",
    alignItems: "center", justifyContent: "center"
  },
  storyName: { fontSize: 11, marginTop: 5, color: "#333" },
  post: { marginBottom: 18 },
  postHeader: {
    flexDirection: "row", alignItems: "center",
    padding: 11
  },
  username: { fontWeight: "bold", fontSize: 14, color: "#222" },
  location: { fontSize: 11, color: "#777" },
  photo: {
    height: 310, backgroundColor: "#F3E8FF",
    alignItems: "center", justifyContent: "center"
  },
  photoText: { color: "#7C3AED", marginTop: 10, fontWeight: "600" },
  actions: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 13, paddingTop: 12, gap: 15
  },
  likes: { fontWeight: "bold", fontSize: 13, margin: 12 },
  caption: { fontSize: 13, marginHorizontal: 12, marginBottom: 10 },
  bottom: {
    height: 57, borderTopWidth: 1, borderColor: "#EEEEEE",
    flexDirection: "row", justifyContent: "space-around",
    alignItems: "center", backgroundColor: "#FFF"
  }
});
