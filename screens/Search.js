import React, { useState, useEffect } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Text,
  StyleSheet,
  ScrollView,
  Keyboard,
  ActivityIndicator,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useNavigation } from "@react-navigation/native";
import Voice from '@react-native-voice/voice';

const SearchScreen = () => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [filteredResults, setFilteredResults] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [products, setProducts] = useState([]);
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isRecording, setIsRecording] = useState(false);

  // Filter states
  const [priceRange, setPriceRange] = useState([0, 999999]);
  const [minRating, setMinRating] = useState(0);
  const [codOnly, setCodOnly] = useState(false);
  const [fastDelivery, setFastDelivery] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  const navigation = useNavigation();

  // --- Voice Setup ---
  useEffect(() => {
    Voice.onSpeechResults = (e) => {
      if (e.value && e.value.length > 0) {
        setQuery(e.value[0]);
        handleSearch(e.value[0]);
      }
    };
    return () => Voice.destroy().then(Voice.removeAllListeners);
  }, []);

  const startRecording = async () => {
    try {
      setIsRecording(true);
      await Voice.start('en-IN');
    } catch (e) {
      console.error(e);
    }
  };

  const stopRecording = async () => {
    setIsRecording(false);
    await Voice.stop();
  };

  // --- Fetch products ---
  const fetchProducts = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('http://192.168.0.100:5000/api/product');
      const data = await response.json();
      
      if (data.products) {
        setProducts(data.products);
        const uniqueCategories = ['All', ...new Set(data.products.map(item => item.category))];
        const uniqueBrands = ['All', ...new Set(data.products.map(item => item.brand))];
        setCategories(uniqueCategories);
        setBrands(uniqueBrands);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
      Alert.alert('Error', 'Failed to fetch products from server');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // --- Search ---
  const handleSearch = (customQuery) => {
    setIsSearchActive(true);
    const searchTerm = (customQuery || query).toLowerCase().trim();

    if (!searchTerm) {
      setFilteredResults([]);
      setHasSearched(false);
      return;
    }
    setHasSearched(true);

    let filtered = products.filter(item => 
      item.name.toLowerCase().includes(searchTerm) ||
      item.brand.toLowerCase().includes(searchTerm) ||
      item.category.toLowerCase().includes(searchTerm) ||
      (item.subcategory && item.subcategory.toLowerCase().includes(searchTerm))
    );

    // Category filter
    if (selectedCategory !== 'All') {
      filtered = filtered.filter(item => item.category === selectedCategory);
    }

    // Brand filter
    if (selectedBrand !== 'All') {
      filtered = filtered.filter(item => item.brand === selectedBrand);
    }

    // Price filter
    filtered = filtered.filter(item => item.price >= priceRange[0] && item.price <= priceRange[1]);

    // Rating filter
    if (minRating > 0) {
      filtered = filtered.filter(item => item.rating && item.rating >= minRating);
    }

    // COD filter
    if (codOnly) {
      filtered = filtered.filter(item => item.codAvailable);
    }

    // Fast delivery filter
    if (fastDelivery) {
      filtered = filtered.filter(item => item.deliveryTime && item.deliveryTime <= 2);
    }

    setResults(filtered);
    setFilteredResults(filtered);
  };

  const clearSearch = () => {
    setQuery('');
    setResults([]);
    setFilteredResults([]);
    setSelectedCategory('All');
    setSelectedBrand('All');
    setHasSearched(false);
    setIsSearchActive(false);
    Keyboard.dismiss();
  };

  const renderProductItem = ({ item }) => (
    <TouchableOpacity
      style={styles.productItem}
      onPress={() => navigation.navigate("ProductDetail", { productId: item.id })}
    >
      <View style={styles.productImageContainer}>
        {item.images?.length > 0 ? (
          <Image source={{ uri: item.images[0] }} style={styles.productImage} resizeMode="cover" />
        ) : (
          <View style={styles.placeholderImage}>
            <MaterialIcons name="image" size={40} color="#ccc" />
          </View>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.productBrand}>{item.brand}</Text>
        <Text style={styles.productCategory}>{item.category} • {item.subcategory || 'N/A'}</Text>
        <View style={styles.priceContainer}>
          <Text style={styles.productPrice}>₹{item.price.toLocaleString()}</Text>
          {item.originalPrice && item.originalPrice > item.price && (
            <Text style={styles.originalPrice}>₹{item.originalPrice.toLocaleString()}</Text>
          )}
        </View>
        {item.discountPercentage > 0 && (
          <Text style={styles.discountText}>{item.discountPercentage}% off</Text>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <MaterialIcons name="search" size={24} color="#888" style={styles.searchIcon} />
          <TextInput
            placeholder="Search products, brands and categories"
            placeholderTextColor="#888"
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            onFocus={() => setIsSearchActive(false)}
            onSubmitEditing={() => handleSearch()}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={clearSearch} style={styles.clearButton}>
              <MaterialIcons name="close" size={24} color="#888" />
            </TouchableOpacity>
          )}
          {/* Voice Search Mic */}
          <TouchableOpacity onPress={isRecording ? stopRecording : startRecording}>
            <MaterialIcons name={isRecording ? "mic-off" : "mic"} size={24} color={isRecording ? "red" : "#888"} />
          </TouchableOpacity>
        </View>
        <TouchableOpacity style={styles.searchButton} onPress={() => handleSearch()}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilterModal(true)}>
          <MaterialIcons name="tune" size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      {/* Filters Modal */}
      <Modal visible={showFilterModal} animationType="slide">
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Filters</Text>

          {/* Category */}
          <Text style={styles.filterLabel}>Category</Text>
          <ScrollView horizontal>
            {categories.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={selectedCategory === cat ? styles.filterChipTextActive : styles.filterChipText}>{cat}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Brand */}
          <Text style={styles.filterLabel}>Brand</Text>
          <ScrollView horizontal>
            {brands.map(brand => (
              <TouchableOpacity
                key={brand}
                style={[styles.filterChip, selectedBrand === brand && styles.filterChipActive]}
                onPress={() => setSelectedBrand(brand)}
              >
                <Text style={selectedBrand === brand ? styles.filterChipTextActive : styles.filterChipText}>{brand}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Price */}
          <Text style={styles.filterLabel}>Price</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 }}>
            <TouchableOpacity onPress={() => setPriceRange([0, 1000])}><Text>Under ₹1000</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setPriceRange([1000, 5000])}><Text>₹1000 - ₹5000</Text></TouchableOpacity>
            <TouchableOpacity onPress={() => setPriceRange([5000, 999999])}><Text>Above ₹5000</Text></TouchableOpacity>
          </View>

          {/* Rating */}
          <Text style={styles.filterLabel}>Rating</Text>
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            {[4, 3, 2].map(r => (
              <TouchableOpacity key={r} onPress={() => setMinRating(r)} style={[styles.filterChip, minRating === r && styles.filterChipActive]}>
                <Text style={minRating === r ? styles.filterChipTextActive : styles.filterChipText}>{r}★ & above</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* COD & Fast Delivery */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 }}>
            <TouchableOpacity onPress={() => setCodOnly(!codOnly)} style={[styles.filterChip, codOnly && styles.filterChipActive]}>
              <Text style={codOnly ? styles.filterChipTextActive : styles.filterChipText}>COD Available</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setFastDelivery(!fastDelivery)} style={[styles.filterChip, fastDelivery && styles.filterChipActive]}>
              <Text style={fastDelivery ? styles.filterChipTextActive : styles.filterChipText}>Fast Delivery</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.applyFilterBtn}
            onPress={() => { setShowFilterModal(false); handleSearch(); }}
          >
            <Text style={styles.applyFilterText}>Apply Filters</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* Results */}
      {isSearchActive && (
        isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007bff" />
            <Text>Loading products...</Text>
          </View>
        ) : hasSearched ? (
          <FlatList
            data={filteredResults}
            keyExtractor={(item) => item.id || item._id}
            renderItem={renderProductItem}
            contentContainerStyle={styles.productsList}
          />
        ) : null
      )}

      {/* AI Recommendations Placeholder */}
      {hasSearched && filteredResults.length > 0 && (
        <View style={styles.recoContainer}>
          <Text style={styles.recoTitle}>Bow’s Picks – Complete the Look</Text>
          <ScrollView horizontal>
            {filteredResults.slice(0, 3).map(item => (
              <View key={item.id} style={styles.recoCard}>
                <Image source={{ uri: item.images?.[0] }} style={styles.recoImage} />
                <Text numberOfLines={1}>{item.name}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  searchContainer: { flexDirection: 'row', padding: 10, backgroundColor: '#007bff' },
  searchInputContainer: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, paddingHorizontal: 8 },
  searchInput: { flex: 1, height: 40, fontSize: 16, color: '#333' },
  clearButton: { padding: 4 },
  searchButton: { marginLeft: 8, backgroundColor: '#0056b3', padding: 10, borderRadius: 6 },
  searchButtonText: { color: '#fff' },
  filterButton: { marginLeft: 8, backgroundColor: '#28a745', padding: 10, borderRadius: 6 },
  modalContainer: { flex: 1, padding: 20, backgroundColor: '#fff' },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  filterLabel: { fontSize: 16, fontWeight: '600', marginBottom: 8 },
  filterChip: { paddingHorizontal: 12, paddingVertical: 6, backgroundColor: '#eee', borderRadius: 20, marginRight: 8, marginBottom: 8 },
  filterChipActive: { backgroundColor: '#007bff' },
  filterChipText: { color: '#333' },
  filterChipTextActive: { color: '#fff' },
  applyFilterBtn: { marginTop: 20, backgroundColor: '#007bff', padding: 12, borderRadius: 6, alignItems: 'center' },
  applyFilterText: { color: '#fff', fontWeight: '600' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  productsList: { padding: 10 },
  productItem: { flexDirection: 'row', backgroundColor: '#fff', borderRadius: 12, marginBottom: 12, padding: 10, elevation: 2 },
  productImageContainer: { width: 80, height: 80, borderRadius: 8, overflow: 'hidden' },
  productImage: { width: '100%', height: '100%' },
  placeholderImage: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  productInfo: { flex: 1, marginLeft: 12 },
  productName: { fontSize: 16, fontWeight: '600' },
  productBrand: { fontSize: 14, color: '#6c757d' },
  productCategory: { fontSize: 12, color: '#868e96' },
  priceContainer: { flexDirection: 'row', alignItems: 'center' },
  productPrice: { fontSize: 16, fontWeight: '700', color: '#007bff' },
  originalPrice: { fontSize: 14, textDecorationLine: 'line-through', marginLeft: 8 },
  discountText: { fontSize: 12, color: '#28a745', fontWeight: '600' },
  recoContainer: { padding: 10, backgroundColor: '#fff' },
  recoTitle: { fontSize: 16, fontWeight: '700', marginBottom: 10 },
  recoCard: { width: 120, marginRight: 10, alignItems: 'center' },
  recoImage: { width: 100, height: 100, borderRadius: 8, marginBottom: 5 },
});

export default SearchScreen;
