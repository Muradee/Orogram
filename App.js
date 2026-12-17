
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, SafeAreaView, Alert
} from 'react-native';

export default function App() {
  const [screen, setScreen] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');

  const login = () => {
    if (!email || !password) {
      Alert.alert('Orogram', 'Please fill in all fields.');
      return;
    }
    setScreen('home');
  };

  const signup = () => {
    if (!username || !email || !password) {
      Alert.alert('Orogram', 'Please fill in all fields.');
      return;
    }
    setScreen('home');
  };

  if (screen === 'home') {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.logo}>Orogram 🌍</Text>
        <Text style={styles.welcome}>
          Welcome, {username || 'User'}!
        </Text>
        <Text style={styles.subtitle}>
          Connect with the world.
        </Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => setScreen('login')}
        >
          <Text style={styles.buttonText}>Log Out</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.form}>
        <Text style={styles.logo}>Orogram</Text>
        <Text style={styles.subtitle}>
          Connect with the world 🌍
        </Text>

        <Text style={styles.heading}>
          {screen === 'login' ? 'Welcome Back!' : 'Create Account'}
        </Text>

        {screen === 'signup' && (
          <TextInput
            style={styles.input}
            placeholder="Username"
            value={username}
            onChangeText={setUsername}
          />
        )}

        <TextInput
          style={styles.input}
          placeholder="Email address"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={screen === 'login' ? login : signup}
        >
          <Text style={styles.buttonText}>
            {screen === 'login' ? 'Log In' : 'Sign Up'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setScreen(
            screen === 'login' ? 'signup' : 'login'
          )}
        >
          <Text style={styles.link}>
            {screen === 'login'
              ? "Don't have an account? Sign Up"
              : 'Already have an account? Log In'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
    padding: 24,
  },
  form: {
    width: '100%',
  },
  logo: {
    fontSize: 38,
    fontWeight: 'bold',
    color: '#7138C8',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    color: '#777',
    marginBottom: 35,
  },
  heading: {
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#7138C8',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: 'bold',
  },
  link: {
    textAlign: 'center',
    color: '#7138C8',
    marginTop: 22,
    fontWeight: '600',
  },
  welcome: {
    fontSize: 25,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 40,
  },
});
