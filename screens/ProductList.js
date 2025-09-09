import { Ionicons, MaterialIcons, FontAwesome } from '@expo/vector-icons';
import axios from 'axios';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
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
  View
} from 'react-native';

// Category normalization function
const normalizeCategory = (backendCategory) => {
  if (!backendCategory) return 'other';
  
  const lowerCaseCategory = backendCategory.toLowerCase();
  
 const categoryMap = {
  'Grocery': 'Grocery',
  'fruits': 'Grocery',
  'vegetables': 'Grocery',
  'staples': 'Grocery',

  'mobiles': 'Mobile',
  'Mobile & Accessories': 'Mobile',
  'mobile': 'Mobile',
  'smartphone': 'Mobile',
  'phones': 'Mobile',

  'fashion': 'Fashion',
  'clothing': 'Fashion',
  'shirts': 'Fashion',
  't-shirts': 'Fashion',
  'jeans': 'Fashion',
  'shoes': 'Fashion',
  'footwear': 'Fashion',

  'home': 'Home',
  'kitchen': 'Home',
  'furniture': 'Home',
  'decor': 'Home',

  'appliances': 'Appliances',
  'electronics': 'Appliances',
  'tv': 'Appliances',
  'refrigerator': 'Appliances',
  'washing machine': 'Appliances',

  'travel': 'Travel',
  'flights': 'Travel',
  'trains': 'Travel',
  'bus': 'Travel',
  'hotels': 'Travel',

  'toys': 'Toys',
  'games': 'Toys',
  'puzzles': 'Toys',

  'beauty': 'Beauty',
  'makeup': 'Beauty',
  'skincare': 'Beauty',
  'haircare': 'Beauty',
  'perfume': 'Beauty',
};

  
  return categoryMap[lowerCaseCategory] || lowerCaseCategory;
};

const ProductsList = ({ navigation,route  }) => {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
const [priceRange, setPriceRange] = useState([0, Infinity]);

  const [sortOption, setSortOption] = useState('featured');
  const [isFilterModalVisible, setIsFilterModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageErrors, setImageErrors] = useState({});
 const { category: initialCategory } = route.params || {};
 useEffect(() => {
  if (initialCategory) {
    // Normalize it once
    const normalized = normalizeCategory(initialCategory);
    setSelectedCategory(normalized);
  }
}, [initialCategory]);

  // Get unique categories from products
  const uniqueCategories = [
    'all', 
    ...new Set(
      (products || [])
        .map(p => p.category)
        .filter(Boolean)
        .map(normalizeCategory)
    )
  ];

  const categories = [
    { id: 'all', name: 'All Products' },
    ...uniqueCategories
      .filter(cat => cat !== 'all')
      .map(cat => ({
        id: cat,
        name: cat.charAt(0).toUpperCase() + cat.slice(1)
      }))
  ];

  const sortOptions = [
    { id: 'featured', name: 'Featured' },
    { id: 'price-low', name: 'Price: Low to High' },
    { id: 'price-high', name: 'Price: High to Low' },
    { id: 'rating', name: 'Top Rated' },
    { id: 'newest', name: 'Newest' },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
      
         const response = await axios.get('http://192.168.0.100:5000/api/product');
         console.log('Products API response:', response.data);
         const productsData = Array.isArray(response.data)
           ? response.data
          : Array.isArray(response.data?.products)
          ? response.data.products
          : [];

        //const productsData = mockProducts.products;

        if (!Array.isArray(productsData)) {
          throw new Error('Invalid products data format');
        }

        // Normalize categories
        const normalizedProducts = productsData.map(product => ({
          ...product,
          category: normalizeCategory(product.category)
        }));

        setProducts(normalizedProducts);
        setFilteredProducts(normalizedProducts);
        setError(null);
      } catch (error) {
        console.error('Failed to fetch products:', error.message);
        setError('Failed to load products. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  useEffect(() => {
    if (!Array.isArray(products)) return;

    let result = [...products];

    // Category filter
    if (selectedCategory !== 'all') {
      result = result.filter(product => 
        product.category === selectedCategory
      );
    }

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(product =>
        (product.name?.toLowerCase().includes(query)) ||
        (product.description?.toLowerCase().includes(query)) ||
        (product.brand?.toLowerCase().includes(query))
      );
    }

    // Price filter
    result = result.filter(product => 
      product.price >= priceRange[0] && 
      product.price <= priceRange[1]
    );

    // Sorting
    result.sort((a, b) => {
      switch (sortOption) {
        case 'price-low':
          return (a.price || 0) - (b.price || 0);
        case 'price-high':
          return (b.price || 0) - (a.price || 0);
        case 'rating':
          return (b.rating || 0) - (a.rating || 0);
        case 'newest':
          return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        default:
          return 0;
      }
    });

    setFilteredProducts(result);
  }, [products, selectedCategory, searchQuery, priceRange, sortOption]);

  const handleImageError = (productId) => {
    setImageErrors(prev => ({ ...prev, [productId]: true }));
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price || 0).toFixed(2)}`;
  };

  const renderCategoryTab = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.categoryTab,
        selectedCategory === item.id && styles.selectedCategoryTab
      ]}
      onPress={() => setSelectedCategory(item.id)}
    >
      <Text style={selectedCategory === item.id ? 
        styles.selectedCategoryTabText : 
        styles.categoryTabText
      }>
        {item.name}
      </Text>
    </TouchableOpacity>
  );

  const renderProductItem = ({ item }) => {
    const imageUrl = item.image 
      ? `https://via.placeholder.com/300?text=${encodeURIComponent(item.name)}`
      : null;
    
    const hasDiscount = item.originalPrice && item.price < item.originalPrice;
    
    return (
      <TouchableOpacity 
        style={styles.productCard}
        onPress={() => navigation.navigate('ProductDetail', { productId: item._id })}
      >
        <View style={styles.imageContainer}>
          <Image 
              source={{ uri: `${item.images[0]}` }}
              style={styles.productImage}
              onError={() => handleImageError(item._id)}
            />
          
          {item.isNewArrival && (
            <View style={[styles.badge, styles.newBadge]}>
              <Text style={styles.badgeText}>NEW</Text>
            </View>
          )}
          
          {hasDiscount && (
            <View style={[styles.badge, styles.discountBadge]}>
              <Text style={styles.badgeText}>{item.discountPercentage}% OFF</Text>
            </View>
          )}
        </View>
        
        <View style={styles.productInfo}>
          <Text style={styles.productBrand}>{item.brand || 'Brand'}</Text>
          <Text style={styles.productName} numberOfLines={2}>
            {item.name || 'Unnamed Product'}
          </Text>
          
          <View style={styles.ratingContainer}>
            <View style={styles.stars}>
              {[1, 2, 3, 4, 5].map((star) => (
                <FontAwesome 
                  key={star} 
                  name={star <= Math.floor(item.rating || 0) ? 'star' : 'star-o'} 
                  size={14} 
                  color="#FFD700" 
                />
              ))}
            </View>
            <Text style={styles.ratingText}>({item.reviewCount || 0})</Text>
          </View>
          
          <View style={styles.priceContainer}>
            {hasDiscount ? (
              <>
                <Text style={styles.productPrice}>{formatPrice(item.price)}</Text>
                <Text style={styles.originalPrice}>{formatPrice(item.originalPrice)}</Text>
              </>
            ) : (
              <Text style={styles.productPrice}>{formatPrice(item.price)}</Text>
            )}
          </View>
          
          {item.stock > 0 ? (
            <Text style={styles.stockText}>
              {item.stock > 10 ? 'In Stock' : `Only ${item.stock} left!`}
            </Text>
          ) : (
            <Text style={styles.outOfStock}>Out of Stock</Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Products</Text>
   
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color="#6c757d" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search products..."
          placeholderTextColor="#6c757d"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity 
          style={styles.filterButton}
          onPress={() => setIsFilterModalVisible(true)}
        >
          <MaterialIcons name="filter-list" size={24} color="#14213d" />
        </TouchableOpacity>
      </View>

      {/* Category Tabs */}
      <View style={styles.categoryContainer}>
        <FlatList
          horizontal
          data={categories}
          renderItem={renderCategoryTab}
          keyExtractor={(item) => item.id}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryList}
        />
      </View>

      {/* Results Info */}
      <View style={styles.resultsContainer}>
        <Text style={styles.resultsText}>
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'} Found
        </Text>
        <TouchableOpacity 
          style={styles.sortButton}
          onPress={() => setIsFilterModalVisible(true)}
        >
          <Text style={styles.sortText}>Sort: {sortOptions.find(opt => opt.id === sortOption)?.name}</Text>
          <MaterialIcons name="keyboard-arrow-down" size={20} color="#14213d" />
        </TouchableOpacity>
      </View>

      {/* Products Grid */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#14213d" />
          <Text style={styles.loadingText}>Loading Products...</Text>
        </View>
      ) : error ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="error-outline" size={60} color="#e63946" />
          <Text style={styles.emptyText}>Load Failed</Text>
          <Text style={styles.emptySubtext}>{error}</Text>
          <TouchableOpacity 
            style={styles.resetButton}
            onPress={() => {
              setIsLoading(true);
              setError(null);
              // In real app, you would call the API again
              setTimeout(() => setIsLoading(false), 1000);
            }}
          >
            <Text style={styles.resetButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : filteredProducts.length === 0 ? (
        <View style={styles.emptyContainer}>
          <MaterialIcons name="search-off" size={60} color="#e9ecef" />
          <Text style={styles.emptyText}>No products found</Text>
          <Text style={styles.emptySubtext}>Try adjusting your filters or search</Text>
          <TouchableOpacity 
            style={styles.resetButton}
            onPress={() => {
              setSelectedCategory('all');
              setSearchQuery('');
              setPriceRange([0, 500]);
              setSortOption('featured');
            }}
          >
            <Text style={styles.resetButtonText}>Reset Filters</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredProducts}
          renderItem={renderProductItem}
          keyExtractor={(item) => item._id}
          numColumns={2}
          columnWrapperStyle={styles.columnWrapper}
          contentContainerStyle={styles.productsGrid}
        />
      )}

      {/* Filter Modal */}
      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent={false}
        onRequestClose={() => setIsFilterModalVisible(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Filter & Sort</Text>
            <TouchableOpacity onPress={() => setIsFilterModalVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            {/* Sort Options */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Sort By</Text>
              <View style={styles.sortOptions}>
                {sortOptions.map(option => (
                  <TouchableOpacity
                    key={option.id}
                    style={[
                      styles.sortOption,
                      sortOption === option.id && styles.selectedSortOption
                    ]}
                    onPress={() => setSortOption(option.id)}
                  >
                    <Text style={sortOption === option.id ? 
                      styles.selectedSortText : styles.sortText
                    }>
                      {option.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Price Range */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Price Range</Text>
              <View style={styles.priceRangeContainer}>
                <Text style={styles.priceRangeText}>
                  ₹{priceRange[0]} - ₹{priceRange[1]}
                </Text>
              </View>
             <View>
  {/* Manual Input Fields */}
  <View style={styles.inputContainer}>
    <TextInput
      style={styles.input}
      placeholder="Min ₹"
      keyboardType="numeric"
      value={priceRange[0]?.toString()}
      onChangeText={(text) => setPriceRange([Number(text) || 0, priceRange[1]])}
    />
    <TextInput
      style={styles.input}
      placeholder="Max ₹"
      keyboardType="numeric"
      value={priceRange[1]?.toString()}
      onChangeText={(text) => setPriceRange([priceRange[0], Number(text) || 0])}
    />
  </View>

</View>

            </View>

            {/* Categories */}
            <View style={styles.filterSection}>
              <Text style={styles.filterSectionTitle}>Categories</Text>
              <View style={styles.categoriesGrid}>
                {categories.filter(cat => cat.id !== 'all').map(category => (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryButton,
                      selectedCategory === category.id && styles.selectedCategoryButton
                    ]}
                    onPress={() => setSelectedCategory(category.id)}
                  >
                    <Text style={selectedCategory === category.id ? 
                      styles.selectedCategoryButtonText : styles.categoryButtonText
                    }>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </ScrollView>

          <View style={styles.modalFooter}>
            <TouchableOpacity 
              style={styles.resetButton}
              onPress={() => {
                setSelectedCategory('all');
                setPriceRange([0, Infinity]);
                setSortOption('featured');
              }}
            >
              <Text style={styles.resetButtonText}>Reset All</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.applyButton}
              onPress={() => setIsFilterModalVisible(false)}
            >
              <Text style={styles.applyButtonText}>Apply Filters</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#14213d',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    fontFamily: 'sans-serif-condensed',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    paddingVertical: 15,
    backgroundColor: '#fff',
    marginHorizontal: 15,
    marginTop: 15,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    position: 'absolute',
    left: 25,
    zIndex: 1,
  },
  searchInput: {
    flex: 1,
    height: 45,
    backgroundColor: '#f8f9fa',
    borderRadius: 10,
    paddingLeft: 40,
    paddingRight: 10,
    fontSize: 16,
    color: '#212529',
    fontFamily: 'sans-serif',
  },
  filterButton: {
    marginLeft: 10,
    padding: 8,
    backgroundColor: '#e5e5e5',
    borderRadius: 8,
  },
  categoryContainer: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    marginTop: 10,
    marginHorizontal: 15,
    borderRadius: 12,
    elevation: 2,
  },
  categoryList: {
    paddingHorizontal: 10,
  },
  categoryTab: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
    borderRadius: 20,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedCategoryTab: {
    backgroundColor: '#14213d',
    borderColor: '#14213d',
  },
  categoryTabText: {
    color: '#6c757d',
    fontSize: 14,
    fontFamily: 'sans-serif',
  },
  selectedCategoryTabText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
  },
  resultsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    paddingBottom: 5,
  },
  resultsText: {
    fontSize: 14,
    color: '#6c757d',
    fontFamily: 'sans-serif',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e5e5e5',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  sortText: {
    color: '#14213d',
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
    marginRight: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 15,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#6c757d',
    fontFamily: 'sans-serif',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    margin: 15,
    borderRadius: 15,
  },
  inputContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 10,
},
input: {
  flex: 1,
  borderWidth: 1,
  borderColor: '#ccc',
  borderRadius: 5,
  padding: 8,
  marginRight: 8
},

  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#212529',
    marginTop: 10,
    fontFamily: 'sans-serif-medium',
  },
  emptySubtext: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 20,
    fontFamily: 'sans-serif',
  },
  resetButton: {
    backgroundColor: '#14213d',
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 8,
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
  },
  productsGrid: {
    padding: 10,
    paddingBottom: 20,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal: 5,
  },
  productCard: {
    width: Dimensions.get('window').width / 2 - 15,
    backgroundColor: '#fff',
    borderRadius: 15,
    overflow: 'hidden',
    marginHorizontal: 5,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
  },
  imageContainer: {
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: 170,
    resizeMode: 'cover',
    backgroundColor: '#f8f9fa',
  },
  imageErrorContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e9ecef',
  },
  badge: {
    position: 'absolute',
    top: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  discountBadge: {
    right: 10,
    backgroundColor: '#e63946',
  },
  newBadge: {
    left: 10,
    backgroundColor: '#2a9d8f',
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    fontFamily: 'sans-serif-medium',
  },
  productInfo: {
    padding: 12,
  },
  productBrand: {
    fontSize: 12,
    color: '#6c757d',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
    fontFamily: 'sans-serif',
  },
  productName: {
    fontSize: 16,
    color: '#212529',
    fontWeight: '600',
    marginBottom: 8,
    fontFamily: 'sans-serif-medium',
    lineHeight: 20,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stars: {
    flexDirection: 'row',
    marginRight: 5,
  },
  ratingText: {
    fontSize: 12,
    color: '#6c757d',
    fontFamily: 'sans-serif',
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  productPrice: {
    fontSize: 18,
    color: '#14213d',
    fontWeight: '700',
    fontFamily: 'sans-serif-medium',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    color: '#6c757d',
    textDecorationLine: 'line-through',
    fontFamily: 'sans-serif',
  },
  stockText: {
    fontSize: 12,
    color: '#2a9d8f',
    fontFamily: 'sans-serif',
  },
  outOfStock: {
    fontSize: 12,
    color: '#e63946',
    fontFamily: 'sans-serif',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    backgroundColor: '#14213d',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'sans-serif-medium',
  },
  modalContent: {
    padding: 15,
  },
  filterSection: {
    marginBottom: 25,
  },
  filterSectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#14213d',
    marginBottom: 15,
    fontFamily: 'sans-serif-medium',
  },
  sortOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  sortOption: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedSortOption: {
    backgroundColor: '#14213d',
    borderColor: '#14213d',
  },
  sortText: {
    color: '#6c757d',
    fontFamily: 'sans-serif',
  },
  selectedSortText: {
    color: '#fff',
    fontFamily: 'sans-serif-medium',
  },
  priceRangeContainer: {
    alignItems: 'center',
    marginBottom: 15,
  },
  priceRangeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14213d',
    fontFamily: 'sans-serif-medium',
  },
  priceRangeButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priceRangeButton: {
    flex: 1,
    paddingVertical: 12,
    marginHorizontal: 5,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  activePriceButton: {
    backgroundColor: '#e5e5e5',
    borderColor: '#14213d',
  },
  priceRangeButtonText: {
    color: '#212529',
    fontSize: 14,
    fontFamily: 'sans-serif',
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryButton: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    marginRight: 12,
    marginBottom: 12,
    borderRadius: 10,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#e9ecef',
  },
  selectedCategoryButton: {
    backgroundColor: '#14213d',
    borderColor: '#14213d',
  },
  categoryButtonText: {
    color: '#6c757d',
    fontFamily: 'sans-serif',
  },
  selectedCategoryButtonText: {
    color: '#fff',
    fontFamily: 'sans-serif-medium',
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#e9ecef',
  },
  applyButton: {
    backgroundColor: '#14213d',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderRadius: 10,
    flex: 1,
    marginLeft: 10,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
  },
});

export default ProductsList;