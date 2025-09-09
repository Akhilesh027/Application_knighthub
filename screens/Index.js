import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useState, useEffect } from "react";
import {
  Animated,
  Dimensions,
  FlatList,
  Image,
  Modal,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator
} from "react-native";
import banner from "../images/banner.jpg";
import bestseller1 from "../images/bestseller.webp";
import newarrival1 from "../images/newarrival.jpg";
import dealsOfTheDay1 from "../images/dealsoftheday.jpg";
import cloath from "../images/cloath.jpg";
import elec from "../images/elec.avif";
import headset from "../images/headset.avif";
import shoe from "../images/shoes.jpeg";
import placeholder from "../images/cloath.jpg";
import Navbar from "./Navbar";
import CartModal from "./CartModal";
import WishlistModal from "./WishlistModal";
import { useCart } from "./CartContext";
import axios from "axios";
import SearchScreen from "./Search";
import FlashSale from "./Flash";
import RoomsList from "./User/RoomsList";
import RoomDashboard from "./User/RoomDashboard";
import AdminDashboard from "./Admin/AdminDashboard";
import AdminRooms from "./Admin/AdminRooms";
import JoinRoom from "./User/JoinRoom";
import CreateRoom from "./User/CreateRoom";
import BannerSlider from "./Banner";
const BASE_URL = "http://192.168.0.100:5000";
const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 36) / 2;
const Index = () => {
  const navigation = useNavigation();
  const isLoggedIn = false;
  const [isCartVisible, setIsCartVisible] = useState(false);
  const [isWishlistVisible, setIsWishlistVisible] = useState(false);
  const slideAnim = useState(new Animated.Value(0))[0];
  const wishlistSlideAnim = useState(new Animated.Value(0))[0];
  const { cartItems, cartCount, addToCart } = useCart();

  // State for fetched data
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [dealsOfTheDay, setDealsOfTheDay] = useState([]);
  const [topPicks, setTopPicks] = useState([]);
  
// Static data with Unsplash banners
const categories = [
  {
    id: "1",
    name: "For You",
    icon: "heart",
    banner:
      "https://images.unsplash.com/photo-1556906781-9a412961c28c?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Top Deals",
        image:
          "https://img.icons8.com/external-flat-juicy-fish/60/external-discount-sales-flat-flat-juicy-fish.png",
      },
      {
        name: "Offers",
        image: "https://img.icons8.com/fluency/48/sale.png",
      },
    ],
  },
  {
    id: "2",
    name: "Fashion",
    icon: "shirt",
    banner:
      "https://images.unsplash.com/photo-1521334884684-d80222895322?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Nike",
        image: "https://1000logos.net/wp-content/uploads/2017/03/Nike-Logo.png",
      },
      {
        name: "Adidas",
        image: "https://1000logos.net/wp-content/uploads/2016/10/Adidas-logo.png",
      },
      {
        name: "Puma",
        image: "https://1000logos.net/wp-content/uploads/2017/05/Puma-Logo.png",
      },
    ],
  },
  {
    id: "3",
    name: "Mobiles",
    icon: "phone-portrait",
    banner:
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Samsung",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg",
      },
      {
        name: "Vivo",
        image: "https://1000logos.net/wp-content/uploads/2017/05/Vivo-Logo.png",
      },
      {
        name: "Redmi",
        image: "https://1000logos.net/wp-content/uploads/2017/05/Xiaomi-Logo.png",
      },
      {
        name: "Google",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg",
      },
    ],
  },
  {
    id: "4",
    name: "Electronics",
    icon: "laptop",
    banner:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Sony",
        image: "https://1000logos.net/wp-content/uploads/2017/06/Sony-Logo.png",
      },
      {
        name: "LG",
        image: "https://1000logos.net/wp-content/uploads/2017/03/LG-Logo.png",
      },
      {
        name: "Boat",
        image: "https://upload.wikimedia.org/wikipedia/en/4/44/Boat_Logo.png",
      },
    ],
  },
  {
    id: "5",
    name: "Appliances",
    icon: "tv",
    banner:
      "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Whirlpool",
        image: "https://1000logos.net/wp-content/uploads/2017/05/Whirlpool-logo.png",
      },
      {
        name: "Samsung",
        image: "https://upload.wikimedia.org/wikipedia/commons/2/24/Samsung_Logo.svg",
      },
      {
        name: "LG",
        image: "https://1000logos.net/wp-content/uploads/2017/03/LG-Logo.png",
      },
    ],
  },
  {
    id: "6",
    name: "Beauty",
    icon: "sparkles",
    banner:
      "https://images.unsplash.com/photo-1600180758895-7c36d88d53ce?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Lakme",
        image: "https://seeklogo.com/images/L/lakme-logo-B0CFDEEFC9-seeklogo.com.png",
      },
      {
        name: "L’Oreal",
        image: "https://1000logos.net/wp-content/uploads/2021/05/LOreal-logo.png",
      },
      {
        name: "Maybelline",
        image: "https://upload.wikimedia.org/wikipedia/commons/4/4b/Maybelline-Logo.png",
      },
    ],
  },
  {
    id: "7",
    name: "Home",
    icon: "home",
    banner:
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Philips",
        image: "https://1000logos.net/wp-content/uploads/2016/10/Philips-logo.png",
      },
      {
        name: "Prestige",
        image: "https://upload.wikimedia.org/wikipedia/en/5/59/TTK_Prestige_logo.png",
      },
    ],
  },
  {
    id: "8",
    name: "Furniture",
    icon: "bed",
    banner:
      "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Godrej",
        image: "https://upload.wikimedia.org/wikipedia/commons/0/0e/Godrej_Logo.svg",
      },
      {
        name: "Durian",
        image: "https://www.durian.in/logo.png",
      },
    ],
  },
  {
    id: "9",
    name: "Travel",
    icon: "airplane",
    banner:
      "https://images.unsplash.com/photo-1502920917128-1aa500764b43?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "MakeMyTrip",
        image: "https://upload.wikimedia.org/wikipedia/commons/9/9f/MakeMyTrip_Logo.png",
      },
      {
        name: "Yatra",
        image: "https://upload.wikimedia.org/wikipedia/commons/d/d8/Yatra_logo.png",
      },
    ],
  },
  {
    id: "10",
    name: "Grocery",
    icon: "cart",
    banner:
      "https://images.unsplash.com/photo-1586201375761-83865001e17e?auto=format&fit=crop&w=1000&q=80",
    brands: [
      {
        name: "Tata",
        image: "https://upload.wikimedia.org/wikipedia/commons/9/91/Tata_logo.svg",
      },
      {
        name: "Aashirvaad",
        image: "https://www.aashirvaad.com/sites/g/files/fnmzdf451/files/Aashirvaad-logo.png",
      },
    ],
  },
];



const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
   const [selectedCategory, setSelectedCategory] = useState(categories[0]);

  // Fetch products when query changes
  useEffect(() => {
    if (query.length > 1) {
      fetchProducts(query);
    } else {
      setResults([]);
    }
  }, [query]);

  const fetchProducts = async (searchText) => {
    try {
    
      const response = await axios.get(
        `http://192.168.0.100:5000/api/product?search=${searchText}` // change to your backend
      );
      setResults(response.data);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };


  const brands = [
    { id: "1", name: "Nike", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/a/a6/Logo_NIKE.svg/1200px-Logo_NIKE.svg.png" },
    { id: "2", name: "Adidas", logo: "https://cdn.worldvectorlogo.com/logos/adidas-2021-2.svg" },
    { id: "3", name: "Apple", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/fa/Apple_logo_black.svg/1200px-Apple_logo_black.svg.png" },
    { id: "4", name: "Samsung", logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/Samsung_Logo.svg/1280px-Samsung_Logo.svg.png" },
  ];

  const specialOffers = [
    {
      id: "1",
      name: "Summer Collection",
      discount: "30% OFF",
      image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: "2",
      name: "Tech Gadgets",
      discount: "BUY 1 GET 1",
      image: "https://images.unsplash.com/photo-1542751110-97427bbecf20?auto=format&fit=crop&w=800&q=80",
    },
  ];
const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 12 * 60 + 33);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Convert seconds to HH:MM:SS
  const formatTime = (sec) => {
    const hrs = Math.floor(sec / 3600);
    const mins = Math.floor((sec % 3600) / 60);
    const secs = sec % 60;
    return `${hrs.toString().padStart(2,'0')}:${mins.toString().padStart(2,'0')}:${secs.toString().padStart(2,'0')}`;
  };
  // Fetch products from backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await fetch(`${BASE_URL}/api/product`);
        const data = await response.json();
        
        if (data.products) {
          setProducts(data.products);
          
          setFeaturedProducts(data.products.filter(p => p.isFeatured));
          setBestSellers(data.products.filter(p => p.isBestSeller));
          setNewArrivals(data.products.filter(p => p.isNewArrival));
          
          setDealsOfTheDay(
            data.products
              .filter(p => p.discountPercentage > 0)
              .slice(0, 4)
          );
          
          setTopPicks(
            data.products
              .sort((a, b) => b.rating - a.rating)
              .slice(0, 4)
          );
        }
      } catch (err) {
        setError("Failed to fetch products");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handlePress = () => {
    navigation.navigate(isLoggedIn ? "Profile" : "Login");
  };

  const openCart = () => {
    setIsCartVisible(true);
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeCart = () => {
    Animated.timing(slideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setIsCartVisible(false));
  };

  const openWishlist = () => {
    setIsWishlistVisible(true);
    Animated.timing(wishlistSlideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  const closeWishlist = () => {
    Animated.timing(wishlistSlideAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setIsWishlistVisible(false));
  };

  const renderStars = (rating) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Ionicons
          key={i}
          name={i <= rating ? "star" : "star-outline"}
          size={16}
          color="#FFD700"
        />
      );
    }
    return <View style={styles.ratingContainer}>{stars}</View>;
  };

  const getImageSource = (imagePath) => {
    if (imagePath && typeof imagePath === "string") {
      return { uri: `${BASE_URL}${imagePath}` };
    }
    return placeholder;
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0000ff" />
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.errorContainer}>
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => setLoading(true)}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
   <SafeAreaView style={styles.safeArea}>
      <Navbar
        openCart={openCart}
        openWishlist={openWishlist}
        cartCount={cartCount}
      />
      
       <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
       
       <BannerSlider/>

   {/* Categories */}
<View style={styles.section}>
  {/* Header */}
  <View style={styles.sectionHeader}>
    <Text style={styles.sectionTitle}>Shop by Category</Text>
    <TouchableOpacity onPress={() => navigation.navigate("Categories")}>
      <Text style={styles.seeAll}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Tabs */}
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.categoriesContainer}
  >
    {categories.map((category) => (
      <TouchableOpacity
        key={category.id}
        style={[
          styles.categoryCard,
          selectedCategory.id === category.id && styles.activeCard,
        ]}
        onPress={() => setSelectedCategory(category)}
      >
        <View style={[
          styles.categoryIconWrapper,
          selectedCategory.id === category.id && styles.activeIconWrapper
        ]}>
          <Ionicons
            name={category.icon}
            size={28}
            color={selectedCategory.id === category.id ? "#FFFFFF" : "#2874F0"}
          />
        </View>
        <Text
          style={[
            styles.categoryText,
            selectedCategory.id === category.id && styles.activeText,
          ]}
        >
          {category.name}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>

  {/* Banner */}
  <Image source={{ uri: selectedCategory.banner }} style={styles.banner} />

  {/* Brands Grid */}
  <View style={styles.brandContainer}>
    {selectedCategory.brands.map((brand, index) => (
      <TouchableOpacity
        key={index}
        style={styles.brandCard}
        onPress={() =>
          navigation.navigate("ProductList", {
            category: selectedCategory.name,
            brand: brand.name,
          })
        }
      >
        <Image source={{ uri: brand.image }} style={styles.brandImage} />
        <Text style={styles.brandName}>{brand.name}</Text>
      </TouchableOpacity>
    ))}
  </View>
</View>


{/* 🎥 Trending Reels */}
<View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionTitle, { color: '#dc2626' }]}>Trending Reels</Text>
    <TouchableOpacity>
      <Text style={styles.viewAll}>View All</Text>
    </TouchableOpacity>
  </View>
    <Image source={{ uri: selectedCategory.banner }} style={styles.banner} />

  <FlatList
    horizontal
    showsHorizontalScrollIndicator={false}
    data={[{id:'1',thumb:'https://picsum.photos/200/300'},{id:'2',thumb:'https://picsum.photos/200/301'}]}
    keyExtractor={(item) => item.id}
    contentContainerStyle={{ paddingHorizontal: 12 }}
    renderItem={({ item }) => (
      <TouchableOpacity style={styles.reelCard}>
        <Image source={{ uri: item.thumb }} style={styles.reelImage} />
        <Ionicons name="play-circle" size={36} color="#fff" style={styles.reelPlay} />
      </TouchableOpacity>
    )}
  />
</View>
<FlashSale/>
{/* 🤖 Bow’s Picks */}
<View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  <View style={styles.sectionHeader}>
    <Text style={[styles.sectionTitle, { color: '#7e22ce' }]}>Bow’s Picks For You</Text>
    <TouchableOpacity onPress={() => navigation.navigate("ProductList")}>
      <Text style={styles.viewAll}>View All</Text>
    </TouchableOpacity>
  </View>
    <Image source={{ uri: selectedCategory.banner }} style={styles.banner} />

  {products.length > 0 ? (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={products.slice(0, 5)}
      keyExtractor={(item) => item._id}
      contentContainerStyle={{ paddingHorizontal: 12 }}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.horizontalCard}
          onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
        >
          <Image source={{ uri: item.images[0] }} style={styles.horizontalImage} />
          <View style={{ padding: 8 }}>
            <Text numberOfLines={1} style={styles.productName}>{item.name}</Text>
            <Text style={styles.productPrice}>₹{item.price}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  ) : (
    <View style={styles.emptyContainer}>
      <Ionicons name="star-outline" size={40} color="#cbd5e1" />
      <Text style={styles.emptyText}>No recommendations</Text>
    </View>
  )}
</View>

        {/* Deals of the Day - Red Theme */}
     <View style={{ marginVertical: 16, backgroundColor: '#ffff', paddingBottom: 16,paddingTop: 10,  }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <View>
      <Text style={{
        fontSize: 18,
        fontWeight: '700',
        color: '#1e293b',
        marginBottom: 4,
      }}>
        Deals of the Day
      </Text>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#3b82f6',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
      }}>
        <Ionicons name="time-outline" size={14} color="#fff" />
        <Text style={{
          fontSize: 12,
          color: '#fff',
          marginLeft: 4,
          fontWeight: '500',
        }}>
          {formatTime(secondsLeft)} left
        </Text>
      </View>
    </View>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Hero Banner */}
  <View style={{
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  }}>
    <Image
      source={dealsOfTheDay1}
      style={{ width: '100%', height: 120, resizeMode: 'cover' }}
    />
    <View style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      backgroundColor: 'rgba(255,255,255,0.9)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    }}>
      <Text style={{ color: '#1e293b', fontSize: 14, fontWeight: '700' }}>Deals of the Day</Text>
      <Text style={{ color: '#64748b', fontSize: 12 }}>Find everything you need</Text>
    </View>
  </View>

{dealsOfTheDay.length > 0 ? (
  <FlatList
    horizontal
    showsHorizontalScrollIndicator={false}
    data={dealsOfTheDay}
    keyExtractor={(item) => item._id}
    contentContainerStyle={{ paddingHorizontal: 12 }}
    renderItem={({ item }) => (
      <TouchableOpacity
        style={{
          backgroundColor: '#fff',
          borderRadius: 12,
          marginRight: 12,
          width: 160,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 2,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: '#f1f5f9',
        }}
        onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
      >
        {/* Product Image */}
        <View style={{
          backgroundColor: '#f8fafc',
          alignItems: 'center',
          justifyContent: 'center',
          height: 120,
          padding: 8,
        }}>
          <Image
            source={{ uri: item.images[0] }}
            style={{
              width: '100%',
              height: '100%',
              resizeMode: 'contain',
            }}
          />
        </View>

        {/* Product Details */}
        <View style={{ padding: 10, paddingBottom: 10 }}>
          {/* Title */}
          <Text style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#1e293b',
            marginBottom: 6,
           
          }} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#ef4444',
              marginRight: 4,
            }}>
              ₹{item.price.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 11,
              color: '#94a3b8',
              textDecorationLine: 'line-through',
            }}>
              ₹{item.originalPrice.toFixed(2)}
            </Text>
          </View>

          {/* Rating Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Ionicons
                key={index}
                name={index < Math.round(item.rating || 4) ? "star" : "star-outline"}
                size={14}
                color="#facc15" // yellow color for filled stars
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
        </View>
      </TouchableOpacity>
    )}
  />
) : (
  <View style={{
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  }}>
    <Ionicons name="flash-off" size={40} color="#cbd5e1" />
    <Text style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>No deals available</Text>
  </View>
)}


</View>

        {/* Featured Products - Blue Theme (Grid Layout) */}
   <View style={{ marginVertical: 16, backgroundColor: '#f8fafc', paddingBottom: 16 }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#1e293b',
    }}>
      Featured Products
    </Text>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f1f5f9',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Hero Banner */}
  <View style={{
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  }}>
    <Image
      source={banner}
      style={{ width: '100%', height: 120, resizeMode: 'cover' }}
    />
    <View style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      backgroundColor: 'rgba(255,255,255,0.9)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    }}>
      <Text style={{ color: '#1e293b', fontSize: 14, fontWeight: '700' }}>Featured Products</Text>
      <Text style={{ color: '#64748b', fontSize: 12 }}>Find everything you need</Text>
    </View>
  </View>

  {/* Products Grid (Only 4 items) */}
  {featuredProducts.length > 0 ? (
    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
    }}>
      {featuredProducts.slice(0, 4).map((item) => {
        const discount = item.originalPrice > item.price
          ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
          : 0;
        const rating = item.rating || 0;

        return (
          <TouchableOpacity
            key={item._id}
            style={{
              backgroundColor: '#fff',
              borderRadius: 12,
              width: '48%',
              marginBottom: 12,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#f1f5f9',
            }}
            onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
          >
            {/* Discount Badge */}
            {discount > 0 && (
              <View style={{
                position: 'absolute',
                top: 8,
                left: 8,
                backgroundColor: '#ef4444',
                paddingVertical: 2,
                paddingHorizontal: 6,
                borderRadius: 6,
                zIndex: 10,
              }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 10 }}>{discount}% OFF</Text>
              </View>
            )}

            {/* Product Image */}
            <View style={{
              backgroundColor: '#f8fafc',
              alignItems: 'center',
              justifyContent: 'center',
              height: 120,
              padding: 8,
            }}>
              <Image
                source={{ uri: item.images[0] }}
                style={{
                  width: '100%',
                  height: '100%',
                  resizeMode: 'contain',
                }}
              />
            </View>

            {/* Product Details */}
           <View style={{ padding: 10, paddingBottom: 10 }}>
          {/* Title */}
          <Text style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#1e293b',
            marginBottom: 6,
           
          }} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#ef4444',
              marginRight: 4,
            }}>
              ₹{item.price.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 11,
              color: '#94a3b8',
              textDecorationLine: 'line-through',
            }}>
              ₹{item.originalPrice.toFixed(2)}
            </Text>
          </View>

          {/* Rating Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Ionicons
                key={index}
                name={index < Math.round(item.rating || 4) ? "star" : "star-outline"}
                size={14}
                color="#facc15" // yellow color for filled stars
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
        </View>
          </TouchableOpacity>
        );
      })}
    </View>
  ) : (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
      <Ionicons name="cube-outline" size={40} color="#cbd5e1" />
      <Text style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>No featured products</Text>
    </View>
  )}
</View>


 
        {/* Best Sellers - Gold Theme */}
      <View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#854d0e', // Muted gold
    }}>
      Best Sellers
    </Text>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Hero Banner */}
  <View style={{
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  }}>
    <Image source={bestseller1} style={{ width: '100%', height: 120, resizeMode: 'cover' }} />
    <View style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      backgroundColor: 'rgba(255,255,255,0.9)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    }}>
      <Text style={{ color: '#1e293b', fontSize: 14, fontWeight: '700' }}>Best Sellers</Text>
      <Text style={{ color: '#64748b', fontSize: 12 }}>Top rated products</Text>
    </View>
  </View>

  {/* Horizontal Products List */}
  {bestSellers.length > 0 ? (
    <FlatList
      horizontal
      showsHorizontalScrollIndicator={false}
      data={bestSellers.slice(0, 5)} // limit to 5 products
      keyExtractor={(item) => item._id}
      contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
      renderItem={({ item }) => {
        const discount = item.originalPrice ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100) : 0;
        const rating = item.rating || 0;

        return (
          <TouchableOpacity
            style={{
              backgroundColor: '#fff',
              borderRadius: 12,
              marginRight: 12,
              width: 160,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#f1f5f9',
            }}
            onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
          >
            {/* Badge */}
            <View style={{
              position: 'absolute',
              top: 8,
              left: 8,
              backgroundColor: '#f59e0b',
              flexDirection: 'row',
              alignItems: 'center',
              paddingVertical: 3,
              paddingHorizontal: 6,
              borderRadius: 6,
              zIndex: 10,
            }}>
              <Ionicons name="trophy" size={12} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '700', marginLeft: 4, fontSize: 10 }}>BEST</Text>
            </View>

            {/* Product Image */}
            <View style={{
              backgroundColor: '#f8fafc',
              alignItems: 'center',
              justifyContent: 'center',
              height: 120,
              padding: 8,
            }}>
              <Image
                source={{ uri: item.images[0] }}
                style={{ width: '100%', height: '100%', resizeMode: 'contain' }}
              />
            </View>

            {/* Product Details */}
          <View style={{ padding: 10, paddingBottom: 10 }}>
          {/* Title */}
          <Text style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#1e293b',
            marginBottom: 6,
           
          }} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#ef4444',
              marginRight: 4,
            }}>
              ₹{item.price.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 11,
              color: '#94a3b8',
              textDecorationLine: 'line-through',
            }}>
              ₹{item.originalPrice.toFixed(2)}
            </Text>
          </View>

          {/* Rating Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Ionicons
                key={index}
                name={index < Math.round(item.rating || 4) ? "star" : "star-outline"}
                size={14}
                color="#facc15" // yellow color for filled stars
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
        </View>
          </TouchableOpacity>
        );
      }}
    />
  ) : (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
      <Ionicons name="trophy-outline" size={40} color="#cbd5e1" />
      <Text style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>No best sellers</Text>
    </View>
  )}
</View>

        {/* New Arrivals - Green Theme */}
   <View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#059669', // Muted green
    }}>
      New Arrivals
    </Text>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Hero Banner */}
  <View style={{
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  }}>
    <Image source={newarrival1} style={{ width: '100%', height: 120, resizeMode: 'cover' }} />
    <View style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      backgroundColor: 'rgba(255,255,255,0.9)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    }}>
      <Text style={{ color: '#1e293b', fontSize: 14, fontWeight: '700' }}>New Arrivals</Text>
      <Text style={{ color: '#64748b', fontSize: 12 }}>Latest products just for you</Text>
    </View>
  </View>

  {/* Products Grid */}
  {newArrivals.length > 0 ? (
    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
    }}>
      {newArrivals.slice(0, 4).map((item) => {
        const discount = item.originalPrice > item.price
          ? Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
          : 0;

        return (
          <TouchableOpacity
            key={item._id}
            style={{
              backgroundColor: '#fff',
              borderRadius: 12,
              width: '48%',
              marginBottom: 12,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 3,
              elevation: 2,
              overflow: 'hidden',
              borderWidth: 1,
              borderColor: '#f1f5f9',
            }}
            onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
          >
            {/* NEW Badge */}
            <View style={{
              position: 'absolute',
              top: 8,
              left: 8,
              backgroundColor: '#059669',
              paddingVertical: 3,
              paddingHorizontal: 6,
              borderRadius: 6,
              zIndex: 10,
            }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 10 }}>NEW</Text>
            </View>

            {/* Product Image */}
            <View style={{
              backgroundColor: '#f8fafc',
              alignItems: 'center',
              justifyContent: 'center',
              height: 120,
              padding: 8,
            }}>
              <Image
                source={{ uri: item.images[0] }}
                style={{ width: '100%', height: '100%', resizeMode: 'contain' }}
              />
            </View>

            {/* Product Details */}
           <View style={{ padding: 10, paddingBottom: 10 }}>
          {/* Title */}
          <Text style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#1e293b',
            marginBottom: 6,
           
          }} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#ef4444',
              marginRight: 4,
            }}>
              ₹{item.price.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 11,
              color: '#94a3b8',
              textDecorationLine: 'line-through',
            }}>
              ₹{item.originalPrice.toFixed(2)}
            </Text>
          </View>

          {/* Rating Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Ionicons
                key={index}
                name={index < Math.round(item.rating || 4) ? "star" : "star-outline"}
                size={14}
                color="#facc15" // yellow color for filled stars
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
        </View>
          </TouchableOpacity>
        );
      })}
    </View>
  ) : (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
      <Ionicons name="sparkles-outline" size={40} color="#cbd5e1" />
      <Text style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>No new arrivals</Text>
    </View>
  )}
</View>

{/* Brands Section */}
<View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#1e293b',
    }}>
      Brands
    </Text>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View All</Text>
    </TouchableOpacity>
  </View>

  {/* Horizontal Scroll of Brand Logos */}
  <ScrollView
    horizontal
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={{ paddingHorizontal: 12, paddingVertical: 8 }}
  >
    {brands.map((brand) => (
      <TouchableOpacity
        key={brand.id}
        style={{
          backgroundColor: '#fff',
          borderRadius: 10,
          marginRight: 12,
          width: 90,
          height: 90,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.05,
          shadowRadius: 3,
          elevation: 2,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: '#f1f5f9',
          padding: 8,
        }}
        onPress={() => navigation.navigate("ProductList", { brandId: brand.id })}
      >
        <Image
          source={{ uri: brand.logo }}
          style={{ width: 50, height: 50, resizeMode: 'contain' }}
        />
        <Text style={{ 
          fontSize: 11, 
          fontWeight: '600', 
          marginTop: 6, 
          color: '#334155', 
          textAlign: 'center' 
        }} numberOfLines={1}>
          {brand.name}
        </Text>
      </TouchableOpacity>
    ))}
  </ScrollView>
</View>

{/* Top Picks Section */}
<View style={{ marginVertical: 16, backgroundColor: '#fafaf9', paddingBottom: 16 }}>
  {/* Section Header */}
  <View style={{
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 12,
  }}>
    <Text style={{
      fontSize: 18,
      fontWeight: '700',
      color: '#7e22ce', // Muted purple
    }}>
      Top Picks for You
    </Text>
    <TouchableOpacity
      onPress={() => navigation.navigate("ProductList")}
      style={{
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 8,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
      }}
    >
      <Text style={{ color: '#475569', fontWeight: '600', fontSize: 12 }}>View More</Text>
    </TouchableOpacity>
  </View>

  {/* Hero Banner */}
  <View style={{
    marginHorizontal: 16,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  }}>
    <Image source={banner} style={{ width: '100%', height: 120, resizeMode: 'cover' }} />
    <View style={{
      position: 'absolute',
      bottom: 12,
      left: 12,
      backgroundColor: 'rgba(255,255,255,0.9)',
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    }}>
      <Text style={{ color: '#1e293b', fontSize: 14, fontWeight: '700' }}>Top Picks for You</Text>
      <Text style={{ color: '#64748b', fontSize: 12 }}>Products recommended for you</Text>
    </View>
  </View>

  {/* Products Grid */}
  {topPicks.length > 0 ? (
    <View style={{
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      paddingHorizontal: 12,
    }}>
      {topPicks.slice(0, 4).map((item) => (
        <TouchableOpacity
          key={item._id}
          style={{
            backgroundColor: '#fff',
            borderRadius: 12,
            width: '48%',
            marginBottom: 12,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 3,
            elevation: 2,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: '#f1f5f9',
          }}
          onPress={() => navigation.navigate("ProductDetail", { productId: item._id })}
        >
          {/* Rating Badge */}
          <View style={{
            position: 'absolute',
            top: 8,
            left: 8,
            backgroundColor: '#7e22ce',
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: 3,
            paddingHorizontal: 6,
            borderRadius: 6,
            zIndex: 10,
          }}>
            <Ionicons name="star" size={12} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: '700', marginLeft: 4, fontSize: 10 }}>
              {item.rating}
            </Text>
          </View>

          {/* Product Image */}
          <View style={{
            backgroundColor: '#faf5ff',
            alignItems: 'center',
            justifyContent: 'center',
            height: 120,
            padding: 8,
          }}>
            <Image
              source={{ uri: item.images[0] }}
              style={{ width: '100%', height: '100%', resizeMode: 'contain' }}
            />
          </View>

          {/* Product Details */}
        <View style={{ padding: 10, paddingBottom: 10 }}>
          {/* Title */}
          <Text style={{
            fontSize: 12,
            fontWeight: '600',
            color: '#1e293b',
            marginBottom: 6,
           
          }} numberOfLines={2}>
            {item.name}
          </Text>

          {/* Price */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
            <Text style={{
              fontSize: 14,
              fontWeight: '700',
              color: '#ef4444',
              marginRight: 4,
            }}>
              ₹{item.price.toFixed(2)}
            </Text>
            <Text style={{
              fontSize: 11,
              color: '#94a3b8',
              textDecorationLine: 'line-through',
            }}>
              ₹{item.originalPrice.toFixed(2)}
            </Text>
          </View>

          {/* Rating Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {Array.from({ length: 5 }).map((_, index) => (
              <Ionicons
                key={index}
                name={index < Math.round(item.rating || 4) ? "star" : "star-outline"}
                size={14}
                color="#facc15" // yellow color for filled stars
                style={{ marginRight: 2 }}
              />
            ))}
          </View>
        </View>
        </TouchableOpacity>
      ))}
    </View>
  ) : (
    <View style={{ alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
      <Ionicons name="person-circle-outline" size={40} color="#cbd5e1" />
      <Text style={{ fontSize: 14, color: '#94a3b8', marginTop: 8 }}>No personalized picks</Text>
    </View>
  )}
</View>


        {/* Footer Banner */}
        {/* Modern Footer */}
        <View style={styles.footerContainer}>
          <View style={styles.footerColumns}>
            <View style={styles.footerColumn}>
              <Text style={styles.footerHeading}>Customer Service</Text>
              <Text style={styles.footerLink}>Contact Us</Text>
              <Text style={styles.footerLink}>FAQs</Text>
              <Text style={styles.footerLink}>Shipping Policy</Text>
              <Text style={styles.footerLink}>Returns & Exchanges</Text>
            </View>
            
            <View style={styles.footerColumn}>
              <Text style={styles.footerHeading}>About Knight21</Text>
              <Text style={styles.footerLink}>About Us</Text>
              <Text style={styles.footerLink}>Careers</Text>
              <Text style={styles.footerLink}>Privacy Policy</Text>
              <Text style={styles.footerLink}>Terms & Conditions</Text>
            </View>
          </View>
          
          <View style={styles.newsletterContainer}>
            <Text style={styles.newsletterTitle}>Stay Updated</Text>
            <View style={styles.newsletterForm}>
              <TextInput
                placeholder="Enter your email"
                placeholderTextColor="#aaa"
                style={styles.newsletterInput}
                keyboardType="email-address"
              />
              <TouchableOpacity style={styles.newsletterButton}>
                <Text style={styles.newsletterButtonText}>Subscribe</Text>
              </TouchableOpacity>
            </View>
          </View>
          
          <View style={styles.socialContainer}>
            <TouchableOpacity style={styles.socialIcon}>
              <Ionicons name="logo-facebook" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialIcon}>
              <Ionicons name="logo-instagram" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialIcon}>
              <Ionicons name="logo-twitter" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.socialIcon}>
              <Ionicons name="logo-youtube" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          
          <View style={styles.paymentContainer}>
            <Ionicons name="logo-google" size={28} color="#fff" />
            <Ionicons name="logo-apple" size={28} color="#fff" />
            <Ionicons name="logo-paypal" size={28} color="#fff" />
            <Ionicons name="card-outline" size={28} color="#fff" />
          </View>
          
          <View style={styles.copyrightContainer}>
            <Text style={styles.copyrightText}>© 2025 Knight21. All rights reserved.</Text>
          </View>
        </View>
      </ScrollView>

      <CartModal
        visible={isCartVisible}
        closeCart={closeCart}
        slideAnim={slideAnim}
        cartItems={cartItems}
      />

      <WishlistModal
        visible={isWishlistVisible}
        closeWishlist={closeWishlist}
        wishlistSlideAnim={wishlistSlideAnim}
      />
    </SafeAreaView>
  );
};
export default Index
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#F8FAFC',
  },
  errorText: {
    fontSize: 18,
    color: '#EF4444',
    marginBottom: 20,
    textAlign: 'center',
  },
  retryButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
  },
  retryText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    height: 48,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 20,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    elevation: 1,
    color: '#1E293B',
  },
  searchButton: {
    backgroundColor: '#3B82F6',
    height: 48,
    width: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    elevation: 2,
  },
  heroContainer: {
    height: 200,
    marginHorizontal: 16,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 24,
    elevation: 3,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTextContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#FFFFFF',
    fontWeight: '500',
  },
 // Section container
  section: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 16,
    marginVertical: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  
  // Section header
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  seeAll: {
    color: '#2874F0',
    fontWeight: '500',
  },
  
  // Categories container
  categoriesContainer: {
    paddingHorizontal: 8,
    paddingBottom: 8,
  },
  
  // Category cards
  categoryCard: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 70,
    marginHorizontal: 8,
    paddingVertical: 8,
  },
  activeCard: {
    borderBottomWidth: 3,
    borderBottomColor: '#2874F0',
  },
  
  // Category icon
  categoryIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 30,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  activeIconWrapper: {
        width: 40,
    height: 40,

    backgroundColor: '#2874F0',
  },
  
  // Category text
  categoryText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#000000',
    fontWeight: '500',
  },
  activeText: {
    color: '#2874F0',
    fontWeight: 'bold',
  },
  
  // Banner
  banner: {
    width: '100%',
    height: 160,
    resizeMode: 'cover',
    marginVertical: 16,
    borderRadius:30
  },
  
  // Brands grid
  brandContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  brandCard: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 4,
    padding: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  brandImage: {
    width: 64,
    height: 64,
    resizeMode: 'contain',
    marginBottom: 8,
  },
  brandName: {
    fontSize: 12,
    textAlign: 'center',
    color: '#000000',
    fontWeight: '500',
  }, 
   dealsSection: {
    backgroundColor: '#FFF7ED',
    borderColor: '#FED7AA',
    borderWidth: 1,
  },
  timerContainer: {
    flexDirection: 'row',
    backgroundColor: '#EA580C',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  timerText: {
    color: '#FFFFFF',
    fontSize: 13,
    marginLeft: 4,
    fontWeight: '600',
  },
  dealsContainer: {
    paddingLeft: 16,
    paddingTop: 8,
  },
  dealCard: {
    width: 160,
    marginRight: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#FED7AA',
  },
  dealBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#EA580C',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 2,
  },
  dealBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  dealImage: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
    backgroundColor: '#F8FAFC',
  },
  dealDetails: {
    padding: 12,
  },
  dealName: {
    fontSize: 14,
    color: '#1E293B',
    marginBottom: 8,
    fontWeight: '500',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  discountPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 13,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },
  progressContainer: {
    marginTop: 4,
  },
  progressText: {
    fontSize: 11,
    color: '#64748B',
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#10B981',
  },
  featuredSection: {
    backgroundColor: '#F0F9FF',
    borderColor: '#BAE6FD',
    borderWidth: 1,
  },
  bestsellerSection: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
    borderWidth: 1,
  },
  newarrivalSection: {
    backgroundColor: '#F0FDF4',
    borderColor: '#BBF7D0',
    borderWidth: 1,
  },
  toppicksSection: {
    backgroundColor: '#FAF5FF',
    borderColor: '#E9D5FF',
    borderWidth: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  productCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    elevation: 1,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    zIndex: 2,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  productImage: {
    width: '100%',
     height: 140,
    resizeMode: 'cover',
    backgroundColor: '#F8FAFC',
  },
  productDetails: {
    padding: 12,
  },
  brandText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 4,
    fontWeight: '500',
  },
  productName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: 8,
    height: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ratingCount: {
    fontSize: 12,
    color: '#94A3B8',
    marginLeft: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1E293B',
  },
  originalPrice: {
    fontSize: 13,
    color: '#94A3B8',
    textDecorationLine: 'line-through',
    marginLeft: 8,
  },
  horizontalList: {
    paddingLeft: 16,
    paddingTop: 8,
  },
  horizontalCard: {
    width: 160,
    marginRight: 16,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  bestSellerBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    zIndex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F59E0B',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  topPickBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#8B5CF6',
    borderRadius: 20,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  horizontalImage: {
    width: '100%',
     height: 140,
    resizeMode: 'cover',
    backgroundColor: '#F8FAFC',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
  },
  emptyText: {
    marginTop: 12,
    color: '#64748B',
    fontSize: 16,
    textAlign: 'center',
  },
  footerBanner: {
    backgroundColor: '#3B82F6',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 24,
    elevation: 3,
  },
  footerBannerTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  footerBannerText: {
    fontSize: 16,
    color: '#E0F2FE',
    marginBottom: 16,
  },
  footerBannerButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
    alignSelf: 'flex-start',
  },
  footerBannerButtonText: {
    color: '#3B82F6',
    fontWeight: '700',
    fontSize: 16,
  },
  footerContainer: {
    backgroundColor: '#1E293B',
    padding: 24,
    marginTop: 8,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  footerColumns: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  footerColumn: {
    width: '48%',
  },
  footerHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 16,
  },
  footerLink: {
    fontSize: 14,
    color: '#CBD5E1',
    paddingVertical: 6,
  },
  newsletterContainer: {
    marginBottom: 24,
  },
  newsletterTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#F8FAFC',
    marginBottom: 12,
  },
  newsletterForm: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  newsletterInput: {
    flex: 1,
    backgroundColor: '#334155',
    color: '#FFFFFF',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginRight: 10,
    fontSize: 15,
  },
  newsletterButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  newsletterButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  socialIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#334155',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  paymentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
    gap: 16,
  },
  copyrightContainer: {
    alignItems: 'center',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#334155',
  },
  copyrightText: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
  },
  reelCard: {
  width: 120,
  height: 180,
  borderRadius: 12,
  marginRight: 12,
  overflow: 'hidden',
  backgroundColor: '#000',
  justifyContent: 'center',
  alignItems: 'center',
},
reelImage: { width: '100%', height: '100%', position: 'absolute' },
reelPlay: { alignSelf: 'center' },
viewAll: { color: '#2874F0', fontWeight: '500' },

});
