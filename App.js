// App.js
import React, { useEffect, useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Platform,
  View,
} from "react-native";

import AppNavigation from "./screens/AppNavigation.js";
import { CartProvider } from './screens/CartContext.js';
export default function App() {
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = await AsyncStorage.getItem("authToken");
        setIsLoggedIn(!!token);
      } catch (e) {
        console.error("Error reading auth token:", e);
      } finally {
        setLoading(false);
      }
    }
    checkAuth();
  }, []);

  if (loading) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center", alignItems: "center"}}>
        <ActivityIndicator size="large" color="#000" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        paddingTop: Platform.OS === "android" ? StatusBar.currentHeight : 0,
        backgroundColor: "#eafcff",
        margin:0,
      }}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
       <CartProvider>
      <NavigationContainer>
        <AppNavigation isLoggedIn={isLoggedIn} />
      </NavigationContainer>
      </CartProvider>
    </SafeAreaView>
  );
}
