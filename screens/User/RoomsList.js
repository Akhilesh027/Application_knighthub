// src/screens/User Screens/RoomsList.js
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  RefreshControl,
  Image,
  Dimensions,
  SafeAreaView
} from 'react-native';
import CountdownTimer from './CountdownTimer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialIcons';

const { width } = Dimensions.get('window');

const RoomsList = () => {
  const [offers, setOffers] = useState([]);
  const [userRooms, setUserRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  useEffect(() => {
    if (isFocused) {
      fetchData();
    }
  }, [isFocused]);

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchRoomOffers(), fetchUserRooms()]);
    } catch (error) {
      setError('Failed to load data');
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchRoomOffers = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const response = await fetch('http://192.168.0.100:5000/api/room-offers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setOffers(data.offers);
      } else {
        setError(data.error || 'Failed to fetch room offers');
      }
    } catch (error) {
      setError('Network error. Please try again.');
      console.error('Error fetching room offers:', error);
    }
  };

  const fetchUserRooms = async () => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userId = await AsyncStorage.getItem('userId');

      const response = await fetch(`http://192.168.0.100:5000/api/users/${userId}/rooms`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (data.success) {
        setUserRooms(data.rooms);
      }
    } catch (error) {
      console.error('Error fetching user rooms:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Check if user has any active rooms (active, locked, or unlocked)
  const userHasActiveRoom = () => {
    return userRooms.some(room =>
      room.status === 'active' || room.status === 'locked' || room.status === 'unlocked'
    );
  };

  const hasActiveRoomForOffer = (offerId) => {
    return userRooms.some(room =>
      room.roomOfferId && room.roomOfferId._id === offerId &&
      (room.status === 'active' || room.status === 'locked' || room.status === 'unlocked')
    );
  };

  const getUserRoomForOffer = (offerId) => {
    return userRooms.find(room =>
      room.roomOfferId && room.roomOfferId._id === offerId &&
      (room.status === 'active' || room.status === 'locked' || room.status === 'unlocked')
    );
  };

  const navigateToCreateRoom = (offer) => {
    navigation.navigate('CreateRoom', { offer });
  };

  const navigateToRoomDashboard = (roomId) => {
    navigation.navigate('RoomDashboard', { roomId });
  };

  const navigateToJoinRoom = () => {
    navigation.navigate('JoinRoom');
  };

  const getOfferStatus = (offer) => {
    const now = new Date();
    const startTime = new Date(offer.startTime);
    const endTime = new Date(offer.endTime);

    if (now < startTime) return 'upcoming';
    if (now > endTime) return 'expired';
    return 'active';
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getRoomStatusText = (status) => {
    switch (status) {
      case 'locked': return 'Waiting for members';
      case 'active': return 'Active - Join now!';
      case 'unlocked': return 'Unlocked - Success!';
      case 'failed': return 'Failed - Try again';
      default: return status;
    }
  };

  // Progress bar for members joined
  const renderProgressBar = (members, size, status) => {
    const progress = Math.min(members.length / size, 1);
    let color = '#28a745'; // green
    if (status === 'locked') color = '#ffc107';
    if (status === 'unlocked') color = '#17a2b8';
    if (status === 'failed' || status === 'expired') color = '#dc3545';
    return (
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: color }]} />
        </View>
        <Text style={styles.progressText}>{members.length}/{size} Members Joined</Text>
      </View>
    );
  };

  // Banner Slider Component
  const BannerSlider = () => {
    const banners = [
      {
        id: 1,
        title: 'Samsung Galaxy AI',
        subtitle: 'Cutting-edge technology for everyone',
        image: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c',
      },
      {
        id: 2,
        title: 'Intel Core Processors',
        subtitle: 'Powerful performance for gaming and work',
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45',
      }
    ];

    const [currentIndex, setCurrentIndex] = useState(0);

    return (
      <View style={styles.bannerContainer}>
        <ScrollView 
          horizontal 
          pagingEnabled 
          showsHorizontalScrollIndicator={false}
          onScroll={(event) => {
            const slideIndex = Math.round(event.nativeEvent.contentOffset.x / width);
            setCurrentIndex(slideIndex);
          }}
        >
          {banners.map((banner) => (
            <View key={banner.id} style={styles.bannerSlide}>
              <Image 
                source={{ uri: banner.image }} 
                style={styles.bannerImage}
                resizeMode="cover"
              />
              <LinearGradient
                colors={['transparent', 'rgba(0,0,0,0.7)']}
                style={styles.bannerGradient}
              >
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>{banner.title}</Text>
                  <Text style={styles.bannerSubtitle}>{banner.subtitle}</Text>
                </View>
              </LinearGradient>
            </View>
          ))}
        </ScrollView>
        <View style={styles.bannerPagination}>
          {banners.map((_, index) => (
            <View
              key={index}
              style={[
                styles.paginationDot,
                index === currentIndex && styles.paginationDotActive
              ]}
            />
          ))}
        </View>
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#0c54d6" />
        <Text style={styles.loadingText}>Loading exciting offers...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Icon name="error-outline" size={50} color="#0c54d6" />
        <Text style={styles.errorText}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={fetchData}>
          <Text style={styles.retryButtonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasActiveRoom = userHasActiveRoom();

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#0c54d6', '#1a62e8']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Group Shopping</Text>
          <Text style={styles.headerSubtitle}>Shop together, save together</Text>
        </View>
        <View style={styles.headerIcon}>
          <Icon name="group" size={24} color="#fff" />
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#0c54d6" />
        }
      >
        {/* Banner Slider */}
        <BannerSlider />

        {/* Promotional Banner */}
        <View style={styles.promoCard}>
          <LinearGradient
            colors={['#0c54d6', '#1a62e8']}
            style={styles.promoGradient}
          >
            <View style={styles.promoContent}>
              <View style={styles.promoTextContainer}>
                <Text style={styles.promoTitle}>Group Shopping Festival</Text>
                <Text style={styles.promoSubtitle}>
                  Invite friends and unlock exclusive deals together
                </Text>
              </View>
              <View style={styles.promoIcon}>
                <Icon name="celebration" size={32} color="#fff" />
              </View>
            </View>
          </LinearGradient>
        </View>

        {/* How it works section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>How It Works</Text>
          <View style={styles.stepsContainer}>
            {[
              {icon: 'add', text: 'Create Room'},
              {icon: 'group-add', text: 'Invite Friends'},
              {icon: 'shopping-cart', text: 'Shop Together'},
              {icon: 'card-giftcard', text: 'Get Rewards'}
            ].map((step, index) => (
              <View key={index} style={styles.step}>
                <View style={styles.stepIcon}>
                  <Icon name={step.icon} size={20} color="#0c54d6" />
                </View>
                <Text style={styles.stepText}>{step.text}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Your Active Rooms Section */}
        {userRooms.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Shopping Rooms</Text>
              <TouchableOpacity
                style={styles.joinRoomButton}
                onPress={navigateToJoinRoom}
              >
                <Text style={styles.joinRoomButtonText}>Join with Code</Text>
              </TouchableOpacity>
            </View>
            
            {userRooms.map(room => (
              <View key={room._id} style={styles.roomCard}>
                <LinearGradient
                  colors={room.status === 'unlocked' ? ['#4cd964', '#2ecc71'] : ['#5ac8fa', '#0c54d6']}
                  style={styles.roomCardHeader}
                >
                  <Text style={styles.roomName}>{room.name}</Text>
                  <View style={[styles.statusBadge, styles[room.status]]}>
                    <Text style={styles.statusText}>
                      {getRoomStatusText(room.status)}
                    </Text>
                  </View>
                </LinearGradient>
                
                <View style={styles.roomCardContent}>
                  <View style={styles.offerInfo}>
                    <Icon name="local-offer" size={18} color="#0c54d6" />
                    <Text style={styles.offerName}>{room.roomOfferId?.name || 'Unknown Offer'}</Text>
                  </View>
                  
                  {renderProgressBar(room.members || [], room.size, room.status)}
                  
                  <View style={styles.roomDetails}>
                    <View style={styles.detailItem}>
                      <Icon name="people" size={16} color="#888" />
                      <Text style={styles.detailText}>{room.members?.length || 0}/{room.size} Members</Text>
                    </View>
                    <View style={styles.detailItem}>
                      <Icon name="shopping-cart" size={16} color="#888" />
                      <Text style={styles.detailText}>{room.orders?.length || 0} Orders</Text>
                    </View>
                  </View>
                  
                  {room.endTime && (
                    <View style={styles.countdown}>
                      <Text style={styles.countdownLabel}>Time Left:</Text>
                      <CountdownTimer endDate={room.endTime} />
                    </View>
                  )}
                  
                  {/* Success banner for unlocked room */}
                  {room.status === 'unlocked' && (
                    <View style={styles.successBanner}>
                      <Icon name="celebration" size={20} color="#fff" />
                      <Text style={styles.successText}>Room unlocked! All members get the offer!</Text>
                    </View>
                  )}
                  
                  <TouchableOpacity
                    style={styles.viewRoomButton}
                    onPress={() => navigateToRoomDashboard(room._id)}
                  >
                    <Text style={styles.viewRoomButtonText}>View Room</Text>
                    <Icon name="arrow-forward" size={16} color="#fff" />
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Available Offers Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available Offers</Text>
            <View style={styles.timerContainer}>
              <Icon name="access-time" size={16} color="#0c54d6" />
              <Text style={styles.timerText}>Sale ends soon</Text>
            </View>
          </View>
          
          {offers.length === 0 ? (
            <View style={styles.emptyState}>
              <Icon name="local-offer" size={50} color="#d1d5db" />
              <Text style={styles.emptyStateText}>No room offers available yet.</Text>
              <Text style={styles.emptyStateSubtext}>
                Check back later for new offers!
              </Text>
            </View>
          ) : (
            offers.map(offer => {
              const status = getOfferStatus(offer);
              const hasActiveRoomForThisOffer = hasActiveRoomForOffer(offer._id);
              const userRoom = getUserRoomForOffer(offer._id);

              return (
                <View key={offer._id} style={styles.offerCard}>
                  {/* Offer Card Header with Gradient */}
                  <LinearGradient
                    colors={status === 'active' ? ['#0c54d6', '#1a62e8'] : ['#95a5a6', '#7f8c8d']}
                    style={styles.offerCardHeader}
                  >
                    <View style={styles.offerHeaderContent}>
                      <Text style={styles.offerNameText}>{offer.name}</Text>
                      <View style={[styles.statusBadge, styles[status]]}>
                        <Text style={styles.statusText}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.offerTimer}>
                      {status === 'active' && <CountdownTimer endDate={offer.endTime} />}
                    </View>
                  </LinearGradient>
                  
                  <View style={styles.offerCardContent}>
                    <View style={styles.dealHighlight}>
                      <Icon name="local-offer" size={18} color="#0c54d6" />
                      <Text style={styles.dealText}>
                        {offer.dealText || "Unlock extra rewards by shopping together!"}
                      </Text>
                    </View>
                    
                    <View style={styles.offerDetails}>
                      <View style={styles.detailRow}>
                        <Icon name="category" size={16} color="#888" />
                        <Text style={styles.detailLabel}>Categories: </Text>
                        <Text style={styles.detailValue}>{offer.categories?.join(', ') || 'All categories'}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Icon name="branding-watermark" size={16} color="#888" />
                        <Text style={styles.detailLabel}>Brands: </Text>
                        <Text style={styles.detailValue}>{offer.brands?.join(', ') || 'All brands'}</Text>
                      </View>
                      <View style={styles.detailRow}>
                        <Icon name="group" size={16} color="#888" />
                        <Text style={styles.detailLabel}>Room Size: </Text>
                        <Text style={styles.detailValue}>{offer.roomSize || '3'} people</Text>
                      </View>
                    </View>
                    
                    {hasActiveRoomForThisOffer && userRoom && (
                      <View style={styles.userRoomInfo}>
                        <Icon name="check-circle" size={16} color="#4cd964" />
                        <Text style={styles.userRoomText}>You've joined this offer</Text>
                        <Text style={styles.userRoomStatus}>Status: {getRoomStatusText(userRoom.status)}</Text>
                      </View>
                    )}
                    
                    {hasActiveRoomForThisOffer ? (
                      <TouchableOpacity
                        style={styles.viewRoomButton}
                        onPress={() => navigateToRoomDashboard(userRoom._id)}
                      >
                        <Text style={styles.viewRoomButtonText}>View Your Room</Text>
                        <Icon name="arrow-forward" size={16} color="#fff" />
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        style={[styles.createRoomButton, (status !== 'active' || hasActiveRoom) && styles.buttonDisabled]}
                        onPress={() => navigateToCreateRoom(offer)}
                        disabled={status !== 'active' || hasActiveRoom}
                      >
                        <Text style={styles.createRoomButtonText}>
                          {status === 'active' ? 'Create Room' : status === 'upcoming' ? 'Coming Soon' : 'Expired'}
                        </Text>
                        <Icon name="add" size={16} color="#fff" />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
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
  header: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContainer: {
    flex: 1,
  },
  bannerContainer: {
    height: 200,
    marginBottom: 16,
  },
  bannerSlide: {
    width: width,
    height: 200,
  },
  bannerImage: {
    width: '100%',
    height: '100%',
  },
  bannerGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  bannerContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  bannerPagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ccc',
    marginHorizontal: 4,
  },
  paginationDotActive: {
    backgroundColor: '#0c54d6',
    width: 12,
  },
  promoCard: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  promoGradient: {
    borderRadius: 12,
    overflow: 'hidden',
  },
  promoContent: {
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  promoTextContainer: {
    flex: 1,
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  promoSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.9)',
  },
  promoIcon: {
    marginLeft: 16,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  joinRoomButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#ebf4ff',
    borderRadius: 8,
  },
  joinRoomButtonText: {
    color: '#0c54d6',
    fontWeight: 'bold',
    fontSize: 12,
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  step: {
    alignItems: 'center',
    width: '23%',
  },
  stepIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ebf4ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  stepText: {
    fontSize: 12,
    textAlign: 'center',
    color: '#4a5568',
    fontWeight: '500',
  },
  roomCard: {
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
  roomCardHeader: {
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  roomName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  active: {
    backgroundColor: '#ffc107',
  },
  locked: {
    backgroundColor: '#ffc107',
  },
  unlocked: {
    backgroundColor: '#28a745',
  },
  failed: {
    backgroundColor: '#dc3545',
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: 'bold',
  },
  roomCardContent: {
    padding: 16,
  },
  offerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  offerName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d3748',
    marginLeft: 8,
  },
  progressContainer: {
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
  },
  roomDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailText: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 4,
  },
  countdown: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  countdownLabel: {
    fontSize: 14,
    color: '#4a5568',
    marginRight: 8,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28a745',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  successText: {
    color: '#fff',
    fontSize: 12,
    marginLeft: 8,
    fontWeight: 'bold',
  },
  viewRoomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0c54d6',
    padding: 12,
    borderRadius: 8,
  },
  viewRoomButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 8,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timerText: {
    fontSize: 12,
    color: '#0c54d6',
    marginLeft: 4,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
    backgroundColor: '#fff',
    borderRadius: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2d3748',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#718096',
    textAlign: 'center',
  },
  offerCard: {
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
  offerCardHeader: {
    padding: 16,
  },
  offerHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  offerNameText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  offerCardContent: {
    padding: 16,
  },
  dealHighlight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dealText: {
    fontSize: 14,
    color: '#4a5568',
    marginLeft: 8,
    flex: 1,
  },
  offerDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 12,
    color: '#718096',
    marginLeft: 4,
  },
  detailValue: {
    fontSize: 12,
    color: '#2d3748',
    fontWeight: '500',
  },
  userRoomInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fff4',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  userRoomText: {
    fontSize: 12,
    color: '#2d3748',
    marginLeft: 4,
    marginRight: 8,
  },
  userRoomStatus: {
    fontSize: 12,
    color: '#38a169',
    fontWeight: 'bold',
  },
  createRoomButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0c54d6',
    padding: 12,
    borderRadius: 8,
  },
  buttonDisabled: {
    backgroundColor: '#a0aec0',
  },
  createRoomButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    marginRight: 8,
  },
});

export default RoomsList;