import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  Image,
  ActivityIndicator,
  Alert
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get("window");

export default function CartModal({ visible, closeCart, slideAnim }) {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const [vendorId, setVendorId] = useState(null);

  const cartTotal = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + item.quantity * (item.productDetails?.price || 0),
      0
    );
  }, [cartItems]);

  const fetchCart = useCallback(async () => {
    setLoading(true);
    try {
      let userId = await AsyncStorage.getItem("userId");
      if (!userId) {
        setCartItems([]);
        setVendorId(null);
        return;
      }
    

      const res = await axios.get(`http://192.168.0.100:5000/api/cart/${userId}`);
      const items = res.data?.cartItems || [];
      setCartItems(items);

      // Find most common vendor
      const vendorCount = {};
      items.forEach((item) => {
        const vid = item.productDetails?.vendorId;
        if (vid) {
          vendorCount[vid] = (vendorCount[vid] || 0) + 1;
        }
      });
      const sorted = Object.entries(vendorCount).sort((a, b) => b[1] - a[1]);
      setVendorId(sorted[0]?.[0] || null);

    } catch (err) {
      console.error("Cart Fetch Error:", err);
      Alert.alert("Error", "Could not fetch cart");
      setCartItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (visible) fetchCart();
  }, [visible, fetchCart]);

  const updateQuantity = async (productId, qty) => {
    if (!qty || qty < 1) return;
    try {
      let userId = await AsyncStorage.getItem("userId");
      if (!userId) return;
 

      await axios.put(`http://192.168.0.100:5000/api/cart/update`, {
        userId, productId, quantity: qty
      });

      setCartItems(prev => prev.map(item => (
        item.productId === productId ? { ...item, quantity: qty } : item
      )));
    } catch (err) {
      console.error("Quantity update error:", err);
      fetchCart();
    }
  };

  const removeItem = async (productId) => {
    try {
      let userId = await AsyncStorage.getItem("userId");
      if (!userId) return;

      await axios.delete(`http://192.168.0.100:5000/api/cart/remove`, {
        data: { userId, productId },
      });
      setCartItems(prev => prev.filter(item => item.productId !== productId));
    } catch (err) {
      fetchCart();
    }
  };

  const proceedToBilling = () => {
    const transformed = cartItems.map(item => ({
      ...item,
      type: item.type || "product",
      productDetails: item.productDetails || {
        _id: item.productId,
        name: item.name,
        price: item.price,
        images: item.image ? [item.image] : [],
        vendorId: item.vendorId
      }
    }));

    navigation.navigate("BillNow", {
      cartItems: transformed,
      vendorId,
      fromCart: true,
    });
  };

  const handleCheckout = () => {
    closeCart();
    if (cartItems.length === 0) {
      Alert.alert("Empty Cart", "Add products to your cart first");
      return;
    }
    proceedToBilling();
  };

  const renderItem = ({ item }) => {
    const product = item.productDetails || {};
    return (
      <View style={styles.cartItem}>
        <Image
            source={{ uri: `${product.image[0]}` }}
            style={styles.cartItemImage}
          />
        <View style={styles.cartItemDetails}>
          {item.type === "offer" && (
            <Text style={{ color: '#fca311', fontSize: 12, fontWeight: 'bold' }}>[Offer Product]</Text>
          )}
          <Text style={styles.cartItemName} numberOfLines={2}>
            {product.name || "Unnamed Product"}
          </Text>
          <Text style={styles.cartItemPrice}>
            ₹{product.price?.toFixed(2) || "0.00"}
          </Text>

          <View style={styles.quantityControls}>
            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.productId, item.quantity - 1)}
            >
              <Ionicons name="remove-circle-outline" size={24} color="#14213d" />
            </TouchableOpacity>

            <Text style={styles.cartItemQuantity}>{item.quantity}</Text>

            <TouchableOpacity
              style={styles.quantityButton}
              onPress={() => updateQuantity(item.productId, item.quantity + 1)}
            >
              <Ionicons name="add-circle-outline" size={24} color="#14213d" />
            </TouchableOpacity>
          </View>
        </View>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => removeItem(item.productId)}
        >
          <Ionicons name="trash-outline" size={22} color="#ff3b30" />
        </TouchableOpacity>
      </View>
    );
  };

  if (!visible) return null;

  const translateX = slideAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [width, 0],
  });

  return (
    <Animated.View style={[styles.cartContainer, { transform: [{ translateX }] }]}>
      <View style={styles.cartHeader}>
        <Text style={styles.cartTitle}>Your Cart</Text>
        <TouchableOpacity onPress={closeCart} style={styles.closeButton}>
          <Ionicons name="close" size={28} color="#333" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#14213d" />
          <Text style={styles.loadingText}>Loading your cart...</Text>
        </View>
      ) : (
        <FlatList
          data={cartItems}
          keyExtractor={(item) => item.productId}
          renderItem={renderItem}
          contentContainerStyle={[
            styles.cartItemsContainer,
            cartItems.length === 0 && styles.emptyContainer
          ]}
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            fetchCart();
          }}
          ListEmptyComponent={
            <View style={styles.emptyCart}>
              <Ionicons name="cart-outline" size={64} color="#e0e0e0" />
              <Text style={styles.emptyText}>Your cart is empty</Text>
              <Text style={styles.emptySubtext}>Add products you love</Text>
              <TouchableOpacity
                style={styles.continueShoppingButton}
                onPress={closeCart}
              >
                <Text style={styles.continueShoppingText}>Continue Shopping</Text>
              </TouchableOpacity>
            </View>
          }
        />
      )}

      {cartItems.length > 0 && (
        <View style={styles.cartFooter}>
          <View style={styles.totalContainer}>
            <Text style={styles.totalText}>Total:</Text>
            <Text style={styles.totalAmount}>₹{cartTotal.toFixed(2)}</Text>
          </View>
          <TouchableOpacity
            style={[styles.checkoutButton, loading && { opacity: 0.6 }]}
            onPress={handleCheckout}
            disabled={loading}
          >
            <Text style={styles.checkoutText}>Proceed to Checkout</Text>
          </TouchableOpacity>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  cartContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: width * 0.85,
    backgroundColor: 'white',
    zIndex: 100,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  cartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    backgroundColor: '#f8f9fa',
  },
  cartTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#14213d',
  },
  closeButton: {
    padding: 4,
  },
  cartItemsContainer: {
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  cartItem: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    alignItems: 'center',
  },
  cartItemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: '#f8f9fa',
  },
  imagePlaceholder: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  cartItemDetails: {
    flex: 1,
  },
  cartItemName: {
    fontSize: 16,
    marginBottom: 4,
    fontWeight: '500',
    color: '#333',
  },
  cartItemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#14213d',
    marginBottom: 8,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quantityButton: {
    padding: 4,
  },
  cartItemQuantity: {
    fontSize: 18,
    fontWeight: '600',
    marginHorizontal: 12,
    minWidth: 24,
    textAlign: 'center',
  },
  deleteButton: {
    padding: 8,
    marginLeft: 8,
  },
  cartFooter: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  totalText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  totalAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#14213d',
  },
  checkoutButton: {
    backgroundColor: '#14213d',
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  checkoutText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#6c757d',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#adb5bd',
    marginTop: 4,
  },
  continueShoppingButton: {
    marginTop: 20,
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#14213d',
    borderRadius: 8,
  },
  continueShoppingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    color: '#6c757d',
  },
  
  // Offer Modal Styles
  offerOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2000,
  },
  offerBox: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    width: '90%',
    maxHeight: '80%',
  },
  offerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#14213d',
    textAlign: 'center',
    marginBottom: 5,
  },
  offerSubtitle: {
    fontSize: 14,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 15,
  },
  offerList: {
    paddingVertical: 10,
  },
  offerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedOffer: {
    backgroundColor: '#e6f7ff',
    borderColor: '#91d5ff',
  },
  offerImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  offerImagePlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
    backgroundColor: '#f8f9fa',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  offerDetails: {
    flex: 1,
  },
  offerName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 5,
  },
  offerPriceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fca311',
  },
  originalPrice: {
    fontSize: 12,
    color: '#6c757d',
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  offerActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  offerButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  primaryButton: {
    backgroundColor: '#14213d',
  },
  secondaryButton: {
    backgroundColor: '#e9ecef',
  },
  disabledButton: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontWeight: '500',
  },
  secondaryButtonText: {
    color: '#495057',
  },
});