// src/screens/User Screens/CreateRoom.js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  ScrollView, 
  Alert,
  ActivityIndicator,
  Share
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';

const CreateRoom = ({ navigation, route }) => {
  const { offer } = route.params || {};
  const [roomName, setRoomName] = useState('');
  const [roomSize, setRoomSize] = useState('3');
  const [referralLink, setReferralLink] = useState('');
  const [loading, setLoading] = useState(false);
  const [createdRoom, setCreatedRoom] = useState(null);
  const [roomOffers, setRoomOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);

  useEffect(() => {
    if (offer) {
      setSelectedOffer(offer);
      setRoomName(`${offer.name} Room`);
      setRoomSize(offer.roomSize || '3');
    } else {
      fetchRoomOffers();
    }
  }, [offer]);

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
        setRoomOffers(data.offers);
        if (data.offers.length > 0) {
          setSelectedOffer(data.offers[0]);
          setRoomName(`${data.offers[0].name} Room`);
          setRoomSize(data.offers[0].roomSize || '3');
        }
      } else {
        Alert.alert('Error', data.error || 'Failed to fetch room offers');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
      console.error('Error fetching room offers:', error);
    }
  };

  const handleCreateRoom = async () => {
    if (!roomName.trim()) {
      Alert.alert('Error', 'Please enter a room name');
      return;
    }

    if (!selectedOffer) {
      Alert.alert('Error', 'Please select a room offer');
      return;
    }

    setLoading(true);
    
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userId = await AsyncStorage.getItem('userId');
      
      const response = await fetch('http://192.168.0.100:5000/api/rooms', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: roomName,
          size: roomSize,
          roomOfferId: selectedOffer._id,
          userId: userId
        })
      });

      const data = await response.json();
      
      if (data.success) {
        setCreatedRoom(data.room);
        setReferralLink(data.room.referralLink);
        
        // Add activity to the room
        await addRoomActivity(data.room._id, 'Room created successfully');
        
        Alert.alert('Success', 'Room created successfully!');
      } else {
        Alert.alert('Error', data.error || 'Failed to create room');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error. Please try again.');
      console.error('Create room error:', error);
    } finally {
      setLoading(false);
    }
  };

  const addRoomActivity = async (roomId, message) => {
    try {
      const token = await AsyncStorage.getItem('userToken');
      const userId = await AsyncStorage.getItem('userId');
      
      await fetch(`http://192.168.0.100:5000/api/rooms/${roomId}/activity`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: 'message',
          userId: userId,
          message: message
        })
      });
    } catch (error) {
      console.error('Error adding room activity:', error);
    }
  };

  const copyToClipboard = () => {
    Alert.alert('Copied!', 'Referral link copied to clipboard');
  };

  const shareReferralLink = async () => {
    try {
      await Share.share({
        message: `Join my room to unlock special offers! ${referralLink}`,
        title: 'Join My Room'
      });
    } catch (error) {
      Alert.alert('Error', 'Failed to share referral link');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Create a New Room</Text>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>Back to Offers</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.formContainer}>
        {!offer && roomOffers.length > 0 && (
          <View style={styles.formGroup}>
            <Text style={styles.label}>Select Offer</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedOffer ? selectedOffer._id : ''}
                onValueChange={(itemValue) => {
                  const offer = roomOffers.find(o => o._id === itemValue);
                  setSelectedOffer(offer);
                  setRoomName(`${offer.name} Room`);
                  setRoomSize(offer.roomSize || '3');
                }}
                style={styles.picker}
              >
                {roomOffers.map(offer => (
                  <Picker.Item 
                    key={offer._id} 
                    label={offer.name} 
                    value={offer._id} 
                  />
                ))}
              </Picker>
            </View>
          </View>
        )}
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Room Name</Text>
          <TextInput
            style={styles.input}
            value={roomName}
            onChangeText={setRoomName}
            placeholder="e.g., Weekend Getaway Group"
            placeholderTextColor="#999"
          />
        </View>
        
        <View style={styles.formGroup}>
          <Text style={styles.label}>Room Size</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={roomSize}
              onValueChange={(itemValue) => setRoomSize(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="3 People" value="3" />
              <Picker.Item label="4 People" value="4" />
              <Picker.Item label="VIP Room" value="VIP" />
            </Picker>
          </View>
        </View>
        
        {selectedOffer && (
          <View style={styles.offerInfo}>
            <Text style={styles.offerInfoTitle}>Offer Details</Text>
            <Text style={styles.offerInfoText}>Name: {selectedOffer.name}</Text>
            <Text style={styles.offerInfoText}>Categories: {selectedOffer.categories.join(', ')}</Text>
            <Text style={styles.offerInfoText}>Brands: {selectedOffer.brands.join(', ')}</Text>
            <Text style={styles.offerInfoText}>
              Valid: {new Date(selectedOffer.startTime).toLocaleDateString()} - {new Date(selectedOffer.endTime).toLocaleDateString()}
            </Text>
          </View>
        )}
        
        <TouchableOpacity 
          style={[styles.createButton, loading && styles.buttonDisabled]}
          onPress={handleCreateRoom}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.createButtonText}>Create Room</Text>
          )}
        </TouchableOpacity>
      </View>
      
      {referralLink && (
        <View style={styles.referralSection}>
          <Text style={styles.referralTitle}>Your Referral Link</Text>
          
          <View style={styles.referralLinkContainer}>
            <TextInput
              style={styles.referralLinkInput}
              value={referralLink}
              editable={false}
            />
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={copyToClipboard}
            >
              <Text style={styles.copyButtonText}>Copy</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={styles.referralHelpText}>
            Share this link with friends to fill your room and unlock the offer!
          </Text>
          
          <TouchableOpacity 
            style={styles.shareButton}
            onPress={shareReferralLink}
          >
            <Text style={styles.shareButtonText}>Share via...</Text>
          </TouchableOpacity>
          
          {createdRoom && (
            <TouchableOpacity 
              style={styles.viewRoomButton}
              onPress={() => navigation.navigate('RoomDashboard', { roomId: createdRoom._id })}
            >
              <Text style={styles.viewRoomButtonText}>View Room Dashboard</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  backButton: {
    backgroundColor: '#6c757d',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  backButtonText: {
    color: 'white',
    fontSize: 14,
  },
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 12,
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  offerInfo: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 6,
    marginBottom: 16,
  },
  offerInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  offerInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  createButton: {
    backgroundColor: '#007bff',
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  referralSection: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  referralTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  referralLinkContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  referralLinkInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRightWidth: 0,
    borderTopLeftRadius: 6,
    borderBottomLeftRadius: 6,
    padding: 12,
    fontSize: 14,
    backgroundColor: '#f8f9fa',
  },
  copyButton: {
    backgroundColor: '#6c757d',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    borderTopRightRadius: 6,
    borderBottomRightRadius: 6,
  },
  copyButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  referralHelpText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    textAlign: 'center',
  },
  shareButton: {
    backgroundColor: '#28a745',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 12,
  },
  shareButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  viewRoomButton: {
    backgroundColor: '#17a2b8',
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  viewRoomButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default CreateRoom;