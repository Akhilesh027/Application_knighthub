import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await fetch('http://192.168.0.100:5000/api/admin/rooms-dashboard');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.stats);
        setRecentOrders(data.recentOrders);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading dashboard...</Text>
      </View>
    );
  }

  if (!stats) {
    return (
      <View style={styles.center}>
        <Text>Failed to load dashboard data</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Admin Dashboard</Text>
      
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.totalRooms}</Text>
          <Text style={styles.statLabel}>Total Rooms</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.activeRooms}</Text>
          <Text style={styles.statLabel}>Active Rooms</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>{stats.unlockedRooms}</Text>
          <Text style={styles.statLabel}>Unlocked Rooms</Text>
        </View>
        
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₹{stats.totalRevenue}</Text>
          <Text style={styles.statLabel}>Total Revenue</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recent Orders</Text>
        
        {recentOrders.map(order => (
          <View key={order._id} style={styles.orderCard}>
            <Text style={styles.orderId}>Order #{order._id.slice(-6)}</Text>
            <Text>User: {order.userId.name}</Text>
            <Text>Amount: ₹{order.totalAmount}</Text>
            <Text>Date: {new Date(order.createdAt).toLocaleDateString()}</Text>
          </View>
        ))}
        
        {recentOrders.length === 0 && (
          <Text style={styles.noData}>No recent orders</Text>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5'
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center'
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20
  },
  statCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4
  },
  statLabel: {
    fontSize: 14,
    color: '#666'
  },
  section: {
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
  orderCard: {
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingVertical: 12
  },
  orderId: {
    fontWeight: 'bold',
    marginBottom: 4
  },
  noData: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic'
  }
});

export default AdminDashboard;