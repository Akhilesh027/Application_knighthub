// ProductDetailPage.js
import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  Share,
  Animated,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
  Platform
} from "react-native";
import { useRoute, useNavigation } from "@react-navigation/native";
import Ionicons from "react-native-vector-icons/Ionicons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://192.168.0.100:5000/api";
const { width } = Dimensions.get('window');
const IMAGE_HEIGHT = width * 0.75;

const ProductDetailPage = () => {
  const route = useRoute();
  const navigation = useNavigation();

  const passedProduct = route.params?.product;
  const productId = route.params?.productId || passedProduct?.id;
  const [product, setProduct] = useState(passedProduct || null);
  const [loading, setLoading] = useState(!passedProduct);
  const [mainImage, setMainImage] = useState(null);
  const [inWishlist, setInWishlist] = useState(false);
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedSize, setSelectedSize] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [assignedOffers, setAssignedOffers] = useState([]);
  const [selectedOffers, setSelectedOffers] = useState([]);
  const [loadingOffers, setLoadingOffers] = useState(false);
  const [cartPressed, setCartPressed] = useState(false);
  const [buyPressed, setBuyPressed] = useState(false);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scrollY = useRef(new Animated.Value(0)).current;
 
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [mainImage]);

  const changeMainImage = (img) => {
    fadeAnim.setValue(0);
    setMainImage(img);
  };

  const shareProduct = () => {
    Share.share({
      message: `Check out this product: ${product.name} - ${product.description}`,
      url: `http://yourwebsite.com/products/${product._id}`,
      title: product.name
    });
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalfStar = rating % 1 >= 0.5;
    
    for (let i = 1; i <= 5; i++) {
      if (i <= fullStars) {
        stars.push(<FontAwesome key={i} name="star" size={14} color="#FFD700" />);
      } else if (i === fullStars + 1 && hasHalfStar) {
        stars.push(<FontAwesome key={i} name="star-half-full" size={14} color="#FFD700" />);
      } else {
        stars.push(<FontAwesome key={i} name="star-o" size={14} color="#FFD700" />);
      }
    }
    
    return (
      <View style={styles.ratingContainer}>
        <View style={styles.stars}>{stars}</View>
        <Text style={styles.ratingText}>({product.reviewCount || 0})</Text>
      </View>
    );
  };

  const formatPrice = (price) => {
    return `₹${parseFloat(price || 0).toLocaleString('en-IN')}`;
  };

  // Calculate total price including offers and quantity
  const calculateTotalPrice = () => {
    const productPrice = product.price || 0;
    const offersTotal = selectedOffers.reduce((sum, offerId) => {
      const offer = assignedOffers.find(o => o._id === offerId);
      return sum + (offer?.price || 0);
    }, 0);
    
    return (productPrice * quantity) + offersTotal;
  };

  useEffect(() => {
    if (!product && productId) {
      axios
        .get(`${API_BASE_URL}/products/${productId}`)
        .then((res) => {
          const p = res.data;
          setProduct(p);
          setMainImage({ uri: p.images?.[0] || p.image });
          setSelectedColor(p.colors?.[0] || null);
          setSelectedSize(p.sizes?.[0] || null);
          fetchRelatedProducts(p.category);
        })
        .catch(() => Alert.alert("Error", "Unable to load product details"))
        .finally(() => setLoading(false));
    } else if (passedProduct) {
      setMainImage({ uri: passedProduct.images?.[0] || passedProduct.image });
      setSelectedColor(passedProduct.colors?.[0] || null);
      setSelectedSize(passedProduct.sizes?.[0] || null);
      fetchRelatedProducts(passedProduct.category);
    }
  }, [productId]);

  // Fetch related products
  const fetchRelatedProducts = async (category) => {
    if (!category) return;
    
    setLoadingRelated(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/products?category=${category}&limit=10`
      );
      setRelatedProducts(response.data.products || []);
    } catch (error) {
      console.error("Failed to fetch related products:", error);
    } finally {
      setLoadingRelated(false);
    }
  };

  // Reusable function to get vendorId safely
  const getVendorId = () => product.vendorId || product.vendor?._id || product.vendor?.id || null;
  
  const addToCart = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) {
        Alert.alert("Error", "User ID not found. Please log in.");
        return;
      }

      const vendorId = getVendorId();
      if (!vendorId) {
        Alert.alert("Error", "Vendor ID missing");
        return;
      }

      const payload = {
        userId,
        productId: product._id || product.id,
        quantity: quantity || 1,
        vendorId,
        productDetails: {
          name: product.name,
          brand: product.brand,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.images[0],
          category: product.category,
          discountPercentage: product.discountPercentage,
        },
      };

      console.log("Cart payload =>", payload);

      await axios.post(`${API_BASE_URL}/cart/add`, payload);

      Alert.alert("Added to Cart", "Product added to your cart successfully!");
    } catch (error) {
      console.log("Cart add error =>", error.response?.data);
      Alert.alert("Error", error.response?.data?.message || "Failed to add to cart");
    }
  };

  const handleBuyNow = () => {
    const vendorId = getVendorId();
    if (!vendorId) {
      Alert.alert("Error", "Vendor ID is missing for this product");
      return;
    }

    const billingProduct = {
      _id: product._id || product.id,
      name: product.name || "Unnamed Product",
      price: product.price || 0,
      // Ensure images is always an array
      images: Array.isArray(product.images[0])
        ? product.images[0]
        : product.images[0]
        ? [product.images[0]]
        : [],
      description: product.description || "",
      features: product.features || [],
      vendorId: vendorId,
    };

    navigation.navigate("BillNow", {
      product: billingProduct,
      quantity: quantity || 1,
      selectedOffers: selectedOffers.map(offerId => {
        const offer = assignedOffers.find(o => o._id === offerId);
        return {
          id: offer._id,
          name: offer.name,
          price: offer.price,
          vendorId: offer.vendorId,
          type: "offer"
        };
      }),
      // Add these for backward compatibility
      selectedSize,
      selectedColor,
      totalPrice: calculateTotalPrice(),
    });
  };

  useEffect(() => {
    if (product && product._id) {
      fetchAssignedOffers();
    }
  }, [product]);
  
  const fetchAssignedOffers = async () => {
    setLoadingOffers(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/products/${product._id}/offers`
      );
      setAssignedOffers(response.data || []);
    } catch (error) {
      console.error("Failed to fetch offers:", error);
    } finally {
      setLoadingOffers(false);
    }
  };

  const toggleOfferSelection = (offerId) => {
    setSelectedOffers(prev => 
      prev.includes(offerId) 
        ? prev.filter(id => id !== offerId) 
        : [...prev, offerId]
    );
  };

  const addToWishlist = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) {
        Alert.alert("Error", "User ID not found. Please log in.");
        return;
      }

      const payload = {
        userId,
        productId: product._id || product.id,
        vendorId: product.vendorId || product.vendor?._id || product.vendor?.id || null,
        productDetails: {
          name: product.name,
          brand: product.brand,
          price: product.price,
          originalPrice: product.originalPrice,
          image: product.image, // Absolute URL
          category: product.category,
          discountPercentage: product.discountPercentage,
        },
      };

      const response = await axios.post(`${API_BASE_URL}/wishlist/add`, payload);

      if (response.status === 200) {
        setInWishlist(true);
        Alert.alert("Added to Wishlist", `${product.name} was added to your wishlist!`);
      }
    } catch (error) {
      Alert.alert("Error", error.response?.data?.message || "Failed to add to wishlist");
    }
  };

  const increaseQuantity = () => setQuantity((q) => q + 1);
  const decreaseQuantity = () => setQuantity((q) => Math.max(1, q - 1));

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2874f0" />
      </SafeAreaView>
    );
  }
  if (!product) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text>No product details available</Text>
      </SafeAreaView>
    );
  }

  const productImages = product.images?.length
    ? product.images.map((img) => ({ uri: img }))
    : [{ uri: product.image }];
    
  const discountPercentage = product.originalPrice 
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 150],
    outputRange: [0, 1],
    extrapolate: 'clamp'
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Fixed Header */}
      <Animated.View style={[styles.header, { opacity: headerOpacity }]}>
        <TouchableOpacity 
          style={styles.headerButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {product.name}
        </Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.headerIconButton} onPress={shareProduct}>
            <Ionicons name="share-social-outline" size={20} color="#fff" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.headerIconButton} onPress={addToWishlist}>
            <MaterialIcons 
              name={inWishlist ? "favorite" : "favorite-border"} 
              size={20} 
              color={inWishlist ? "#ff6161" : "#fff"} 
            />
          </TouchableOpacity>
        </View>
      </Animated.View>

      <Animated.ScrollView 
        style={styles.container}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
      >
        {/* Image Section */}
        <View style={styles.imageSection}>
          <View style={styles.mainImageContainer}>
            <Animated.View style={[styles.mainImageWrapper, { opacity: fadeAnim }]}>
              <Image
                source={{ uri: mainImage?.uri || product.images?.[0] || product.image }}
                style={styles.mainImage}
                resizeMode="contain"
              />
              
              {/* Discount Badge */}
              {discountPercentage > 0 && (
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>{discountPercentage}% OFF</Text>
                </View>
              )}
            </Animated.View>

            {/* Floating Action Buttons */}
            <View style={styles.floatingActions}>
              <TouchableOpacity style={styles.floatingActionBtn} onPress={shareProduct}>
                <Ionicons name="share-social-outline" size={20} color="#2874f0" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.floatingActionBtn} onPress={addToWishlist}>
                <MaterialIcons 
                  name={inWishlist ? "favorite" : "favorite-border"} 
                  size={20} 
                  color={inWishlist ? "#ff6161" : "#2874f0"} 
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Thumbnails */}
          {productImages.length > 1 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.thumbnailsContainer}
              contentContainerStyle={styles.thumbnailsContent}
            >
              {productImages.map((img, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.thumbnail, mainImage?.uri === img.uri && styles.activeThumbnail]}
                  onPress={() => changeMainImage(img)}
                >
                  <Image source={img} style={styles.thumbnailImage} />
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Product Info Card */}
        <View style={styles.card}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{formatPrice(product.price)}</Text>
            {product.originalPrice && (
              <Text style={styles.originalPrice}>{formatPrice(product.originalPrice)}</Text>
            )}
            {discountPercentage > 0 && (
              <View style={styles.inlineDiscountBadge}>
                <Text style={styles.inlineDiscountText}>{discountPercentage}% off</Text>
              </View>
            )}
          </View>

          <Text style={styles.productName}>{product.name}</Text>
          
          {renderStars(product.rating)}
          
          {/* Offers tag */}
          {assignedOffers.length > 0 && (
            <View style={styles.offersTag}>
              <Text style={styles.offersTagText}>Offers available</Text>
            </View>
          )}

          {/* Stock Status */}
          <View style={styles.stockContainer}>
            <Ionicons name="checkmark-circle" size={16} color="#388e3c" />
            <Text style={styles.stockText}>
              {product.stock > 10 
                ? "In Stock" 
                : product.stock > 0 
                  ? `Only ${product.stock} left!` 
                  : "Out of Stock"}
            </Text>
          </View>
        </View>

        {/* Selection Card */}
        <View style={styles.card}>
          {/* Color Options */}
          {product.colors?.length > 0 && (
            <View style={styles.selectionSection}>
              <Text style={styles.sectionTitle}>Color: {selectedColor}</Text>
              <View style={styles.colorsContainer}>
                {product.colors.map((color, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[
                      styles.colorOption,
                      { backgroundColor: color.toLowerCase() },
                      selectedColor === color && styles.selectedColor,
                    ]}
                    onPress={() => setSelectedColor(color)}
                  />
                ))}
              </View>
            </View>
          )}

          {/* Size Options */}
          {product.sizes?.length > 0 && (
            <View style={styles.selectionSection}>
              <Text style={styles.sectionTitle}>Size: {selectedSize}</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                style={styles.sizesContainer}
              >
                {product.sizes.map((size, idx) => (
                  <TouchableOpacity
                    key={idx}
                    style={[styles.sizeOption, selectedSize === size && styles.selectedSize]}
                    onPress={() => setSelectedSize(size)}
                  >
                    <Text
                      style={[
                        styles.sizeText,
                        selectedSize === size && styles.selectedSizeText,
                      ]}
                    >
                      {size}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Quantity Selector */}
          <View style={styles.quantitySection}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity 
                style={styles.qtyButton} 
                onPress={decreaseQuantity}
                disabled={quantity <= 1}
              >
                <Text style={[styles.qtyText, quantity <= 1 && styles.disabledQty]}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity style={styles.qtyButton} onPress={increaseQuantity}>
                <Text style={styles.qtyText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Offers Section */}
        {assignedOffers.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Special Offers</Text>
            <Text style={styles.sectionSubtitle}>Add these to your purchase</Text>
            
            {loadingOffers ? (
              <ActivityIndicator size="small" color="#2874f0" />
            ) : (
              <View style={styles.offersContainer}>
                {assignedOffers.map(offer => (
                  <TouchableOpacity 
                    key={offer._id}
                    style={[
                      styles.offerCard,
                      selectedOffers.includes(offer._id) && styles.selectedOffer
                    ]}
                    onPress={() => toggleOfferSelection(offer._id)}
                  >
                    <View style={styles.offerHeader}>
                      <Text style={styles.offerName}>{offer.name}</Text>
                      <Text style={styles.offerPrice}>+ ₹{offer.price.toLocaleString('en-IN')}</Text>
                    </View>
                    
                    {offer.discountPercentage > 0 && (
                      <View style={styles.offerDiscountBadge}>
                        <Text style={styles.offerDiscountText}>
                          {offer.discountPercentage}% OFF
                        </Text>
                      </View>
                    )}
                    
                    <Text style={styles.offerDescription} numberOfLines={2}>
                      {offer.description}
                    </Text>
                    
                    {offer.validity && (
                      <Text style={styles.offerValidity}>
                        Valid until: {new Date(offer.validity).toLocaleDateString()}
                      </Text>
                    )}
                    
                    <View style={styles.offerCheckbox}>
                      {selectedOffers.includes(offer._id) ? (
                        <Ionicons name="checkbox" size={20} color="#2874f0" />
                      ) : (
                        <Ionicons name="square-outline" size={20} color="#777" />
                      )}
                      <Text style={styles.offerSelectText}>
                        {selectedOffers.includes(offer._id) 
                          ? "Selected" 
                          : "Add to purchase"}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        )}

        {/* Product Details Card */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Product Details</Text>
          
          {/* Description */}
          <Text style={styles.description}>{product.description}</Text>

          {/* Features */}
          {product.features?.length > 0 && (
            <>
              <Text style={styles.sectionSubtitle}>Key Features</Text>
              <View style={styles.featuresContainer}>
                {product.features.map((f, i) => (
                  <View key={i} style={styles.featureItem}>
                    <View style={styles.featureBullet} />
                    <Text style={styles.featureText}>{f}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>

        {/* Delivery & Return Info Card */}
        <View style={styles.card}>
          <View style={styles.infoRow}>
            <Ionicons name="time-outline" size={20} color="#2874f0" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Delivery</Text>
              <Text style={styles.infoText}>{product.deliveryInfo || "2-3 business days"}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <MaterialIcons name="assignment-return" size={20} color="#2874f0" />
            <View style={styles.infoTextContainer}>
              <Text style={styles.infoTitle}>Return Policy</Text>
              <Text style={styles.infoText}>{product.returnPolicy || "30 days money back guarantee"}</Text>
            </View>
          </View>
        </View>

        {relatedProducts.length > 0 && (
  <View style={styles.card}>
    <Text style={styles.sectionTitle}>Similar Products</Text>
    {loadingRelated ? (
      <ActivityIndicator size="small" color="#2874f0" style={styles.loader} />
    ) : (
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.relatedProductsContainer}
      >
        {relatedProducts.map((item) => (
          <TouchableOpacity 
            key={item._id} 
            style={styles.relatedProductCard}
            onPress={() => navigation.replace('ProductDetail', { productId: item._id })}
          >
            <View style={styles.imageContainer}>
              <Image 
                source={{ uri: item.images?.[0] || item.image }} 
                style={styles.relatedProductImage}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.relatedProductName} numberOfLines={2}>
              {item.name}
            </Text>
            <View style={styles.relatedProductPrice}>
              <Text style={styles.relatedProductCurrentPrice}>
                ₹{parseFloat(item.price || 0).toLocaleString('en-IN')}
              </Text>
              {item.originalPrice && item.originalPrice > item.price && (
                <Text style={styles.relatedProductOriginalPrice}>
                  ₹{parseFloat(item.originalPrice).toLocaleString('en-IN')}
                </Text>
              )}
            </View>
            {item.originalPrice && item.originalPrice > item.price && (
              <View style={styles.relatedProductDiscount}>
                <Text style={styles.relatedProductDiscountText}>
                  {Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)}% off
                </Text>
              </View>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    )}
  </View>
)}
        {/* Spacer for bottom action bar */}
        <View style={styles.spacer} />
      </Animated.ScrollView>

      {/* Bottom Action Bar */}
      <View style={styles.actionBar}>
        <View style={styles.actionBarPrice}>
          <Text style={styles.totalPriceLabel}>Total:</Text>
          <Text style={styles.totalPriceValue}>{formatPrice(calculateTotalPrice())}</Text>
        </View>
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.cartButton,
              { backgroundColor: cartPressed ? "#2874f0" : "#fff" },
            ]}
            onPress={() => {
              setCartPressed(!cartPressed);
              addToCart();
            }}
          >
            <Ionicons
              name="cart-outline"
              size={20}
              color={cartPressed ? "#fff" : "#2874f0"}
            />
            <Text
              style={[
                styles.cartButtonText,
                { color: cartPressed ? "#fff" : "#2874f0" },
              ]}
            >
              ADD TO CART
            </Text>
          </TouchableOpacity>

          {/* Buy Button */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.buyButton,
              { backgroundColor: buyPressed ? "#fb8c42" : "#fb641b" },
            ]}
            onPress={() => {
              setBuyPressed(!buyPressed);
              handleBuyNow();
            }}
          >
            <Text style={styles.buyButtonText}>BUY NOW</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f1f3f6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff'
  },
  header: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#2874f0',
    zIndex: 100,
    paddingTop: Platform.OS === 'ios' ? 50 : 12,
  },
  headerButton: {
    padding: 4,
    marginRight: 16,
  },
  headerTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  headerIcons: {
    flexDirection: 'row',
  },
  headerIconButton: {
    padding: 4,
    marginLeft: 12,
  },
  container: {
    flex: 1,
  },
  imageSection: {
    backgroundColor: '#fff',
    marginBottom: 8,
  },
  mainImageContainer: {
    height: IMAGE_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
    position: 'relative',
  },
  mainImageWrapper: {
    width: '100%',
    height: '100%',
  },
  mainImage: {
    width: '100%',
    height: '100%',
  },
  floatingActions: {
    position: 'absolute',
    right: 16,
    top: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  floatingActionBtn: {
    padding: 8,
    marginVertical: 4,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: '#ff6161',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  discountText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  thumbnailsContainer: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  thumbnailsContent: {
    paddingHorizontal: 4,
  },
  thumbnail: {
    width: 60,
    height: 60,
    marginRight: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    overflow: 'hidden',
  },
  activeThumbnail: {
    borderColor: '#2874f0',
    borderWidth: 2,
  },
  thumbnailImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 4,
    marginHorizontal: 8,
    marginBottom: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  price: {
    fontSize: 22,
    fontWeight: '700',
    color: '#212121',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 16,
    color: '#878787',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  inlineDiscountBadge: {
    backgroundColor: 'rgba(255, 97, 97, 0.1)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
  },
  inlineDiscountText: {
    color: '#ff6161',
    fontWeight: '700',
    fontSize: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 8,
    lineHeight: 24,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  stars: {
    flexDirection: 'row',
    marginRight: 8,
  },
  ratingText: {
    fontSize: 14,
    color: '#878787',
  },
  offersTag: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#2874f0',
    borderRadius: 4,
    paddingVertical: 2,
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  offersTagText: {
    color: '#2874f0',
    fontSize: 12,
    fontWeight: '500',
  },
  stockContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  stockText: {
    fontSize: 14,
    color: '#388e3c',
    marginLeft: 6,
    fontWeight: '500',
  },
  selectionSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: '#878787',
    marginBottom: 12,
  },
  colorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 4,
  },
  colorOption: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginRight: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  selectedColor: {
    borderWidth: 2,
    borderColor: '#2874f0',
  },
  sizesContainer: {
    marginBottom: 4,
  },
  sizeOption: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 12,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
    backgroundColor: '#f8f8f8',
  },
  selectedSize: {
    backgroundColor: '#2874f0',
    borderColor: '#2874f0',
  },
  sizeText: {
    fontSize: 14,
    color: '#212121',
    fontWeight: '500',
  },
  selectedSizeText: {
    color: '#fff',
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f8f8',
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  qtyButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: {
    fontSize: 18,
    color: '#212121',
    fontWeight: '500',
  },
  disabledQty: {
    color: '#ccc',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginHorizontal: 12,
    minWidth: 20,
    textAlign: 'center',
  },
  offersContainer: {
    marginTop: 8,
  },
  offerCard: {
    borderWidth: 1,
    borderColor: '#f0f0f0',
    borderRadius: 4,
    padding: 12,
    marginBottom: 8,
  },
  selectedOffer: {
    borderColor: '#2874f0',
    backgroundColor: 'rgba(40, 116, 240, 0.05)',
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  offerName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
    flex: 1,
    marginRight: 8,
  },
  offerPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2874f0',
  },
  offerDiscountBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#ff6161',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 2,
    marginBottom: 6,
  },
  offerDiscountText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '700',
  },
  offerDescription: {
    fontSize: 12,
    color: '#878787',
    marginBottom: 6,
    lineHeight: 16,
  },
  offerValidity: {
    fontSize: 11,
    color: '#9e9e9e',
    marginBottom: 8,
  },
  offerCheckbox: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  offerSelectText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#212121',
    marginLeft: 6,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    color: '#212121',
    marginBottom: 16,
  },
  featuresContainer: {
    marginBottom: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  featureBullet: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2874f0',
    marginTop: 8,
    marginRight: 8,
  },
  featureText: {
    fontSize: 14,
    color: '#212121',
    flex: 1,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  infoTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#212121',
    marginBottom: 2,
  },
  infoText: {
    fontSize: 14,
    color: '#878787',
    lineHeight: 18,
  },
  infoDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginVertical: 4,
  },
  spacer: {
    height: 80,
  },
  actionBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionBarPrice: {
    flex: 1,
  },
  totalPriceLabel: {
    fontSize: 12,
    color: '#878787',
    marginBottom: 2,
  },
  totalPriceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#212121',
  },
  actionButtons: {
    flexDirection: 'row',
    flex: 2,
    justifyContent: 'flex-end',
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 2,
    marginLeft: 12,
    minWidth: 120,
  },
  cartButton: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#2874f0',
    borderRadius: 24
  },
  cartButtonText: {
    color: '#2874f0',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 6,
  },
  buyButton: {
    backgroundColor: '#fb641b',
    borderRadius: 24
  },
  buyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
   card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 12,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 12,
  },
  loader: {
    marginVertical: 10
  },
  relatedProductsContainer: {
    paddingVertical: 4,
  },
  relatedProductCard: {
    width: width * 0.4,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginRight: 16,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2.22,
    elevation: 3,
  },
  imageContainer: {
    height: 140,
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    overflow: 'hidden',
  },
  relatedProductImage: {
    width: '80%',
    height: '80%',
  },
  relatedProductName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  relatedProductPrice: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  relatedProductCurrentPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2874f0',
  },
  relatedProductOriginalPrice: {
    fontSize: 13,
    fontWeight: '500',
    color: '#878787',
    textDecorationLine: 'line-through',
    marginLeft: 6,
  },
  relatedProductDiscount: {
    backgroundColor: '#f5f5f5',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    alignSelf: 'flex-start',
  },
  relatedProductDiscountText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#388e3c',
  },
});

export default ProductDetailPage;