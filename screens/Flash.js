// FlashSale.js
import { useNavigation } from "expo-router";
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";

const { width } = Dimensions.get("window");

const FlashSale = () => {
  const [secondsLeft, setSecondsLeft] = useState(2 * 3600 + 15 * 60 + 33);
  const [flashProducts, setFlashProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Countdown timer
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${hrs.toString().padStart(2, "0")}:${mins
      .toString()
      .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };
const navigation = useNavigation();
  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://192.168.0.100:5000/api/product");
        const data = await res.json();

        if (data.products) {
          // filter logic: for demo, select first 5 products OR add condition e.g. discount > 20
          const filtered = data.products
            .filter((p) => p.discountPercentage >= 20) // 🔥 adjust rule for flash sale
            .slice(0, 5);
          setFlashProducts(filtered);
        }
      } catch (error) {
        console.error("Error fetching flash sale products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <View style={styles.section}>
      <View style={styles.header}>
        <Text style={styles.title}>🔥 Flash Sale</Text>
        <Text style={styles.timer}>{formatTime(secondsLeft)} left</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color="#EF4444" />
      ) : flashProducts.length > 0 ? (
        <FlatList
          data={flashProducts}
          horizontal
          keyExtractor={(item) => item._id}
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() =>
                navigation.navigate("ProductDetail", { productId: item._id })
              }
            >
              <Image
                source={{ uri: item.images?.[0] }}
                style={styles.image}
              />
              <Text style={styles.name} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.price}>₹{item.price}</Text>
              {item.stock && <Text style={styles.stock}>Only {item.stock} left</Text>}
            </TouchableOpacity>
          )}
        />
      ) : (
        <Text style={{ color: "#64748B" }}>No Flash Sale products</Text>
      )}
    </View>
  );
};

export default FlashSale;

const styles = StyleSheet.create({
  section: { marginVertical: 16, paddingHorizontal: 16 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  title: { fontSize: 18, fontWeight: "700", color: "#1E293B" },
  timer: { fontSize: 14, fontWeight: "600", color: "#EF4444" },

  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginRight: 12,
    width: width * 0.4,
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: { width: "100%", height: 100, borderRadius: 8, marginBottom: 8 },
  name: { fontSize: 14, fontWeight: "600", color: "#1E293B" },
  price: { fontSize: 16, fontWeight: "700", color: "#EF4444" },
  stock: { fontSize: 12, color: "#64748B" },
});
