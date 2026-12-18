
import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import { createClient } from "@supabase/supabase-js";

// Supabase configuration
const SUPABASE_URL = "https://wbemowosurxlmscwtpyp.supabase.co";

// Asitti publishable key HAARAA kee galchi.
// Key kee nama kamiifuu hin qoodin.
const SUPABASE_KEY = "sb_publishable_KeVzafiOp_ZiuUfhPBOp_Q_sjew844D";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const stories = [
  { name: "My Story", color: "#8B5CF6", own: true },
  { name: "Lemi", color: "#F472B6" },
  { name: "Fuad", color: "#FB923C" },
  { name: "Dawit", color: "#38BDF8" },
  { name: "Awwale", color: "#A78BFA" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");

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

      {/* Home and Profile pages */}
      {activeTab === "home" ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Stories */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.stories}
          >
            {stories.map((story) => (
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
                <Ionicons name="heart-outline" size={27} color="#222" />
                <Ionicons name="chatbubble-outline" size={25} color="#222" />
                <Ionicons name="paper-plane-outline" size={25} color="#222" />
              </View>
              <Ionicons name="bookmark-outline" size={25} color="#222" />
            </View>

            <Text style={styles.caption}>
              Welcome to Orogram! Share your moments with the world. 💜
            </Text>
          </View>

          {/* Post 2 */}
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
      ) : activeTab === "profile" ? (
        /* Profile Page */
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.profileContainer}>
            <View style={styles.profileAvatar}>
              <Ionicons name="person" size={55} color="#8B5CF6" />
            </View>

            <Text style={styles.profileName}>Orogram User</Text>
            <Text style={styles.profileBio}>
              Welcome to my profile 💜
            </Text>

            <View style={styles.profileStats}>
              <View style={styles.stat}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Posts</Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>

              <View style={styles.stat}>
                <Text style={styles.statNumber}>0</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.editButton}>
              <Text style={styles.editButtonText}>Edit Profile</Text>
            </TouchableOpacity>

            <View style={styles.profileDivider} />

            <View style={styles.emptyPosts}>
              <Ionicons name="grid-outline" size={45} color="#8B5CF6" />
              <Text style={styles.emptyPostsText}>No posts yet</Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        <View style={styles.otherPage}>
          <Ionicons name="construct-outline" size={45} color="#8B5CF6" />
          <Text style={styles.otherPageText}>Coming Soon</Text>
        </View>
      )}

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity onPress={() => setActiveTab("home")}>
          <Ionicons
            name={activeTab === "home" ? "home" : "home-outline"}
            size={26}
            color={activeTab === "home" ? "#8B5CF6" : "#444"}
          />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("search")}>
          <Ionicons name="search-outline" size={26} color="#444" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("create")}>
          <Ionicons name="add-circle-outline" size={28} color="#444" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("reels")}>
          <Ionicons name="videocam-outline" size={27} color="#444" />
        </TouchableOpacity>

        <TouchableOpacity onPress={() => setActiveTab("profile")}>
          <Ionicons
            name={
              activeTab === "profile"
                ? "person-circle"
                : "person-circle-outline"
            }
            size={28}
            color={activeTab === "profile" ? "#8B5CF6" : "#444"}
          />
        </TouchableOpacity>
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
  profileContainer: {
    padding: 20,
    alignItems: "center",
  },
  profileAvatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#F3E8FF",
    alignItems: "center",
    justifyContent: "center",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 12,
    color: "#222",
  },
  profileBio: {
    color: "#777",
    marginTop: 5,
  },
  profileStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 25,
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
  },
  statLabel: {
    color: "#777",
    marginTop: 4,
  },
  editButton: {
    backgroundColor: "#8B5CF6",
    padding: 12,
    borderRadius: 10,
    marginTop: 20,
    width: "100%",
    alignItems: "center",
  },
  editButtonText: {
    color: "white",
    fontWeight: "bold",
  },
  profileDivider: {
    height: 1,
    backgroundColor: "#EEEEEE",
    width: "100%",
    marginTop: 25,
  },
  emptyPosts: {
    alignItems: "center",
    padding: 35,
  },
  emptyPostsText: {
    color: "#777",
    marginTop: 10,
  },
  otherPage: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  otherPageText: {
    color: "#8B5CF6",
    fontSize: 18,
    marginTop: 10,
  },
});
