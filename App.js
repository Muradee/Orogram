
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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { StatusBar } from "expo-status-bar";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://wbemowosurxlmscwtpyp.supabase.co";

// Publishable Key kee asitti galchi.
// Secret Key hin galchin.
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

  useEffect(() => {
    supabase.auth.getSession().then(({ data, error }) => {
      if (!error) setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load profile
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
        Alert.alert("Profile error", error.message);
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

  // Choose photo and upload to Supabase Storage
  const chooseProfilePhoto = async () => {
    if (!user) return;

    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Permission",
          "Suuraa galeriin filachuuf hayyama bilbila kee kenni."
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

      const { error: uploadError } = await supabase.storage
        .from("profile-photos")
        .upload(filePath, fileData, {
          contentType: asset.mimeType || "image/jpeg",
          upsert: true,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("profile-photos")
        .getPublicUrl(filePath);

      setAvatarUrl(data.publicUrl);

      Alert.alert(
        "Milkaa'e!",
        "Suuraan kee upload ta'eera. Amma Save Profile tuqi."
      );
    } catch (error) {
      Alert.alert("Photo error", error.message);
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Sign Up and Login
  const handleAuth = async () => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Alert.alert("Odeeffannoo", "Email fi password guuti.");
      return;
    }

    if (password.length < 6) {
      Alert.alert(
        "Password",
        "Password yoo xiqqaate qubee 6 qabaachuu qaba."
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
          Alert.alert("Baga nagaan dhuftan!", "Account keessan uumameera.");
        } else {
          Alert.alert(
            "Email mirkaneessaa",
            "Email keessan baniitii linkii mirkaneessaa tuqaa. Sana booda Login godhaa."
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
      Alert.alert("Dogoggora", error.message);
    } finally {
      setBusy(false);
    }
  };

  // Logout
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      Alert.alert("Dogoggora", error.message);
    } else {
      setUser(null);
      setActiveTab("home");
      setPassword("");
    }
  };

  // Save profile
  const saveProfile = async () => {
    const cleanUsername = username.trim();

    if (!cleanUsername) {
      Alert.alert("Username", "Username kee galchi.");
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

      Alert.alert("Milkaa'e!", "Profile kee save ta'eera.");
    } catch (error) {
      Alert.alert("Profile error", error.message);
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color="#8B5CF6" />
        <Text style={styles.loadingText}>Orogram banamaa jira...</Text>
      </SafeAreaView>
    );
  }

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
              ? "Orogram irratti account haaraa bani."
              : "Orogram account keetti seeni."}
          </Text>

          <TextInput
            style={styles.input}
            placeholder="Email address"
            placeholderTextColor="#999"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TextInput
            style={styles.input}
            placeholder="Password (at least 6 characters)"
            placeholderTextColor="#999"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          <TouchableOpacity
            style={[styles.authButton, busy && styles.disabledButton]}
            onPress={handleAuth}
            disabled={busy}
          >
            {busy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.authButtonText}>
                {isSignUp ? "Sign Up" : "Login"}
              </Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.switchButton}
            onPress={() => setIsSignUp(!isSignUp)}
            disabled={busy}
          >
            <Text style={styles.switchText}>
              {isSignUp
                ? "Already have an account? Login"
                : "Don't have an account? Sign Up"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.logo}>Orogram</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => setActiveTab("create")}>
            <Ionicons name="add-circle-outline" size={27} color="#222" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab("notifications")}>
            <Ionicons name="heart-outline" size={27} color="#222" />
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setActiveTab("messages")}>
            <Ionicons name="paper-plane-outline" size={27} color="#222" />
          </TouchableOpacity>
        </View>
      </View>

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
                <Ionicons name="ellipsis-horizontal" size={22} color="#333" />
              </View>

              <View style={styles.postImage}>
                <Ionicons name="image-outline" size={65} color="#B9A2F5" />
                <Text style={styles.imagePlaceholder}>
                  Your post appears here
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
      ) : activeTab === "profile" ? (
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
                placeholderTextColor="#999"
                value={username}
                onChangeText={setUsername}
                autoCapitalize="none"
              />

              <Text style={styles.fieldLabel}>Bio</Text>
              <TextInput
                style={[styles.input, styles.bioInput]}
                placeholder="Tell people about yourself..."
                placeholderTextColor="#999"
                value={bio}
                onChangeText={setBio}
                multiline
                maxLength={150}
              />

              <TouchableOpacity
                style={[
                  styles.authButton,
                  (savingProfile || uploadingPhoto) && styles.disabledButton,
                ]}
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

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </ScrollView>
      ) : (
        <View style={styles.otherPage}>
          <Ionicons name="construct-outline" size={55} color="#8B5CF6" />
          <Text style={styles.otherPageText}>Coming Soon</Text>
        </View>
      )}

      <View style={styles.bottomNav}>
        {[
          ["home", "home-outline"],
          ["search", "search-outline"],
          ["create", "add-circle-outline"],
          ["reels", "videocam-outline"],
          ["profile", "person-circle-outline"],
        ].map(([tab, icon]) => (
          <TouchableOpacity
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={styles.navItem}
          >
            <Ionicons
              name={activeTab === tab ? icon.replace("-outline", "") : icon}
              size={27}
              color={activeTab === tab ? "#8B5CF6" : "#555"}
            />
          </TouchableOpacity>
        ))}
      </View>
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
  disabledButton: {
    opacity: 0.6,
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
});
