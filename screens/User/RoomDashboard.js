import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Share,
  Dimensions,
  Image,
  ImageBackground,
  SafeAreaView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import CountdownTimer from './CountdownTimer';
import { LineChart } from 'react-native-chart-kit';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

const RoomDashboard = ({ navigation, route }) => {
  const { roomId } = route.params;
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userOrders, setUserOrders] = useState({});
  const [allProducts, setAllProducts] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    fetchRoomDetails();
    fetchUserOrders();
    fetchAllProducts();
  }, [roomId]);

  const fetchRoomDetails = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch(`http://192.168.0.100:5000/api/rooms/${roomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setRoom(data.room);
      } else {
        setError(data.error || 'Failed to fetch room details');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      console.error('Error fetching room details:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserOrders = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch(`http://192.168.0.100:5000/api/orders/user/room/${roomId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        const ordersMap = {};
        data.orders.forEach((order) => {
          order.products.forEach((product) => {
            ordersMap[product.productId] = order.status;
          });
        });
        setUserOrders(ordersMap);
      }
    } catch (error) {
      console.error('Error fetching user orders:', error);
    }
  };

  const fetchAllProducts = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch('http://192.168.0.100:5000/api/products', {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      const data = await response.json();
      if (data.products && Array.isArray(data.products)) {
        setAllProducts(data.products);
      } else {
        setAllProducts([]);
      }
    } catch (error) {
      console.error('Failed fetching products:', error);
      setAllProducts([]);
    }
  };

  const getStatusMessage = () => {
    if (!room) return '';

    switch (room.status) {
      case 'locked':
        return `Need ${getOrdersNeeded() - getOrdersCount()} more orders to unlock this offer!`;
      case 'active':
        return `Only ${getOrdersNeeded() - getOrdersCount()} more orders needed to unlock!`;
      case 'unlocked':
        return '🎉 Congratulations! This offer has been unlocked!';
      case 'failed':
        return 'Unfortunately, this room did not reach the required orders in time.';
      default:
        return '';
    }
  };

  const getOrdersNeeded = () => {
    if (!room || !room.roomOfferId || !room.roomOfferId.unlockCriteria) return 0;
    return room.roomOfferId.unlockCriteria.target;
  };

  const getOrdersCount = () => {
    return room && room.orders ? room.orders.length : 0;
  };

  const getCurrentValue = () => {
    if (!room || !room.orders) return 0;
    return room.orders.reduce((sum, order) => sum + order.totalAmount, 0);
  };

  const shareReferralLink = async () => {
    try {
      await Share.share({
        message: `Join my room to unlock special offers! ${room.referralLink}`,
        title: 'Join My Room',
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share referral link');
    }
  };

  const copyToClipboard = () => {
    Alert.alert('Copied!', 'Referral link copied to clipboard');
  };

  const getProgressPercentage = () => {
    const ordersNeeded = getOrdersNeeded();
    const ordersCount = getOrdersCount();
    return ordersNeeded > 0 ? Math.min(100, (ordersCount / ordersNeeded) * 100) : 0;
  };

  const getChartData = () => {
    return {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
      datasets: [
        {
          data: [20, 45, 28, 80, 99, 43, 60],
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          strokeWidth: 3,
        },
      ],
    };
  };

  const handleProductPress = (product) => {
    navigation.navigate('ProductDetail', {
      product,
      roomId,
    });
  };

  const getProductData = () => {
    return allProducts;
  };

  const handleBuyNow = (product) => {
    navigation.navigate('BillNow', {
      product,
      roomId,
      products: [product],
      isGroupPurchase: true,
      requiredMembers: room.size || 3,
    });
  };

  const getOrderStatusForProduct = (productId) => {
    return userOrders[productId] || 'none';
  };

  const getOrderStatusText = (status) => {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'pending':
        return 'Pending (Waiting for others)';
      default:
        return 'Not Ordered';
    }
  };

  const getOrderStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return '#10b981';
      case 'pending':
        return '#f59e0b';
      default:
        return '#6b7280';
    }
  };

  const renderRatingStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalfStar = (rating || 0) % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(<Ionicons key={i} name="star" size={14} color="#fbbf24" />);
    }

    if (hasHalfStar) {
      stars.push(<Ionicons key="half" name="star-half" size={14} color="#fbbf24" />);
    }

    const emptyStars = 5 - Math.ceil(rating || 0);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(<Ionicons key={`empty-${i}`} name="star-outline" size={14} color="#fbbf24" />);
    }

    return stars;
  };

  // Mock sponsor data based on the images
  const sponsors = [
    {
      type: 'title',
      name: 'Samsung Galaxy AI',
      logo: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      type: 'tech',
      name: 'Intel Core',
      logo: 'https://plus.unsplash.com/premium_photo-1683120974913-1ef17fdec2a8?q=80&w=1926&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
    },
    {
      type: 'associate',
      name: 'ZEBRONICS',
      logo: 'https://via.placeholder.com/100x40/0c54d6/ffffff?text=ZEBRONICS',
      offers: [
        'Get 5% cashback with Axis Bank Flipkart debit card',
        'Available no cost EMI on latest products',
        '10% instant discount*',
      ],
    },
  ];

  // Mock categories data
  const categories = [
    { id: 1, name: 'Electronics', icon: 'smartphone', count: 24 },
    { id: 2, name: 'Fashion', icon: 'shirt', count: 18 },
    { id: 3, name: 'Home & Kitchen', icon: 'home', count: 15 },
    { id: 4, name: 'Beauty', icon: 'brush', count: 12 },
    { id: 5, name: 'Sports', icon: 'basketball', count: 8 },
    { id: 6, name: 'Books', icon: 'book', count: 6 },
  ];

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0c54d6" />
        <Text style={styles.loadingText}>Loading room details...</Text>
      </View>
    );
  }

  if (error || !room) {
    return (
      <View style={styles.center}>
        <Ionicons name="sad-outline" size={70} color="#ccc" />
        <Text style={styles.errorText}>{error || 'Room not found'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchRoomDetails}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>Back to Rooms</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#0c54d6', '#1a62e8']}
        style={styles.header}
      >
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text numberOfLines={1} style={styles.title}>
          {room.name}
        </Text>
        <TouchableOpacity 
          style={styles.notificationButton}
          onPress={() => setShowNotifications(!showNotifications)}
        >
          <Ionicons name="notifications" size={24} color="#fff" />
          {room.activities && room.activities.length > 0 && (
            <View style={styles.notificationBadge}>
              <Text style={styles.notificationBadgeText}>{room.activities.length}</Text>
            </View>
          )}
        </TouchableOpacity>
      </LinearGradient>

      <ScrollView style={styles.scrollContainer} contentContainerStyle={{ paddingBottom: 40 }}>
        {/* Sale Banner */}
        <ImageBackground 
          source={{ uri: 'https://via.placeholder.com/400x200/0c54d6/ffffff?text=BBD+Sale' }} 
          style={styles.saleBanner}
          imageStyle={{ borderRadius: 12 }}
        >
          <LinearGradient
            colors={['transparent', 'rgba(0,0,0,0.7)']}
            style={styles.bannerGradient}
          >
            <View style={styles.bannerContent}>
              <Text style={styles.bannerTitle}>Upcoming BBD Sale</Text>
              <Text style={styles.bannerSubtitle}>Biggest offers are LIVE now</Text>
              <View style={styles.countdownBanner}>
                <CountdownTimer endDate={room.endTime} />
              </View>
            </View>
          </LinearGradient>
        </ImageBackground>

        {/* Status Banner */}
        <View style={[styles.statusBanner, styles[room.status]]}>
          <Text style={styles.statusText}>{getStatusMessage()}</Text>
        </View>

        {/* Stats Overview */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Room Overview</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="cart-outline" size={28} color="#0c54d6" />
              </View>
              <Text style={styles.statLabel}>Orders</Text>
              <Text style={styles.statValue}>
                {getOrdersCount()}/{getOrdersNeeded()}
              </Text>
              <View style={styles.progressBar}>
                <View style={[styles.progressFill, { width: `${getProgressPercentage()}%` }]} />
              </View>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="wallet-outline" size={28} color="#0c54d6" />
              </View>
              <Text style={styles.statLabel}>Total Value</Text>
              <Text style={styles.statValue}>₹{getCurrentValue().toFixed(2)}</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="people-outline" size={28} color="#0c54d6" />
              </View>
              <Text style={styles.statLabel}>Members</Text>
              <Text style={styles.statValue}>{room.members ? room.members.length : 0}</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statIconContainer}>
                <Ionicons name="time-outline" size={28} color="#0c54d6" />
              </View>
              <Text style={styles.statLabel}>Time Remaining</Text>
              <CountdownTimer endDate={room.endTime} compact={true} />
            </View>
          </View>
        </View>

        {/* Categories Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categories</Text>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            style={styles.horizontalScroll}
          >
            {categories.map((category) => (
              <TouchableOpacity key={category.id} style={styles.categoryCard}>
                <View style={styles.categoryIcon}>
                  <Ionicons name={category.icon} size={24} color="#0c54d6" />
                </View>
                <Text style={styles.categoryName}>{category.name}</Text>
                <Text style={styles.categoryCount}>{category.count} items</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Products Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available Products</Text>
            <TouchableOpacity>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.groupPurchaseInfo}>
            <Ionicons name="information-circle" size={20} color="#0c54d6" />
            <Text style={styles.groupPurchaseText}>
              All {room.size || 3} room members must purchase for orders to be confirmed
            </Text>
          </View>

          <View style={styles.productsGrid}>
            {getProductData().map((product) => {
              const orderStatus = getOrderStatusForProduct(product._id || product.productId);
              const discountPercentage = product.discountPercentage || product.calculatedDiscount || 0;

              return (
                <View key={product._id || product.productId} style={styles.productCardGrid}>
                  <TouchableOpacity
                    style={styles.productInfoContainerGrid}
                    onPress={() => handleProductPress(product)}
                  >
                    {product.images && product.images[0] ? (
                      <Image
                        source={{ uri: product.images[0] }}
                        style={styles.productImageGrid}
                        resizeMode="cover"
                      />
                    ) : (
                      <View style={[styles.productImageGrid, styles.imagePlaceholder]}>
                        <Ionicons name="image-outline" size={40} color="#bbb" />
                      </View>
                    )}
                    <View style={styles.productDetailsGrid}>
                      <Text style={styles.productBrand}>{product.brand || 'Brand'}</Text>
                      <Text style={styles.productName} numberOfLines={2}>
                        {product.name}
                      </Text>

                      <View style={styles.priceContainer}>
                        {discountPercentage > 0 ? (
                          <>
                            <Text style={styles.discountedPrice}>
                              ₹{product.price - (product.price * discountPercentage) / 100}
                            </Text>
                            <Text style={styles.originalPrice}>₹{product.price}</Text>
                            <View style={styles.discountBadge}>
                              <Text style={styles.discountPercent}>{discountPercentage}% off</Text>
                            </View>
                          </>
                        ) : (
                          <Text style={styles.productPrice}>₹{product.price}</Text>
                        )}
                      </View>
                    </View>
                  </TouchableOpacity>

                  {orderStatus === 'none' ? (
                    <TouchableOpacity
                      style={styles.buyButtonGrid}
                      onPress={() => handleBuyNow(product)}
                    >
                      <Text style={styles.buyButtonText}>Buy Now</Text>
                      <Ionicons name="cart" size={16} color="#fff" />
                    </TouchableOpacity>
                  ) : (
                    <View style={[styles.orderStatusButton, { backgroundColor: getOrderStatusColor(orderStatus) }]}>
                      <Text style={styles.orderStatusButtonText}>
                        {orderStatus === 'confirmed' ? 'Order Confirmed' : 'Pending Confirmation'}
                      </Text>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* Referral Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Invite Friends</Text>
          <View style={styles.referralCard}>
            <Ionicons name="link" size={24} color="#0c54d6" />
            <View style={styles.referralContent}>
              <Text style={styles.referralHelpText}>
                Share this link with friends to fill your room faster!
              </Text>
              <View style={styles.referralLinkContainer}>
                <Text style={styles.referralLink} numberOfLines={1} ellipsizeMode="middle">
                  {room.referralLink}
                </Text>
                <TouchableOpacity style={styles.copyButton} onPress={copyToClipboard}>
                  <Ionicons name="copy" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.shareButton} onPress={shareReferralLink}>
            <Ionicons name="share-social" size={20} color="#fff" />
            <Text style={styles.shareButtonText}>Share via...</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Notifications Panel */}
      {showNotifications && (
        <View style={styles.notificationsPanel}>
          <View style={styles.notificationsHeader}>
            <Text style={styles.notificationsTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => setShowNotifications(false)}>
              <Ionicons name="close" size={24} color="#0c54d6" />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.notificationsList}>
            {room.activities && room.activities.length > 0 ? (
              room.activities.slice(0,10).map((activity, index) => (
                <View key={index} style={styles.activityItem}>
                  <View style={styles.activityIcon}>
                    <Ionicons name="notifications" size={20} color="#0c54d6" />
                  </View>
                  <View style={styles.activityContent}>
                    <Text style={styles.activityText}>{activity.message}</Text>
                    <Text style={styles.activityTime}>
                      {new Date(activity.createdAt).toLocaleString()}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.noActivity}>
                <Ionicons name="time-outline" size={40} color="#d1d5db" />
                <Text style={styles.noActivityText}>No activity yet</Text>
              </View>
            )}
          </ScrollView>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: '#e53e3e',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 20,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#0c54d6',
    borderRadius: 8,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  backButton: {
    marginTop: 10,
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
  },
  backButtonText: {
    color: '#4a5568',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    flex: 1,
    textAlign: 'center',
  },
  notificationButton: {
    position: 'relative',
    padding: 4,
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#e53e3e',
    borderRadius: 10,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notificationBadgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flex: 1,
  },
  saleBanner: {
    height: 200,
    margin: 16,
    justifyContent: 'flex-end',
  },
  bannerGradient: {
    height: '100%',
    justifyContent: 'flex-end',
    padding: 16,
    borderRadius: 12,
  },
  bannerContent: {
    alignItems: 'center',
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  bannerSubtitle: {
    fontSize: 16,
    color: '#fff',
    marginBottom: 16,
  },
  countdownBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 8,
  },
  section: {
    margin: 16,
    marginTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0c54d6',
  },
  viewAllText: {
    fontSize: 14,
    color: '#0c54d6',
    fontWeight: '500',
  },
  statusBanner: {
    padding: 16,
    margin: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  active: {
    backgroundColor: '#c6f6d5',
  },
  locked: {
    backgroundColor: '#fed7d7',
  },
  unlocked: {
    backgroundColor: '#c6f6d5',
  },
  failed: {
    backgroundColor: '#fed7d7',
  },
  statusText: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ebf4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0c54d6',
    marginBottom: 8,
  },
  progressBar: {
    width: '100%',
    height: 6,
    backgroundColor: '#e2e8f0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#0c54d6',
    borderRadius: 3,
  },
  horizontalScroll: {
    marginHorizontal: -16,
  },
  categoryCard: {
    width: 120,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginRight: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ebf4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 4,
  },
  categoryCount: {
    fontSize: 12,
    color: '#718096',
  },
  groupPurchaseInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ebf4ff',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  groupPurchaseText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#0c54d6',
    flex: 1,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  productCardGrid: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productInfoContainerGrid: {
    padding: 12,
  },
  productImageGrid: {
    width: '100%',
    height: 120,
    borderRadius: 8,
    marginBottom: 8,
  },
  imagePlaceholder: {
    backgroundColor: '#f7fafc',
    justifyContent: 'center',
    alignItems: 'center',
  },
  productDetailsGrid: {
    marginBottom: 12,
  },
  productBrand: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 4,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 8,

  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  discountedPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c54d6',
    marginRight: 8,
  },
  originalPrice: {
    fontSize: 14,
    color: '#718096',
    textDecorationLine: 'line-through',
    marginRight: 8,
  },
  discountBadge: {
    backgroundColor: '#ffdddd',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  discountPercent: {
    fontSize: 12,
    color: '#e53e3e',
    fontWeight: 'bold',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c54d6',
  },
  buyButtonGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#0c54d6',
  },
  buyButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 8,
  },
  orderStatusButton: {
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orderStatusButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  referralCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  referralContent: {
    flex: 1,
    marginLeft: 12,
  },
  referralHelpText: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 8,
  },
  referralLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  referralLink: {
    flex: 1,
    fontSize: 12,
    color: '#0c54d6',
    padding: 8,
    backgroundColor: '#ebf4ff',
    borderRadius: 6,
  },
  copyButton: {
    padding: 8,
    backgroundColor: '#0c54d6',
    borderRadius: 6,
    marginLeft: 8,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 12,
    backgroundColor: '#0c54d6',
    borderRadius: 8,
  },
  shareButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginLeft: 8,
  },
  notificationsPanel: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '80%',
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: -2, height: 0 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  notificationsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  notificationsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0c54d6',
  },
  notificationsList: {
    flex: 1,
    padding: 16,
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ebf4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  activityContent: {
    flex: 1,
  },
  activityText: {
    fontSize: 14,
    color: '#4a5568',
    marginBottom: 4,
  },
  activityTime: {
    fontSize: 12,
    color: '#a0aec0',
  },
  noActivity: {
    alignItems: 'center',
    padding: 20,
  },
  noActivityText: {
    marginTop: 8,
    fontSize: 16,
    color: '#a0aec0',
  },
});

export default RoomDashboard;