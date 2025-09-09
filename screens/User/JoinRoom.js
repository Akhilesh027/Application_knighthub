import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  StyleSheet, 
  Alert,
  ActivityIndicator,
  ScrollView,
  Linking
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const JoinRoom = ({ navigation }) => {
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);

  const joinRoom = async () => {
    if (!referralCode.trim()) {
      Alert.alert('Error', 'Please enter a referral code or link');
      return;
    }

    setLoading(true);

    try {
      const token = await AsyncStorage.getItem('userToken');
      const userId = await AsyncStorage.getItem('userId');

      const response = await fetch(`http://192.168.0.100:5000/api/rooms/${encodeURIComponent(referralCode)}/join`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId })
      });

      const data = await response.json();

      if (data.success) {
        Alert.alert('Success', 'Joined room successfully!');
        navigation.navigate('RoomDashboard', { roomId: data.room._id });
      } else {
        Alert.alert('Error', data.error || 'Failed to join room');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to join room. Please check your connection and try again.');
      console.error('Join room error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeepLink = (event) => {
    const url = event.url;
    if (url) {
      // Extract the referral code from the URL
      try {
        const urlObj = new URL(url);
        const referralCode = urlObj.searchParams.get('ref') || urlObj.pathname.split('/').pop();
        if (referralCode) {
          setReferralCode(referralCode);
          joinRoom();
        }
      } catch (e) {
        console.error('Error processing deep link:', e);
      }
    }
  };

  // Deep link listener
  useEffect(() => {
    Linking.getInitialURL().then(url => {
      if (url) handleDeepLink({ url });
    });

    const subscription = Linking.addEventListener('url', handleDeepLink);
    
    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Join a Room</Text>
      <Text style={styles.subtitle}>
        Enter a referral code or paste an invitation link to join a room
      </Text>
      
      <TextInput
        style={styles.input}
        placeholder="Enter referral code or paste link"
        value={referralCode}
        onChangeText={setReferralCode}
        autoCapitalize="none"
        autoCorrect={false}
        onSubmitEditing={joinRoom}
      />
      
      <TouchableOpacity 
        style={[styles.joinButton, loading && styles.buttonDisabled]}
        onPress={joinRoom}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.buttonText}>Join Room</Text>
        )}
      </TouchableOpacity>

      <View style={styles.helpSection}>
        <Text style={styles.helpTitle}>How to join a room:</Text>
        <Text style={styles.helpText}>• Get a referral link from a friend</Text>
        <Text style={styles.helpText}>• Enter the code or paste the entire link</Text>
        <Text style={styles.helpText}>• Tap "Join Room" to participate</Text>
        <Text style={styles.helpText}>• You'll be redirected to the room dashboard</Text>
      </View>

      <TouchableOpacity 
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backButtonText}>Back to Rooms</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 20,
    backgroundColor: 'white',
    justifyContent: 'center'
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    color: '#333'
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    textAlign: 'center',
    lineHeight: 22
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20,
    fontSize: 16,
    textAlign: 'center'
  },
  joinButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 30
  },
  buttonDisabled: {
    backgroundColor: '#ccc'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  helpSection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20
  },
  helpTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333'
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 6
  },
  backButton: {
    backgroundColor: '#6c757d',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center'
  },
  backButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});

export default JoinRoom;