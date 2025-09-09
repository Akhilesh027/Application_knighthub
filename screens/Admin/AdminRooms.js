import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, FlatList } from 'react-native';

const AdminRooms = () => {
  const [offers, setOffers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    categories: '',
    brands: '',
    startTime: '',
    endTime: ''
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await fetch('http://192.168.0.100:5000/api/admin/rooms');
      const data = await response.json();
      
      if (data.success) {
        setRooms(data.rooms);
      }
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const createOffer = async () => {
    setLoading(true);
    
    try {
      const offerData = {
        ...formData,
        categories: formData.categories.split(',').map(s => s.trim()),
        brands: formData.brands.split(',').map(s => s.trim()),
        startTime: new Date(formData.startTime),
        endTime: new Date(formData.endTime)
      };
      
      const response = await fetch('http://192.168.0.100:5000/api/admin/rooms-offer', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(offerData)
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert('Success', 'Room offer created successfully!');
        setFormData({
          name: '',
          categories: '',
          brands: '',
          startTime: '',
          endTime: ''
        });
      } else {
        Alert.alert('Error', data.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to create room offer');
    } finally {
      setLoading(false);
    }
  };

  const renderRoom = ({ item }) => (
    <View style={styles.roomCard}>
      <Text style={styles.roomName}>{item.name}</Text>
      <Text>Size: {item.size}</Text>
      <Text>Status: {item.status}</Text>
      <Text>Members: {item.memberCount}</Text>
      <Text>Created: {new Date(item.createdAt).toLocaleDateString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Admin - Room Management</Text>
      
      <View style={styles.formSection}>
        <Text style={styles.sectionTitle}>Create New Room Offer</Text>
        
        <TextInput
          style={styles.input}
          placeholder="Offer Name"
          value={formData.name}
          onChangeText={text => setFormData({ ...formData, name: text })}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Categories (comma separated)"
          value={formData.categories}
          onChangeText={text => setFormData({ ...formData, categories: text })}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Brands (comma separated)"
          value={formData.brands}
          onChangeText={text => setFormData({ ...formData, brands: text })}
        />
        
        <TextInput
          style={styles.input}
          placeholder="Start Time (YYYY-MM-DD)"
          value={formData.startTime}
          onChangeText={text => setFormData({ ...formData, startTime: text })}
        />
        
        <TextInput
          style={styles.input}
          placeholder="End Time (YYYY-MM-DD)"
          value={formData.endTime}
          onChangeText={text => setFormData({ ...formData, endTime: text })}
        />
        
        <TouchableOpacity 
          style={[styles.createButton, loading && styles.buttonDisabled]}
          onPress={createOffer}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Creating...' : 'Create Offer'}
          </Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.roomsSection}>
        <Text style={styles.sectionTitle}>Active Rooms</Text>
        
        <FlatList
          data={rooms}
          renderItem={renderRoom}
          keyExtractor={item => item._id}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  formSection: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 6,
    marginBottom: 12,
    fontSize: 16
  },
  createButton: {
    backgroundColor: '#007bff',
    padding: 16,
    borderRadius: 6,
    alignItems: 'center'
  },
  buttonDisabled: {
    backgroundColor: '#ccc'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  roomsSection: {
    flex: 1
  },
  roomCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12
  },
  roomName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8
  }
});

export default AdminRooms;