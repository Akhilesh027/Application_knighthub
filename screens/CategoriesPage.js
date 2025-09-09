import { useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { View, Text, FlatList, Image, ScrollView, TouchableOpacity, StyleSheet, Dimensions } from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";

const { width, height } = Dimensions.get('window');

// Categories (main tabs)
const categories = [
  { id: 1, name: "Grocery", icon: "cart" },
  { id: 2, name: "Mobiles", icon: "phone-portrait" },
  { id: 3, name: "Fashion", icon: "shirt" },
  { id: 4, name: "Electronics", icon: "laptop" },
  { id: 5, name: "Home", icon: "home" },
  { id: 6, name: "Appliances", icon: "tv" },
  { id: 7, name: "Travel", icon: "airplane" },
  { id: 8, name: "Toys", icon: "game-controller" },
  { id: 9, name: "Beauty", icon: "sparkles" },
];


// Sample data for each category
const categoryData = {
  1: {
    title: "Grocery",
    items: [
      { name: "Daily Essentials", image: "https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Snacks & Beverages", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Home Care", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Personal Care", image: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Beverages", image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
      { name: "Breakfast Foods", image: "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 45% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  2: {
    title: "Mobile & Accessories",
    items: [
      { name: "Smartphones", image: "https://images.unsplash.com/photo-1598327105854-c8674faddf74?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 70% off" },
      { name: "Mobile Cases", image: "https://images.unsplash.com/photo-1601593346740-9b858b9d0354?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 60% off" },
      { name: "Power Banks", image: "https://images.unsplash.com/photo-1595526117663-7a9dd11bb45b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Earphones", image: "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 55% off" },
      { name: "Chargers", image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 65% off" },
      { name: "Screen Guards", image: "https://images.unsplash.com/photo-1601593346740-9b858b9d0354?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 80% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1598327105854-c8674faddf74?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  3: {
    title: "Fashion",
    items: [
      { name: "Men's Clothing", image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 80% off" },
      { name: "Women's Clothing", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 70% off" },
      { name: "Footwear", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 60% off" },
      { name: "Accessories", image: "https://images.unsplash.com/photo-1611010344444-5f9e4d86a6e0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Watches", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 65% off" },
      { name: "Bags", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 55% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1617137968427-85924c800a22?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  4: {
    title: "Electronics",
    items: [
      { name: "Laptops", image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Cameras", image: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
      { name: "Headphones", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 60% off" },
      { name: "Smart Watches", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Tablets", image: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Gaming Consoles", image: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 20% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  5: {
    title: "Home & Furniture",
    items: [
      { name: "Furniture", image: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Decor", image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Kitchenware", image: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Bedding", image: "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 45% off" },
      { name: "Lighting", image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Storage", image: "https://images.unsplash.com/photo-1595425970377-2f8ded7c7b19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  6: {
    title: "Appliances",
    items: [
      { name: "TVs", image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
      { name: "Washing Machines", image: "https://images.unsplash.com/photo-1626804475297-9a6a4c351a82?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Refrigerators", image: "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 20% off" },
      { name: "Air Conditioners", image: "https://images.unsplash.com/photo-1633389327561-4c5e9f4e5b34?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Microwaves", image: "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Vacuum Cleaners", image: "https://images.unsplash.com/photo-1558442074-3c19857bc1dc?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  7: {
    title: "Travel",
    items: [
      { name: "Luggage", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 45% off" },
      { name: "Travel Accessories", image: "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Backpacks", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Travel Pillows", image: "https://images.unsplash.com/photo-1595877244574-e90ce41ce089?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Passport Holders", image: "https://images.unsplash.com/photo-1625472603517-1b0dc72846ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Travel Adapters", image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  8: {
    title: "Toys & Games",
    items: [
      { name: "Educational Toys", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Action Figures", image: "https://images.unsplash.com/photo-1587393855524-087f83d95bc9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Board Games", image: "https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 25% off" },
      { name: "Building Sets", image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Outdoor Toys", image: "https://images.unsplash.com/photo-1576788260951-1d5ca2ad92a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 45% off" },
      { name: "Puzzles", image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
  9: {
    title: "Beauty & Personal Care",
    items: [
      { name: "Skincare", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 50% off" },
      { name: "Makeup", image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
      { name: "Hair Care", image: "https://images.unsplash.com/photo-1560066984-138dadb4c035?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 35% off" },
      { name: "Fragrances", image: "https://images.unsplash.com/photo-1595425970377-2f8ded7c7b19?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 45% off" },
      { name: "Men's Grooming", image: "https://images.unsplash.com/photo-1595877244574-e90ce41ce089?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 30% off" },
      { name: "Bath & Body", image: "https://images.unsplash.com/photo-1595341888016-a392ef81b7de?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80", offer: "Up to 40% off" },
    ],
    banners: [
      { image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80" }
    ]
  },
};
export default function CategoriesPage() {
  const [selectedCategory, setSelectedCategory] = useState(1);
  const currentCategory = categoryData[selectedCategory];
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>All Categories</Text>
        <TouchableOpacity>
          <Text style={styles.searchButton}>Search</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {/* Categories Sidebar */}
        <ScrollView style={styles.categoriesSidebar} showsVerticalScrollIndicator={false}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              style={[
                styles.categoryItem,
                selectedCategory === cat.id && styles.selectedCategoryItem,
              ]}
              onPress={() => setSelectedCategory(cat.id)}
            >
              {/* Ionicons instead of Image */}
              <Ionicons
                name={cat.icon}
                size={22}
                color={selectedCategory === cat.id ? "#000" : "#777"}
                style={styles.categoryIcon}
              />
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat.id && styles.selectedCategoryText,
                ]}
              >
                {cat.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Category Content */}
        <ScrollView style={styles.categoryContent} showsVerticalScrollIndicator={false}>
          <View style={styles.bannerContainer}>
<View style={styles.bannerContainer}>
  {currentCategory.banners.map((banner, index) => (
    <Image
      key={index}
      source={{ uri: banner.image }}
      style={styles.banner}
      resizeMode="cover"
    />
  ))}
</View>

        </View>
          <Text style={styles.sectionTitle}>{currentCategory.title}</Text>

          {/* Products/Items */}
         <View style={styles.itemsContainer}>
  {currentCategory.items.map((item, index) => (
    <TouchableOpacity
      key={index}
      style={styles.itemCard}
      onPress={() =>
        navigation.navigate("ProductList", { category: currentCategory.title })
      }
    >
      {/* Item image instead of icon */}
      <Image source={{ uri: `${item.image}` }} style={styles.itemImage} resizeMode="contain" />
      <Text style={styles.itemName} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.itemOffer}>{item.offer}</Text>
    </TouchableOpacity>
  ))}
</View>

{/* Popular Section */}
<Text style={styles.sectionTitle}>
  Popular in {categories.find((c) => c.id === selectedCategory).name}
</Text>
<ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
  {currentCategory.items.map((item, index) => (
    <TouchableOpacity
      key={index}
      style={styles.popularItem}
      onPress={() =>
        navigation.navigate("ProductList", {
          category: currentCategory.title,
          item: item,
        })
      }
    >
      <Image source={{ uri: `${item.image}` }} style={styles.popularImage} resizeMode="contain" />
      <Text style={styles.popularText} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.popularOffer}>{item.offer}</Text>
    </TouchableOpacity>
  ))}
</ScrollView>

{/* Top Deals Section */}
<Text style={styles.sectionTitle}>Top Deals</Text>
<ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
  {currentCategory.items.slice(0, 4).map((item, index) => (
    <TouchableOpacity
      key={index}
      style={styles.dealItem}
      onPress={() =>
        navigation.navigate("ProductList", {
          category: currentCategory.title,
          item: item,
        })
      }
    >
      <Image source={{ uri: `${item.image}` }} style={styles.dealImage} resizeMode="contain" />
      <Text style={styles.dealText} numberOfLines={2}>
        {item.name}
      </Text>
      <Text style={styles.dealOffer}>{item.offer}</Text>
    </TouchableOpacity>
  ))}
</ScrollView>

        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff" 
  },
  header: { 
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  title: { 
    fontSize: 20, 
    fontWeight: "bold",
    color: '#2874f0'
  },
  searchButton: {
    color: '#2874f0',
    fontWeight: '500',
  },

  // Main container with sidebar and content
  contentContainer: {
    flex: 1,
    flexDirection: 'row',
  },

  // Sidebar
  categoriesSidebar: {
    width: '20%', // 10% of the screen width
    backgroundColor: '#f5f5f5',
    borderRightWidth: 1,
    borderRightColor: '#e0e0e0',
  },
  categoryItem: {
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedCategoryItem: {
    backgroundColor: '#fff',
    borderLeftWidth: 3,
    borderLeftColor: '#2874f0',
  },
  categoryIcon: {
    width: 20,
    height: 20,
    marginBottom: 3,
    borderRadius: 10,
  },
  categoryText: {
    fontSize: 10,
    textAlign: 'center',
    color: '#616161',
  },
  selectedCategoryText: {
    color: '#2874f0',
    fontWeight: '500',
    fontSize: 10,
  },

  // Main content
  categoryContent: {
    width: '90%',
    height: "auto" ,// Remaining 90% for main content
    padding: 10,
  },

  // Banner
  bannerContainer: {
    marginBottom: 15,
  },
  banner: {
    width: '100%',
    height: 150,
    borderRadius: 8,
    resizeMode: 'cover',
  },

  // Section titles
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#212121',
    marginLeft: 5,
  },

  // Items grid
  itemsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  itemCard: {
    width: '30%',
    alignItems: 'center',
    marginBottom: 15,
    padding: 5,
  },
  itemImage: {
    width: 80,
    height: 80,
    marginBottom: 8,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  itemName: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '500',
  },
  itemOffer: {
    fontSize: 11,
    color: '#388e3c',
    fontWeight: '500',
  },

  // Horizontal scroll sections
  horizontalScroll: {
    marginBottom: 20,
  },
  popularItem: {
    width: 120,
    marginRight: 15,
    alignItems: 'center',
    padding: 5,
  },
  popularImage: {
    width: 100,
    height: 100,
    marginBottom: 8,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  popularText: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '500',
  },
  popularOffer: {
    fontSize: 11,
    color: '#388e3c',
    fontWeight: '500',
  },

  // Deals section
  dealItem: {
    width: 140,
    marginRight: 15,
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  dealImage: {
    width: 120,
    height: 120,
    marginBottom: 8,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  dealText: {
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 4,
    fontWeight: '500',
  },
  dealOffer: {
    fontSize: 11,
    color: '#388e3c',
    fontWeight: '500',
  },
});
