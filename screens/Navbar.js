import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import logo from '../images/logo.png'
const Navbar = ({ openCart }) => {
  const navigation = useNavigation();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const fetchCartCount = async () => {
      try {
        const userId = await AsyncStorage.getItem("userId");
        if (!userId) {
          console.log("No user ID found");
          return;
        }

        const res = await axios.get(`http://192.168.0.100:5000/api/cart/${userId}`);
        console.log("Full API response:", res.data);
        
        // The API returns an object with a cartItems property
        const cartItems = res.data.cartItems;
        console.log("Cart items:", cartItems);

        if (Array.isArray(cartItems)) {
          setCartCount(cartItems.length);
        } else {
          console.log("Cart items is not an array");
          setCartCount(0);
        }
      } catch (error) {
        console.error("Error fetching cart:", error);
        Alert.alert("Error", "Could not fetch cart items");
        setCartCount(0);
      }
    };

    fetchCartCount();
    
    // Set up a refresh interval (every 10 seconds) to keep cart count updated
    const intervalId = setInterval(fetchCartCount, 10000);
    
    // Clean up the interval when component unmounts
    return () => clearInterval(intervalId);
  }, []);

  const handleProfilePress = async () => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      navigation.navigate(token ? "Account" : "Login");
    } catch (error) {
      console.error("Error checking login status:", error);
      navigation.navigate("Login");
    }
  };

  const handleSearchPress = () => {
    navigation.navigate('Search'); 
  };

  return (
    <View style={styles.navbar}>
      {/* Logo */}
      <Image 
        source={logo} 
        style={styles.logo} 
      />

      {/* Icons */}
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        {/* Cart */}
        <TouchableOpacity style={styles.cartIcon} onPress={openCart}>
          <MaterialIcons name="shopping-cart" size={28} color="#222" />
          {cartCount > 0 && (
            <View style={styles.cartBadge}>
              <Text style={styles.cartBadgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Search */}
        <TouchableOpacity style={styles.iconButton} onPress={handleSearchPress}>
          <MaterialIcons name="search" size={28} color="#222" />
        </TouchableOpacity>
        
       
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  navbar: {
    width: "100%",
    height: 60,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 15,
    backgroundColor: "#eafcff",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  logo: {
    width: 150,
    height: 60,
   
  },
  cartIcon: {
    position: "relative",
    marginRight: 15,
  },
  iconButton: {
    marginLeft: 15,
  },
  cartBadge: {
    position: "absolute",
    top: -6,
    right: -10,
    backgroundColor: "#ff3b30",
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "bold",
  },
});

export default Navbar;