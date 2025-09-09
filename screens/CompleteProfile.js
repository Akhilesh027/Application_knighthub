// CompleteProfileScreen.js
import React, { useState } from "react";
import { 
  SafeAreaView, View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "http://192.168.0.100:5000";

const CompleteProfileScreen = ({ navigation }) => {
  const [gender, setGender] = useState("");
  const [size, setSize] = useState("");
  const [footwearSize, setFootwearSize] = useState("");
  const [stylePreferences, setStylePreferences] = useState("");
  const [colorPreferences, setColorPreferences] = useState("");
  const [address, setAddress] = useState("");

  const handleSaveProfile = async () => {
    if (!gender || !size || !footwearSize || !address) {
      Alert.alert("Error", "Please fill required fields");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("authToken");
      const res = await fetch(`${API_BASE}/api/user/complete-profile`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          gender,
          size,
          footwearSize,
          stylePreferences,
          colorPreferences,
          address,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        Alert.alert("Success", "Profile updated successfully");
        navigation.replace("MainTabs");
      } else {
        Alert.alert("Error", data.message || "Failed to save profile");
      }
    } catch (err) {
      console.error(err);
      Alert.alert("Error", "Server error");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Complete Your Profile</Text>

        <TextInput
          placeholder="Gender (Male/Female/Other)"
          value={gender}
          onChangeText={setGender}
          style={styles.input}
        />
        <TextInput
          placeholder="Clothing Size (S/M/L/XL)"
          value={size}
          onChangeText={setSize}
          style={styles.input}
        />
        <TextInput
          placeholder="Footwear Size"
          value={footwearSize}
          onChangeText={setFootwearSize}
          style={styles.input}
        />
        <TextInput
          placeholder="Style Preferences (casual, ethnic, sporty...)"
          value={stylePreferences}
          onChangeText={setStylePreferences}
          style={styles.input}
        />
        <TextInput
          placeholder="Favorite Colors (comma separated)"
          value={colorPreferences}
          onChangeText={setColorPreferences}
          style={styles.input}
        />
        <TextInput
          placeholder="Address"
          value={address}
          onChangeText={setAddress}
          multiline
          style={[styles.input, { height: 100, textAlignVertical: "top" }]}
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSaveProfile}>
          <Text style={styles.saveText}>Save Profile</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#eafcff" },
  container: { padding: 20 },
  title: { fontSize: 22, fontWeight: "600", marginBottom: 20, textAlign: "center" },
  input: {
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  saveButton: {
    backgroundColor: "#14213d",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "600" },
});

export default CompleteProfileScreen;
