
import "react-native-url-polyfill/auto";
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://wbemowosurxlmscwtpyp.supabase.co";

// Replace this placeholder with your existing Supabase Publishable Key.
// Never use your Supabase Secret Key here.
const SUPABASE_KEY = "sb_publishable_KeVzafiOp_ZiuUfhPBOp_Q_sjew844D";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

const stories = [
  { name: "My Story", color: "#8B5CF6", own: true },
  { name: "Lemi", color: "#F472B6" },
  { name: "Fuad", color: "#FB923C" },
  { name: "Dawit", color: "#38BDF8" },
  { name: "Awwale", color: "#A78BFA" },
];

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [activeTab, setActiveTab] = useState("home");

  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);

  // Chat states
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  // Check the current authentication session
  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) {
        setUser(data.session?.user ?? null);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load the current user's profile
  useEffect(() => {
    if (!user) {
      setProfileLoaded(false);
      return;
    }

    let active = true;

    const loadProfile = async () => {
      setProfileLoaded(false);

      const { data, error } = await supabase
        .from("profiles")
        .select("username, bio, avatar_url")
        .eq("user_id", user.id)
        .maybeSingle();

      if (!active) return;

      if (error) {
        Alert.alert("Profile Error", error.message);
      } else if (data) {
        setUsername(data.username || "");
        setBio(data.bio || "");
        setAvatarUrl(data.avatar_url || "");
      } else {
        setUsername(user.email?.split("@")[0] || "");
        setBio("");
        setAvatarUrl("");
      }

      setProfileLoaded(true);
    };

    loadProfile();

    return () => {
      active = false;
    };
  }, [user]);

  // Choose and upload a profile photo
  const chooseProfilePhoto = async () => {
    if (!user) return;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission Required",
          "Please allow Orogram to access your photo gallery."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets?.length) return;

      setUploadingPhoto(true);

      const asset = result.assets[0];
      const extension =
        asset.fileName?.split(".").pop()?.toLowerCase() ||
        asset.mimeType?.split("/")[1] ||
        "jpg";

      const filePath = `${user.id}/${Date.now()}.${extension}`;
      const response = await fetch(asset.uri);
      const fileData = await response.arrayBuffer();

      const { error } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, fileData, {
          contentType: asset.mimeType || "image/jpeg",
          upsert: true,
        });

      if (error) throw error;

      const { data } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

      setAvatarUrl(data.publicUrl);

      Alert.alert(
        "Success",
        "Your photo has been uploaded. Tap Save Profile to save your changes."
      );
    } catch (error) {
      Alert.alert("Photo Error", error.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Sign up or log in
  const handleAuth = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert("Missing Information", "Please enter your email and password.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Invalid Password",
        "Your password must contain at least 6 characters."
      );
      return;
    }

    setBusy(true);

    try {
      if (isSignUp) {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        if (data.session) {
          setUser(data.session.user);
          Alert.alert("Success", "Your account has been created.");
        } else {
          Alert.alert(
            "Verify Your Email",
            "Please check your email and tap the verification link. Then log in."
          );
          setIsSignUp(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

        if (error) throw error;

        setUser(data.user);
        setPassword("");
      }
    } catch (error) {
      Alert.alert("Authentication Error", error.message);
    } finally {
      setBusy(false);
    }
  };

  // Log out
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert("Logout Error", error.message);
    } else {
      setUser(null);
      setActiveTab("home");
      setSelectedChat(null);
      setMessages([]);
      setPassword("");
    }
  };

  // Save profile information
  const saveProfile = async () => {
    const cleanUsername = username.trim();

    if (!cleanUsername) {
      Alert.alert("Username Required", "Please enter a username.");
      return;
    }

    if (!user) return;

    setSavingProfile(true);

    try {
      const profileData = {
        user_id: user.id,
        username: cleanUsername,
        bio: bio.trim(),
        avatar_url: avatarUrl,
      };

      const { data: existing, error: findError } = await supabase
        .from("profiles")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (findError) throw findError;

      let saveError;

      if (existing) {
        const result = await supabase
          .from("profiles")
          .update({
            username: profileData.username,
            bio: profileData.bio,
            avatar_url: profileData.avatar_url,
          })
          .eq("user_id", user.id);

        saveError = result.error;
      } else {
        const result = await supabase
          .from("profiles")
          .insert(profileData);

        saveError = result.error;
      }

      if (saveError) throw saveError;

      Alert.alert("Success", "Your profile has been saved.");
    } catch (error) {
      Alert.alert("Profile Error", error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  // Search for people by username
  const searchPeople = async () => {
    const term = searchText.trim();

    if (term.length < 2) {
      Alert.alert(
        "Search",
        "Please enter at least 2 characters to search."
      );
      return;
    }

    if (!user) return;

    setSearching(true);
    setSearchResults([]);

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("user_id, username, avatar_url, bio")
        .ilike("username", `%${term}%`)
        .neq("user_id", user.id)
        .limit(20);

      if (error) throw error;

      setSearchResults(data || []);

      if (!data?.length) {
        Alert.alert("No Results", "No users found with that username.");
      }
    } catch (error) {
      Alert.alert("Search Error", error.message);
    } finally {
      setSearching(false);
    }
  };

  // Load messages for the selected conversation
  const loadMessages = async (showLoading = false) => {
    if (!user || !selectedChat) return;

    if (showLoading) {
      setLoadingMessages(true);
    }

    try {
      // First retrieve messages involving the logged-in user.
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .or(`sender_id.eq.${user.id},receiver_id.eq.${user.id}`)
        .order("created_at", { ascending: true });

      if (error) throw error;

      // Then keep only messages exchanged with the selected person.
      const conversation = (data || []).filter(
        (message) =>
          (message.sender_id === user.id &&
            message.receiver_id === selectedChat.user_id) ||
          (message.sender_id === selectedChat.user_id &&
            message.receiver_id === user.id)
      );

      setMessages(conversation);

      // Mark received messages as read.
      const unreadIds = conversation
        .filter(
          (message) =>
            message.receiver_id === user.id &&
            message.is_read !== true
        )
        .map((message) => message.id);

      if (unreadIds.length > 0) {
        const { error: updateError } = await supabase
          .from("messages")
          .update({
            is_read: true,
            read_at: new Date().toISOString(),
          })
          .in("id", unreadIds);

        if (updateError) {
          console.log("Read status error:", updateError.message);
        }
      }
    } catch (error) {
      console.log("Message loading error:", error.message);

      if (showLoading) {
        Alert.alert("Message Error", error.message);
      }
    } finally {
      if (showLoading) {
        setLoadingMessages(false);
      }
    }
  };

  // Open a conversation
  const openChat = (person) => {
    setSelectedChat(person);
    setMessages([]);
    setMessageText("");
    setActiveTab("messages");
  };

  // Refresh messages when a conversation opens
  useEffect(() => {
    if (!selectedChat || !user) return;

    loadMessages(true);

    const timer = setInterval(() => {
      loadMessages(false);
    }, 4000);

    return () => clearInterval(timer);
  }, [selectedChat?.user_id, user?.id]);

  // Send a text message
  const sendMessage = async () => {
    const cleanMessage = messageText.trim();

    if (!cleanMessage || !selectedChat || !user) return;

    setSendingMessage(true);

    try {
      const { error } = await supabase.from("messages").insert({
        sender_id: user.id,
        receiver_id: selectedChat.user_id,
        content: cleanMessage,
        is_read: false,
      });

      if (error) throw error;

      setMessageText("");
      await loadMessages(false);
    } catch (error) {
      Alert.alert("Message Not Sent", error.message);
    } finally {
      setSendingMessage(false);
    }
  };

  // Initial loading screen
  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Loading Orogram...</Text>
      </SafeAreaView>
    );
  }

  // Login and sign-up screen
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />

        <ScrollView contentContainerStyle={styles.authContainer}>
          <View style={styles.authLogo}>
            <Ionicons name="planet" size={48} color="#8B5CF6" />
            <Text style={styles.logo}>Orogram</Text>
            <Text style={styles.tagline}>Connect with the world</Text>
          </View>

          <Text style={styles.authTitle}>
            {isSignUp ? "Create Account" : "Welcome Back"}
          </Text>

          <Text style={styles.authSubtitle}>
            {isSignUp
              ? "Create your new Orogram account."
              : "Log in to your Orogram account."}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <TextInput
            style={styles.input}
            placeholder="Password (at least 6 characters)"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.authButton}
            onPress={handleAuth}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.authButtonText}>
                {isSignUp ? "Sign Up" : "Log In"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={styles.switchText}>
              {isSignUp
                ? "Already have an account? Log In"
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Main application
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.logo}>Orogram</Text>

        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => setActiveTab("create")}>
            <Ionicons name="add-circle-outline" size={27} color="#222" />
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setActiveTab("notifications")}>
            <Ionicons name="heart-outline" size={27} color="#222" />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              setSelectedChat(null);
              setActiveTab("messages");
            }}
          >
            <Ionicons name="paper-plane-outline" size={27} color="#222" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Home screen */}
      {activeTab === "home" ? (
        <ScrollView>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.stories}
          >
            {stories.map((story, index) => (
              <TouchableOpacity key={index} style={styles.storyItem}>
                <View
                  style={[
                    styles.storyCircle,
                    { backgroundColor: story.color },
                  ]}
                >
                  <Ionicons
                    name={story.own ? "add" : "person"}
                    size={28}
                    color="#fff"
                  />
                </View>

                <Text style={styles.storyName}>{story.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {[1, 2, 3].map((post) => (
            <View key={post} style={styles.post}>
              <View style={styles.postHeader}>
                <View style={styles.smallAvatar}>
                  <Ionicons name="person" size={20} color="#fff" />
                </View>

                <Text style={styles.postUsername}>
                  {post === 1 ? "Orogram User" : `User ${post}`}
                </Text>

                <Ionicons
                  name="ellipsis-horizontal"
                  size={22}
                  color="#333"
                />
              </View>

              <View style={styles.postImage}>
                <Ionicons name="image-outline" size={65} color="#B9A2F5" />
                <Text style={styles.imagePlaceholder}>
                  Your post will appear here
                </Text>
              </View>

              <View style={styles.postActions}>
                <Ionicons name="heart-outline" size={26} color="#222" />
                <Ionicons name="chatbubble-outline" size={25} color="#222" />
                <Ionicons name="paper-plane-outline" size={25} color="#222" />
                <View style={{ flex: 1 }} />
                <Ionicons name="bookmark-outline" size={25} color="#222" />
              </View>

              <Text style={styles.postCaption}>Welcome to Orogram!</Text>
            </View>
          ))}
        </ScrollView>
      ) : activeTab === "messages" ? (
        // Chat screen
        selectedChat ? (
          <KeyboardAvoidingView
            style={styles.chatContainer}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={85}
          >
            <View style={styles.chatHeader}>
              <TouchableOpacity
                onPress={() => {
                  setSelectedChat(null);
                  setMessages([]);
                }}
              >
                <Ionicons name="arrow-back" size={26} color="#222" />
              </TouchableOpacity>

              {selectedChat.avatar_url ? (
                <Image
                  source={{ uri: selectedChat.avatar_url }}
                  style={styles.chatAvatar}
                />
              ) : (
                <View style={styles.chatAvatarPlaceholder}>
                  <Ionicons name="person" size={22} color="#fff" />
                </View>
              )}

              <Text style={styles.chatUsername}>
                {selectedChat.username}
              </Text>
            </View>

            <ScrollView
              style={styles.messageList}
              contentContainerStyle={{ paddingVertical: 15 }}
              ref={(ref) => {
                if (ref && messages.length) {
                  ref.scrollToEnd({ animated: true });
                }
              }}
            >
              {loadingMessages ? (
                <ActivityIndicator color="#8B5CF6" />
              ) : messages.length === 0 ? (
                <Text style={styles.emptyMessages}>
                  Start the conversation!
                </Text>
              ) : (
                messages.map((message) => {
                  const mine = message.sender_id === user.id;

                  return (
                    <View
                      key={message.id}
                      style={[
                        styles.messageRow,
                        mine ? styles.myMessageRow : styles.theirMessageRow,
                      ]}
                    >
                      <View
                        style={[
                          styles.messageBubble,
                          mine ? styles.myBubble : styles.theirBubble,
                        ]}
                      >
                        <Text
                          style={[
                            styles.messageContent,
                            mine && styles.myMessageContent,
                          ]}
                        >
                          {message.content || ""}
                        </Text>

                        <View style={styles.messageFooter}>
                          <Text
                            style={[
                              styles.messageTime,
                              mine && styles.myMessageTime,
                            ]}
                          >
                            {new Date(message.created_at).toLocaleTimeString(
                              [],
                              { hour: "2-digit", minute: "2-digit" }
                            )}
                          </Text>

                          {mine && (
                            <Ionicons
                              name={
                                message.is_read
                                  ? "checkmark-done"
                                  : "checkmark"
                              }
                              size={15}
                              color={message.is_read ? "#D9C7FF" : "#fff"}
                            />
                          )}
                        </View>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>

            <View style={styles.messageInputRow}>
              <TextInput
                style={styles.messageInput}
                placeholder="Write a message..."
                placeholderTextColor="#999"
                value={messageText}
                onChangeText={setMessageText}
                multiline
              />

              <TouchableOpacity
                style={styles.sendButton}
                onPress={sendMessage}
                disabled={sendingMessage || !messageText.trim()}
              >
                {sendingMessage ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Ionicons name="send" size={21} color="#fff" />
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        ) : (
          // Search people screen
          <View style={styles.searchPage}>
            <Text style={styles.pageTitle}>Messages</Text>

            <Text style={styles.searchSubtitle}>
              Search for people by username.
            </Text>

            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search username..."
                placeholderTextColor="#999"
                value={searchText}
                onChangeText={setSearchText}
                autoCapitalize="none"
                onSubmitEditing={searchPeople}
              />

              <TouchableOpacity
                style={styles.searchButton}
                onPress={searchPeople}
                disabled={searching}
              >
                {searching ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Ionicons name="search" size={22} color="#fff" />
                )}
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.peopleList}>
              {searchResults.map((person) => (
                <TouchableOpacity
                  key={person.user_id}
                  style={styles.personRow}
                  onPress={() => openChat(person)}
                >
                  {person.avatar_url ? (
                    <Image
                      source={{ uri: person.avatar_url }}
                      style={styles.personAvatar}
                    />
                  ) : (
                    <View style={styles.personAvatarPlaceholder}>
                      <Ionicons name="person" size={24} color="#fff" />
                    </View>
                  )}

                  <View style={styles.personInfo}>
                    <Text style={styles.personUsername}>
                      {person.username}
                    </Text>

                    <Text style={styles.personBio} numberOfLines={1}>
                      {person.bio || "Orogram user"}
                    </Text>
                  </View>

                  <Ionicons
                    name="chatbubble-ellipses-outline"
                    size={23}
                    color="#8B5CF6"
                  />
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )
      ) : activeTab === "profile" ? (
        // Profile screen
        <ScrollView contentContainerStyle={styles.profile}>
          <TouchableOpacity
            style={styles.profileAvatar}
            onPress={chooseProfilePhoto}
            disabled={uploadingPhoto}
          >
            {uploadingPhoto ? (
              <ActivityIndicator color="#fff" size="large" />
            ) : avatarUrl ? (
              <Image
                source={{ uri: avatarUrl }}
                style={styles.avatarImage}
              />
            ) : (
              <Ionicons name="person" size={48} color="#fff" />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.choosePhotoButton}
            onPress={chooseProfilePhoto}
            disabled={uploadingPhoto}
          >
            <Ionicons name="camera-outline" size={19} color="#8B5CF6" />
            <Text style={styles.choosePhotoText}>
              {uploadingPhoto ? "Uploading..." : "Choose Profile Photo"}
            </Text>
          </TouchableOpacity>

          <Text style={styles.profileName}>
            {username || "My Profile"}
          </Text>

          <Text style={styles.profileEmail}>{user.email}</Text>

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

          {!profileLoaded ? (
            <ActivityIndicator color="#8B5CF6" />
          ) : (
            <View style={styles.profileForm}>
              <Text style={styles.fieldLabel}>Username</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter username"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <Text style={styles.fieldLabel}>Bio</Text>

              <TextInput
                style={[styles.input, styles.bioInput]}
                placeholder="Tell people about yourself..."
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={150}
              />

              <TouchableOpacity
                style={styles.authButton}
                onPress={saveProfile}
                disabled={savingProfile || uploadingPhoto}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.authButtonText}>Save Profile</Text>
                )}
              </TouchableOpacity>
            </View>
          )}

          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
          >
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.logoutText}>Log Out</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        // Other sections
        <View style={styles.otherPage}>
          <Ionicons name="construct-outline" size={55} color="#8B5CF6" />
          <Text style={styles.otherPageText}>Coming Soon</Text>
        </View>
      )}

      {/* Bottom navigation */}
      {!selectedChat && (
        <View style={styles.bottomNav}>
          {[
            ["home", "home-outline"],
            ["search", "search-outline"],
            ["create", "add-circle-outline"],
            ["messages", "chatbubbles-outline"],
            ["profile", "person-circle-outline"],
          ].map(([tab, icon]) => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={styles.navItem}
            >
              <Ionicons
                name={
                  activeTab === tab
                    ? icon.replace("-outline", "")
                    : icon
                }
                size={27}
                color={activeTab === tab ? "#8B5CF6" : "#555"}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  loadingText: {
    marginTop: 12,
    color: "#777",
  },
  authContainer: {
    flexGrow: 1,
    justifyContent: "center",
    padding: 28,
  },
  authLogo: {
    alignItems: "center",
    marginBottom: 45,
  },
  logo: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#8B5CF6",
  },
  tagline: {
    color: "#888",
    marginTop: 5,
  },
  authTitle: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 8,
  },
  authSubtitle: {
    color: "#777",
    marginBottom: 25,
  },
  input: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  bioInput: {
    minHeight: 90,
    textAlignVertical: "top",
    paddingTop: 14,
  },
  authButton: {
    minHeight: 52,
    backgroundColor: "#8B5CF6",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    padding: 12,
  },
  authButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 17,
  },
  switchButton: {
    alignItems: "center",
    marginTop: 22,
  },
  switchText: {
    color: "#8B5CF6",
    fontWeight: "600",
  },
  header: {
    height: 58,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  headerIcons: {
    flexDirection: "row",
    gap: 18,
  },
  stories: {
    paddingVertical: 15,
    paddingLeft: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  storyItem: {
    alignItems: "center",
    marginHorizontal: 8,
    width: 65,
  },
  storyCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 3,
    borderColor: "#E9D5FF",
    alignItems: "center",
    justifyContent: "center",
  },
  storyName: {
    fontSize: 11,
    marginTop: 5,
    color: "#444",
  },
  post: {
    marginBottom: 20,
  },
  postHeader: {
    height: 52,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 10,
  },
  smallAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#A78BFA",
    alignItems: "center",
    justifyContent: "center",
  },
  postUsername: {
    flex: 1,
    fontWeight: "600",
    color: "#222",
  },
  postImage: {
    height: 280,
    backgroundColor: "#F3EEFF",
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholder: {
    color: "#9775D8",
    marginTop: 8,
  },
  postActions: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    gap: 16,
  },
  postCaption: {
    paddingHorizontal: 12,
    color: "#333",
    fontWeight: "500",
  },
  profile: {
    alignItems: "center",
    padding: 25,
  },
  profileAvatar: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "#A78BFA",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 25,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  choosePhotoButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: 12,
    padding: 10,
  },
  choosePhotoText: {
    color: "#8B5CF6",
    fontWeight: "600",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 8,
    color: "#222",
  },
  profileEmail: {
    color: "#777",
    marginTop: 5,
  },
  profileStats: {
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
    marginTop: 30,
    marginBottom: 25,
  },
  stat: {
    alignItems: "center",
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#222",
  },
  statLabel: {
    color: "#777",
    marginTop: 4,
  },
  profileForm: {
    width: "100%",
    marginTop: 10,
  },
  fieldLabel: {
    color: "#333",
    fontWeight: "600",
    marginBottom: 7,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#8B5CF6",
    paddingVertical: 13,
    paddingHorizontal: 30,
    borderRadius: 12,
    gap: 8,
    width: "100%",
    marginTop: 25,
    marginBottom: 20,
  },
  logoutText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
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
  bottomNav: {
    height: 58,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderTopWidth: 0.5,
    borderTopColor: "#eee",
    backgroundColor: "#fff",
  },
  navItem: {
    flex: 1,
    alignItems: "center",
  },

  // Chat styles
  chatContainer: {
    flex: 1,
    backgroundColor: "#fff",
  },
  chatHeader: {
    height: 60,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  chatAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
  },
  chatAvatarPlaceholder: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#A78BFA",
    alignItems: "center",
    justifyContent: "center",
  },
  chatUsername: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#222",
  },
  messageList: {
    flex: 1,
    paddingHorizontal: 12,
  },
  emptyMessages: {
    textAlign: "center",
    color: "#888",
    marginTop: 30,
  },
  messageRow: {
    width: "100%",
    marginVertical: 5,
    flexDirection: "row",
  },
  myMessageRow: {
    justifyContent: "flex-end",
  },
  theirMessageRow: {
    justifyContent: "flex-start",
  },
  messageBubble: {
    maxWidth: "82%",
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 16,
  },
  myBubble: {
    backgroundColor: "#8B5CF6",
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: "#F0EDF5",
    borderBottomLeftRadius: 4,
  },
  messageContent: {
    fontSize: 15,
    color: "#222",
  },
  myMessageContent: {
    color: "#fff",
  },
  messageFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },
  messageTime: {
    fontSize: 10,
    color: "#888",
  },
  myMessageTime: {
    color: "#E9DFFF",
  },
  messageInputRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderTopWidth: 0.5,
    borderTopColor: "#eee",
    gap: 8,
  },
  messageInput: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 10,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  sendButton: {
    width: 45,
    height: 45,
    borderRadius: 23,
    backgroundColor: "#8B5CF6",
    alignItems: "center",
    justifyContent: "center",
  },
  searchPage: {
    flex: 1,
    padding: 16,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 5,
  },
  searchSubtitle: {
    color: "#777",
    marginBottom: 15,
  },
  searchRow: {
    flexDirection: "row",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    paddingHorizontal: 14,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  searchButton: {
    width: 50,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#8B5CF6",
    alignItems: "center",
    justifyContent: "center",
  },
  peopleList: {
    marginTop: 12,
  },
  personRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
    gap: 12,
  },
  personAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  personAvatarPlaceholder: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#A78BFA",
    alignItems: "center",
    justifyContent: "center",
  },
  personInfo: {
    flex: 1,
  },
  personUsername: {
    fontSize: 15,
    fontWeight: "bold",
    color: "#222",
  },
  personBio: {
    fontSize: 12,
    color: "#888",
    marginTop: 3,
  },
});
