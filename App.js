import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";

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

const SUPABASE_URL =
  "https://wbemowosurxlmscwtpyp.supabase.co";

// Asitti Supabase Publishable Key kee isa duraan qabdu galchi.
// Secret key hin fayyadamin; key kee nama biraatti hin ergin.
const SUPABASE_KEY = "sb_publishable_KeVzafiOp_ZiuUfhPBOp_Q_sjew844D";

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY,
  {
    auth: {
      storage: AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  }
);

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [activeTab, setActiveTab] = useState("Home");

  const [profile, setProfile] = useState(null);
  const [username, setUsername] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);

  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [chatList, setChatList] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [typing, setTyping] = useState(false);

  const scrollViewRef = useRef(null);
  const typingChannelRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // AUTH SESSION
  useEffect(() => {
    let mounted = true;

    const initialize = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (mounted) {
        setUser(session?.user ?? null);
        setLoading(false);
      }
    };

    initialize();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (mounted) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // PROFILE
  const loadProfile = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.log("Profile error:", error.message);
      return;
    }

    if (data) {
      setProfile(data);
      setUsername(data.username || "");
      setBio(data.bio || "");
      setAvatarUrl(data.avatar_url || "");
    } else {
      const newProfile = {
        user_id: user.id,
        username: user.email?.split("@")[0] || "user",
        bio: "",
        avatar_url: "",
      };

      const { data: created, error: createError } =
        await supabase
          .from("profiles")
          .insert(newProfile)
          .select()
          .single();

      if (!createError && created) {
        setProfile(created);
        setUsername(created.username);
      }
    }
  }, [user]);

  useEffect(() => {
    if (user) loadProfile();
  }, [user, loadProfile]);

  // PROFILE PHOTO
  const chooseProfilePhoto = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission required",
          "Please allow photo library access."
        );
        return;
      }

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.8,
        });

      if (result.canceled) return;

      setBusy(true);

      const image = result.assets[0];
      const response = await fetch(image.uri);
      const blob = await response.blob();

      const fileName =
        `${user.id}/${Date.now()}.jpg`;

      const { error: uploadError } =
        await supabase.storage
          .from("profile-photos")
          .upload(fileName, blob, {
            contentType: "image/jpeg",
            upsert: true,
          });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(fileName);

      const publicUrl = data.publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setAvatarUrl(publicUrl);

      Alert.alert("Success", "Profile photo updated.");
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setBusy(false);
    }
  };

  // SAVE PROFILE
  const saveProfile = async () => {
    if (!user) return;

    setBusy(true);

    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          user_id: user.id,
          username: username.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl,
        },
        { onConflict: "user_id" }
      )
      .select()
      .single();

    setBusy(false);

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    setProfile(data);
    Alert.alert("Success", "Profile saved.");
  };

  // SIGN UP / LOGIN
  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Error", "Enter email and password.");
      return;
    }

    setBusy(true);

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        Alert.alert(
          "Check your email",
          "Please verify your email before logging in."
        );
      } else {
        const { error } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

        if (error) throw error;
      }
    } catch (error) {
      Alert.alert("Authentication error", error.message);
    } finally {
      setBusy(false);
    }
  };

  // LOGOUT
  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            await supabase.auth.signOut();

            setUser(null);
            setProfile(null);
            setSelectedChat(null);
            setMessages([]);
            setChatList([]);
            setSearchResults([]);
            setUnreadCount(0);
            setPassword("");
            setEmail("");
            setActiveTab("Home");
          },
        },
      ]
    );
  };
    // SEARCH PEOPLE
  const searchPeople = async () => {
    const term = searchText.trim();

    if (!term || !user) {
      setSearchResults([]);
      return;
    }

    setSearching(true);

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .ilike("username", `%${term}%`)
      .neq("user_id", user.id)
      .limit(30);

    setSearching(false);

    if (error) {
      Alert.alert("Search error", error.message);
      return;
    }

    setSearchResults(data || []);
  };

  // LOAD CHAT LIST
  const loadChatList = useCallback(async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(
        `sender_id.eq.${user.id},receiver_id.eq.${user.id}`
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.log("Chat list error:", error.message);
      return;
    }

    const latestByPerson = new Map();

    (data || []).forEach((message) => {
      const otherId =
        message.sender_id === user.id
          ? message.receiver_id
          : message.sender_id;

      if (!latestByPerson.has(otherId)) {
        latestByPerson.set(otherId, message);
      }
    });

    const otherIds = [...latestByPerson.keys()];

    if (otherIds.length === 0) {
      setChatList([]);
      setUnreadCount(0);
      return;
    }

    const { data: people, error: peopleError } =
      await supabase
        .from("profiles")
        .select("*")
        .in("user_id", otherIds);

    if (peopleError) {
      console.log("People error:", peopleError.message);
      return;
    }

    const list = otherIds.map((id) => {
      const lastMessage = latestByPerson.get(id);
      const person = (people || []).find(
        (p) => p.user_id === id
      );

      const unread = (data || []).filter(
        (m) =>
          m.sender_id === id &&
          m.receiver_id === user.id &&
          !m.is_read
      ).length;

      return {
        user_id: id,
        username: person?.username || "User",
        avatar_url: person?.avatar_url || "",
        lastMessage,
        unread,
      };
    });

    setChatList(list);

    const totalUnread = list.reduce(
      (sum, item) => sum + item.unread,
      0
    );

    setUnreadCount(totalUnread);
  }, [user]);

  // LOAD MESSAGES
  const loadMessages = useCallback(async () => {
    if (!user || !selectedChat) return;

    setLoadingMessages(true);

    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .or(
        `and(sender_id.eq.${user.id},receiver_id.eq.${selectedChat.user_id}),and(sender_id.eq.${selectedChat.user_id},receiver_id.eq.${user.id})`
      )
      .order("created_at", { ascending: true });

    setLoadingMessages(false);

    if (error) {
      console.log("Messages error:", error.message);
      return;
    }

    setMessages(data || []);

    const unreadIds = (data || [])
      .filter(
        (m) =>
          m.receiver_id === user.id &&
          !m.is_read
      )
      .map((m) => m.id);

    if (unreadIds.length > 0) {
      await supabase
        .from("messages")
        .update({
          is_read: true,
          read_at: new Date().toISOString(),
        })
        .in("id", unreadIds);

      loadChatList();
    }

    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({
        animated: true,
      });
    }, 200);
  }, [user, selectedChat, loadChatList]);

  // OPEN CHAT
  const openChat = async (person) => {
    setSelectedChat(person);
    setMessages([]);
    setTyping(false);
    setActiveTab("Messages");
  };

  // SEND MESSAGE
  const sendMessage = async () => {
    const content = messageText.trim();

    if (!content || !user || !selectedChat) return;

    setSendingMessage(true);

    const { error } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        receiver_id: selectedChat.user_id,
        content,
        is_read: false,
      });

    setSendingMessage(false);

    if (error) {
      Alert.alert("Message error", error.message);
      return;
    }

    setMessageText("");

    await loadMessages();
    await loadChatList();
  };

  // TYPING INDICATOR
  const setupTypingChannel = useCallback(() => {
    if (!user || !selectedChat) return;

    if (typingChannelRef.current) {
      supabase.removeChannel(typingChannelRef.current);
      typingChannelRef.current = null;
    }

    const channel = supabase.channel(
      `typing-${[user.id, selectedChat.user_id].sort().join("-")}`,
      {
        config: {
          broadcast: {
            self: false,
          },
        },
      }
    );

    channel
      .on(
        "broadcast",
        { event: "typing" },
        ({ payload }) => {
          if (payload?.user_id === selectedChat.user_id) {
            setTyping(!!payload.typing);
          }
        }
      )
      .subscribe();

    typingChannelRef.current = channel;
  }, [user, selectedChat]);

  useEffect(() => {
    setupTypingChannel();

    return () => {
      if (typingChannelRef.current) {
        supabase.removeChannel(typingChannelRef.current);
        typingChannelRef.current = null;
      }

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [setupTypingChannel]);

  const sendTyping = async (isTyping) => {
    const channel = typingChannelRef.current;

    if (!channel || !user) return;

    await channel.send({
      type: "broadcast",
      event: "typing",
      payload: {
        user_id: user.id,
        typing: isTyping,
      },
    });
  };

  const handleMessageChange = (value) => {
    setMessageText(value);

    sendTyping(true);

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      sendTyping(false);
    }, 1800);
  };

  // REFRESH CHAT AND MESSAGES
  useEffect(() => {
    if (!user) return;

    loadChatList();

    const interval = setInterval(() => {
      loadChatList();
    }, 6000);

    return () => clearInterval(interval);
  }, [user, loadChatList]);
    // AUTH SCREEN
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#6C4DFF" />
        <Text style={styles.muted}>Loading Orogram...</Text>
      </View>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar style="dark" />
        <View style={styles.authContainer}>
          <Text style={styles.logo}>Orogram</Text>
          <Text style={styles.subtitle}>
            Connect with the world.
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <TextInput
            style={styles.input}
            placeholder="Password"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={handleAuth}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>
                {isSignUp ? "Create Account" : "Login"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setIsSignUp(!isSignUp)}
          >
            <Text style={styles.switchText}>
              {isSignUp
                ? "Already have an account? Login"
                : "Don't have an account? Sign up"}
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // CHAT SCREEN
  const renderChat = () => {
    if (selectedChat) {
      return (
        <KeyboardAvoidingView
          style={styles.chatScreen}
          behavior={
            Platform.OS === "ios" ? "padding" : "height"
          }
          keyboardVerticalOffset={
            Platform.OS === "ios" ? 85 : 25
          }
        >
          <View style={styles.chatHeader}>
            <TouchableOpacity
              onPress={() => {
                setSelectedChat(null);
                setMessages([]);
                setTyping(false);
              }}
            >
              <Ionicons
                name="arrow-back"
                size={25}
                color="#222"
              />
            </TouchableOpacity>

            <View style={styles.chatAvatar}>
              {selectedChat.avatar_url ? (
                <Image
                  source={{ uri: selectedChat.avatar_url }}
                  style={styles.avatarImage}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={22}
                  color="#777"
                />
              )}
            </View>

            <View style={{ flex: 1 }}>
              <Text style={styles.chatName}>
                {selectedChat.username}
              </Text>
              <Text style={styles.muted}>
                {typing ? "Typing..." : "Orogram"}
              </Text>
            </View>
          </View>

          {loadingMessages && messages.length === 0 ? (
            <ActivityIndicator
              style={{ marginTop: 20 }}
              color="#6C4DFF"
            />
          ) : (
            <ScrollView
              ref={scrollViewRef}
              style={styles.messagesScroll}
              contentContainerStyle={{
                padding: 15,
                paddingBottom: 25,
              }}
              keyboardShouldPersistTaps="handled"
              onContentSizeChange={() =>
                scrollViewRef.current?.scrollToEnd({
                  animated: true,
                })
              }
            >
              {messages.map((message) => {
                const mine =
                  message.sender_id === user.id;

                return (
                  <View
                    key={message.id}
                    style={[
                      styles.messageRow,
                      mine
                        ? styles.myMessageRow
                        : styles.theirMessageRow,
                    ]}
                  >
                    <View
                      style={[
                        styles.messageBubble,
                        mine
                          ? styles.myBubble
                          : styles.theirBubble,
                      ]}
                    >
                      <Text
                        style={[
                          styles.messageText,
                          mine && { color: "#fff" },
                        ]}
                      >
                        {message.content}
                      </Text>

                      <Text
                        style={[
                          styles.messageTime,
                          mine && { color: "#E6E0FF" },
                        ]}
                      >
                        {new Date(
                          message.created_at
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </ScrollView>
          )}

          <View style={styles.messageInputArea}>
            <TextInput
              style={styles.messageInput}
              placeholder="Write a message..."
              placeholderTextColor="#999"
              value={messageText}
              onChangeText={handleMessageChange}
              multiline
              onBlur={() => sendTyping(false)}
            />

            <TouchableOpacity
              style={styles.sendButton}
              onPress={sendMessage}
              disabled={sendingMessage}
            >
              {sendingMessage ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons
                  name="send"
                  size={21}
                  color="#fff"
                />
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      );
    }

    return (
      <View style={styles.flex}>
        <Text style={styles.sectionTitle}>Messages</Text>

        <View style={styles.searchBox}>
          <Ionicons
            name="search"
            size={20}
            color="#888"
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search people..."
            value={searchText}
            onChangeText={setSearchText}
            onSubmitEditing={searchPeople}
          />
          <TouchableOpacity onPress={searchPeople}>
            <Text style={styles.searchButtonText}>
              Search
            </Text>
          </TouchableOpacity>
        </View>

        {searching && (
          <ActivityIndicator color="#6C4DFF" />
        )}

        {searchResults.map((person) => (
          <TouchableOpacity
            key={person.user_id}
            style={styles.personRow}
            onPress={() => openChat(person)}
          >
            <View style={styles.chatAvatar}>
              {person.avatar_url ? (
                <Image
                  source={{ uri: person.avatar_url }}
                  style={styles.avatarImage}
                />
              ) : (
                <Ionicons
                  name="person"
                  size={22}
                  color="#777"
                />
              )}
            </View>
            <Text style={styles.personName}>
              {person.username}
            </Text>
            <Ionicons
              name="chatbubble-outline"
              size={21}
              color="#6C4DFF"
            />
          </TouchableOpacity>
        ))}

        <Text style={styles.sectionTitle}>
          Recent conversations
        </Text>

        <ScrollView>
          {chatList.map((person) => (
            <TouchableOpacity
              key={person.user_id}
              style={styles.personRow}
              onPress={() => openChat(person)}
            >
              <View style={styles.chatAvatar}>
                {person.avatar_url ? (
                  <Image
                    source={{ uri: person.avatar_url }}
                    style={styles.avatarImage}
                  />
                ) : (
                  <Ionicons
                    name="person"
                    size={22}
                    color="#777"
                  />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.personName}>
                  {person.username}
                </Text>
                <Text
                  style={styles.muted}
                  numberOfLines={1}
                >
                  {person.lastMessage?.content ||
                    "Start chatting"}
                </Text>
              </View>

              {person.unread > 0 && (
                <View style={styles.unreadBadge}>
                  <Text style={styles.unreadText}>
                    {person.unread}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}

          {chatList.length === 0 && (
            <Text style={styles.emptyText}>
              No conversations yet.
            </Text>
          )}
        </ScrollView>
      </View>
    );
  };

  // PROFILE SCREEN
  const renderProfile = () => (
    <ScrollView style={styles.flex}>
      <Text style={styles.sectionTitle}>My Profile</Text>

      <TouchableOpacity
        style={styles.profilePhotoContainer}
        onPress={chooseProfilePhoto}
      >
        {avatarUrl ? (
          <Image
            source={{ uri: avatarUrl }}
            style={styles.profilePhoto}
          />
        ) : (
          <View style={styles.profilePhotoPlaceholder}>
            <Ionicons
              name="camera"
              size={35}
              color="#777"
            />
          </View>
        )}
        <Text style={styles.photoHint}>
          Change profile photo
        </Text>
      </TouchableOpacity>

      <Text style={styles.fieldLabel}>Username</Text>
      <TextInput
        style={styles.input}
        value={username}
        onChangeText={setUsername}
        placeholder="Username"
      />

      <Text style={styles.fieldLabel}>Bio</Text>
      <TextInput
        style={[styles.input, styles.bioInput]}
        value={bio}
        onChangeText={setBio}
        placeholder="Write something about yourself"
        multiline
      />

      <TouchableOpacity
        style={styles.primaryButton}
        onPress={saveProfile}
        disabled={busy}
      >
        <Text style={styles.buttonText}>
          Save Profile
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
      >
        <Ionicons
          name="log-out-outline"
          size={20}
          color="#D33"
        />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // HOME SCREEN
  const renderHome = () => (
    <View style={styles.center}>
      <Text style={styles.logo}>Orogram</Text>
      <Text style={styles.subtitle}>
        Welcome to your global community.
      </Text>
      <Text style={styles.muted}>
        Your posts and stories are coming soon.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.topHeader}>
        <Text style={styles.headerLogo}>Orogram</Text>

        <TouchableOpacity
          onPress={() => setActiveTab("Notifications")}
          style={styles.notificationButton}
        >
          <Ionicons
            name="heart-outline"
            size={27}
            color="#222"
          />

          {unreadCount > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.unreadText}>
                {unreadCount > 99 ? "99+" : unreadCount}
              </Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {activeTab === "Home" && renderHome()}

        {activeTab === "Messages" && renderChat()}

        {activeTab === "Profile" && renderProfile()}

        {activeTab === "Notifications" && (
          <View style={styles.center}>
            <Ionicons
              name="notifications-outline"
              size={45}
              color="#6C4DFF"
            />
            <Text style={styles.sectionTitle}>
              Notifications
            </Text>
            <Text style={styles.muted}>
              Notifications are coming soon.
            </Text>
          </View>
        )}
      </View>

      <View style={styles.bottomNav}>
        {[
          { name: "Home", icon: "home-outline" },
          { name: "Messages", icon: "chatbubbles-outline" },
          { name: "Profile", icon: "person-outline" },
        ].map((item) => (
          <TouchableOpacity
            key={item.name}
            style={styles.navItem}
            onPress={() => {
              setSelectedChat(null);
              setActiveTab(item.name);
            }}
          >
            <View>
              <Ionicons
                name={item.icon}
                size={25}
                color={
                  activeTab === item.name
                    ? "#6C4DFF"
                    : "#888"
                }
              />

              {item.name === "Messages" &&
                unreadCount > 0 && (
                  <View style={styles.navBadge}>
                    <Text style={styles.unreadText}>
                      {unreadCount > 99
                        ? "99+"
                        : unreadCount}
                    </Text>
                  </View>
                )}
            </View>

            <Text
              style={[
                styles.navLabel,
                activeTab === item.name &&
                  styles.activeNavLabel,
              ]}
            >
              {item.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  flex: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  authContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
  },
  logo: {
    fontSize: 38,
    fontWeight: "bold",
    color: "#6C4DFF",
    textAlign: "center",
    marginBottom: 10,
  },
  headerLogo: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#6C4DFF",
  },
  subtitle: {
    fontSize: 16,
    color: "#777",
    textAlign: "center",
    marginBottom: 25,
  },
  muted: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E5E5",
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    marginBottom: 15,
    color: "#222",
    backgroundColor: "#FAFAFA",
  },
  primaryButton: {
    backgroundColor: "#6C4DFF",
    borderRadius: 12,
    padding: 15,
    alignItems: "center",
    marginTop: 5,
    marginBottom: 15,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "bold",
  },
  switchText: {
    color: "#6C4DFF",
    textAlign: "center",
    marginTop: 15,
  },
  topHeader: {
    height: 58,
    paddingHorizontal: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  notificationButton: {
    padding: 7,
  },
  notificationBadge: {
    position: "absolute",
    right: 0,
    top: 0,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#E53935",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  content: {
    flex: 1,
  },
  bottomNav: {
    height: 62,
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  navItem: {
    alignItems: "center",
    justifyContent: "center",
    minWidth: 65,
  },
  navLabel: {
    fontSize: 11,
    color: "#888",
    marginTop: 3,
  },
  activeNavLabel: {
    color: "#6C4DFF",
    fontWeight: "bold",
  },
  navBadge: {
    position: "absolute",
    top: -5,
    right: -10,
    backgroundColor: "#E53935",
    borderRadius: 10,
    minWidth: 17,
    height: 17,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  unreadBadge: {
    backgroundColor: "#6C4DFF",
    borderRadius: 12,
    minWidth: 23,
    height: 23,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 5,
  },
  unreadText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "bold",
  },
  sectionTitle: {
    fontSize: 21,
    fontWeight: "bold",
    color: "#222",
    margin: 17,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    marginHorizontal: 15,
    marginBottom: 12,
    paddingHorizontal: 12,
    backgroundColor: "#F4F4F4",
    borderRadius: 12,
  },
  searchInput: {
    flex: 1,
    padding: 12,
    fontSize: 14,
    color: "#222",
  },
  searchButtonText: {
    color: "#6C4DFF",
    fontWeight: "bold",
  },
  personRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 13,
    marginHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#F2F2F2",
    gap: 12,
  },
  personName: {
    fontSize: 15,
    fontWeight: "600",
    color: "#222",
    flex: 1,
  },
  chatAvatar: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#EEEEF5",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
    borderRadius: 22,
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    marginTop: 25,
  },
  chatScreen: {
    flex: 1,
    backgroundColor: "#FAFAFC",
  },
  chatHeader: {
    height: 65,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#EEEEEE",
  },
  chatName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#222",
  },
  messagesScroll: {
    flex: 1,
  },
  messageRow: {
    width: "100%",
    marginBottom: 10,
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
    backgroundColor: "#6C4DFF",
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: "#EAEAF0",
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    color: "#222",
  },
  messageTime: {
    fontSize: 10,
    color: "#777",
    textAlign: "right",
    marginTop: 5,
  },
  messageInputArea: {
    flexDirection: "row",
    alignItems: "flex-end",
    padding: 10,
    backgroundColor: "#FFFFFF",
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    gap: 8,
  },
  messageInput: {
    flex: 1,
    maxHeight: 110,
    minHeight: 43,
    borderRadius: 22,
    backgroundColor: "#F1F1F5",
    paddingHorizontal: 15,
    paddingVertical: 11,
    fontSize: 15,
    color: "#222",
  },
  sendButton: {
    width: 43,
    height: 43,
    borderRadius: 22,
    backgroundColor: "#6C4DFF",
    justifyContent: "center",
    alignItems: "center",
  },
  profilePhotoContainer: {
    alignItems: "center",
    marginVertical: 15,
  },
  profilePhoto: {
    width: 105,
    height: 105,
    borderRadius: 55,
  },
  profilePhotoPlaceholder: {
    width: 105,
    height: 105,
    borderRadius: 55,
    backgroundColor: "#EEEEF5",
    justifyContent: "center",
    alignItems: "center",
  },
  photoHint: {
    color: "#6C4DFF",
    marginTop: 8,
  },
  fieldLabel: {
    marginHorizontal: 17,
    marginBottom: 7,
    fontWeight: "600",
    color: "#444",
  },
  bioInput: {
    minHeight: 90,
    textAlignVertical: "top",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 15,
    margin: 15,
    borderWidth: 1,
    borderColor: "#F0CACA",
    borderRadius: 12,
  },
  logoutText: {
    color: "#D33",
    fontWeight: "bold",
  },
});

  useEffect(() => {
    if (!user || !selectedChat) return;

    loadMessages();

    const interval = setInterval(() => {
      loadMessages();
    }, 3500);

    return () => clearInterval(interval);
  }, [user, selectedChat, loadMessages]);
  
