// LoginScreen.js
import React, { useState, useEffect } from "react";
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation } from "@react-navigation/native";

const API_BASE = "http://192.168.0.100:5000";

WebBrowser.maybeCompleteAuthSession();

const LoginScreen = () => {
  const navigation = useNavigation();

  // Form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Loading state
  const [loading, setLoading] = useState(false);

  // 🔑 Google Auth
  const [request, response, promptAsync] = Google.useAuthRequest({
  expoClientId: "761086051850-6qr4p6gpi6hn506pt8ejuq83di341hur.apps.googleusercontent.com",

    iosClientId: "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com",
    androidClientId: "YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com",
    webClientId: "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com",

});


  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;
      if (authentication?.accessToken) {
        handleGoogleLogin(authentication.accessToken);
      }
    }
  }, [response]);

  // Save token + user and redirect
  const saveUserAndNavigate = async (token, user) => {
    await AsyncStorage.setItem("authToken", token);
    await AsyncStorage.setItem("userData", JSON.stringify(user));
    navigation.replace("MainTabs");
  };

  // Google login handler
  const handleGoogleLogin = async (token) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/user/google-login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        await saveUserAndNavigate(data.token, data.user);
      } else {
        Alert.alert("Error", data.message || "Google login failed");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Google login error");
    } finally {
      setLoading(false);
    }
  };

  // Email + Password login
 const handleLogin = async () => {
  if (!email || !password) {
    return Alert.alert("Error", "Please enter both email and password");
  }

  // Simple email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return Alert.alert("Error", "Enter a valid email address");
  }

  setLoading(true);
  try {
    const res = await fetch(`${API_BASE}/api/user/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password: password.trim(),
      }),
    });

    const data = await res.json();
    console.log("🔑 Login response:", data);

    if (res.ok && data.success && data.token && data.user) {
      // Save token + user details
      await AsyncStorage.setItem("authToken", data.token);
      await AsyncStorage.setItem("userData", JSON.stringify(data.user));
      await AsyncStorage.setItem("userId", data.user.id);

      // Navigate to MainTabs
      navigation.reset({
        index: 0,
        routes: [{ name: "MainTabs" }],
      });
    } else {
      Alert.alert("Login Failed", data.message || "Invalid credentials");
    }
  } catch (err) {
    console.error("❌ Login error:", err);
    Alert.alert("Error", "Unable to login. Please try again later.");
  } finally {
    setLoading(false);
  }
};


  // OTP send
  const sendOtp = async () => {
    if (!phone) return Alert.alert("Error", "Enter phone number");

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phone}` }),
      });
      const data = await res.json();

      if (res.ok) {
        setOtpSent(true);
        Alert.alert("Success", "OTP sent successfully");
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      Alert.alert("Error", "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // OTP verify
  const verifyOtp = async () => {
    if (!otp) return Alert.alert("Error", "Enter OTP");

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phone}`, otp }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        await saveUserAndNavigate(data.token, data.user);
      } else {
        Alert.alert("Error", data.message);
      }
    } catch (err) {
      Alert.alert("Error", "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Image
          source={{ uri: "https://via.placeholder.com/150/14213d/FFFFFF?text=Logo" }}
          style={styles.logo}
        />
        <Text style={styles.title}>Welcome Back</Text>

        {/* Google Login */}
        <TouchableOpacity
          style={styles.googleButton}
          disabled={!request || loading}
          onPress={() => promptAsync()}
        >
          <MaterialIcons name="login" size={20} color="#fff" />
          <Text style={styles.googleText}>Continue with Google</Text>
        </TouchableOpacity>

        <Text style={styles.divider}>OR</Text>

        {/* Email Login */}
        <TextInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <View style={styles.passwordRow}>
          <TextInput
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            style={[styles.input, { flex: 1 }]}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialIcons name={showPassword ? "visibility" : "visibility-off"} size={20} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.loginButton} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.loginText}>Login</Text>}
        </TouchableOpacity>

        <Text style={styles.divider}>OR</Text>

        {/* OTP Login */}
        {!otpSent ? (
          <>
            <TextInput
              placeholder="Phone number"
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
            />
            <TouchableOpacity style={styles.otpButton} onPress={sendOtp} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.otpText}>Send OTP</Text>}
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TextInput
              placeholder="Enter OTP"
              keyboardType="numeric"
              value={otp}
              onChangeText={setOtp}
              style={styles.input}
            />
            <TouchableOpacity style={styles.otpButton} onPress={verifyOtp} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.otpText}>Verify OTP</Text>}
            </TouchableOpacity>
          </>
        )}

        {/* Register */}
        <TouchableOpacity onPress={() => navigation.navigate("Register")}>
          <Text style={styles.registerText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#eafcff" },
  container: { flex: 1, padding: 20, justifyContent: "center" },
  logo: { width: 100, height: 100, alignSelf: "center", marginBottom: 20 },
  title: { fontSize: 22, textAlign: "center", marginBottom: 20, fontWeight: "600" },
  input: { backgroundColor: "#f8f9fa", borderRadius: 8, padding: 12, marginVertical: 8 },
  passwordRow: { flexDirection: "row", alignItems: "center" },
  loginButton: { backgroundColor: "#14213d", padding: 15, borderRadius: 10, marginTop: 10 },
  loginText: { color: "#fff", textAlign: "center", fontWeight: "600" },
  googleButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#db4437",
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
  },
  googleText: { color: "#fff", marginLeft: 10, fontWeight: "600" },
  otpButton: { backgroundColor: "#28a745", padding: 12, borderRadius: 10, marginTop: 10 },
  otpText: { color: "#fff", textAlign: "center", fontWeight: "600" },
  divider: { marginVertical: 10, textAlign: "center", color: "#555" },
  registerText: { color: "#14213d", marginTop: 15, textAlign: "center" },
});

export default LoginScreen;
