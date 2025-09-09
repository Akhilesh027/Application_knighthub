import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';

const AddProducts = ({ navigation, route }) => {
  const { roomId, roomOfferId } = route.params;
  const [products, setProducts] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await fetch(`http://192.168.0.100:5000/api/room-offers/${roomOfferId}`);
      const data = await response.json();
      
      if (data.success) {
        setProducts(data.offer.products);
      }
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleProductSelection = (product) => {
    setSelectedProducts(prev => {
      const isSelected = prev.some(p => p.productId === product.productId);
      if (isSelected) {
        return prev.filter(p => p.productId !== product.productId);
      } else {
        return [...prev, { ...product, quantity: 1 }];
      }
    });
  };

  const updateProductQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    
    setSelectedProducts(prev =>
      prev.map(product =>
        product.productId === productId
          ? { ...product, quantity }
          : product
      )
    );
  };

  const addProductsToRoom = async () => {
    if (selectedProducts.length === 0) {
      Alert.alert('Error', 'Please select at least one product');
      return;
    }

    setLoading(true);
    
    try {
      const response = await fetch(`http://192.168.0.100:5000/api/rooms/${roomId}/add-products`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          products: selectedProducts.map(p => ({
            productId: p.productId,
            quantity: p.quantity
          }))
        })
      });

      const data = await response.json();
      
      if (data.success) {
        Alert.alert('Success', 'Products added to room!');
        navigation.goBack();
      } else {
        Alert.alert('Error', data.error);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to add products');
      console.error('Add products error:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalAmount = selectedProducts.reduce((sum, product) => {
    return sum + (product.price * product.quantity);
  }, 0);

  if (loading) {
    return (
      <View style={styles.center}>
        <Text>Loading products...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Add Products to Room</Text>
      
      <View style={styles.productsSection}>
        <Text style={styles.sectionTitle}>Select Products ({selectedProducts.length} selected)</Text>
        
        {products.map(product => {
          const isSelected = selectedProducts.some(p => p.productId === product.productId);
          const selectedProduct = selectedProducts.find(p => p.productId === product.productId);
          
          return (
            <View key={product.productId} style={[
              styles.productCard,
              isSelected && styles.productCardSelected
            ]}>
              <TouchableOpacity onPress={() => toggleProductSelection(product)}>
                <Text style={styles.productName}>{product.name}</Text>
                <Text style={styles.productPrice}>₹{product.price}</Text>
                {product.discountedPrice && (
                  <Text style={styles.discountedPrice}>₹{product.discountedPrice} after discount</Text>
                )}
              </TouchableOpacity>
              
              {isSelected && (
                <View style={styles.quantityControls}>
                  <TouchableOpacity 
                    style={styles.quantityButton}
                    onPress={() => updateProductQuantity(product.productId, selectedProduct.quantity - 1)}
                  >
                    <Text style={styles.quantityButtonText}>-</Text>
                  </TouchableOpacity>
                  
                  <Text style={styles.quantityText}>{selectedProduct.quantity}</Text>
                  
                  <TouchableOpacity 
                    style={styles.quantityButton}
                    onPress={() => updateProductQuantity(product.productId, selectedProduct.quantity + 1)}
                  >
                    <Text style={styles.quantityButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          );
        })}
      </View>

      {selectedProducts.length > 0 && (
        <View style={styles.summarySection}>
          <Text style={styles.summaryTitle}>Order Summary</Text>
          {selectedProducts.map(product => (
            <View key={product.productId} style={styles.summaryItem}>
              <Text>{product.name} x {product.quantity}</Text>
              <Text>₹{product.price * product.quantity}</Text>
            </View>
          ))}
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>Total:</Text>
            <Text style={styles.totalAmount}>₹{totalAmount}</Text>
          </View>
        </View>
      )}
      
      <TouchableOpacity 
        style={[styles.addButton, (loading || selectedProducts.length === 0) && styles.buttonDisabled]}
        onPress={addProductsToRoom}
        disabled={loading || selectedProducts.length === 0}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Adding...' : `Add Products (₹${totalAmount})`}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: 'white'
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
  productsSection: {
    marginBottom: 20
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16
  },
  productCard: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    borderRadius: 6,
    marginBottom: 8
  },
  productCardSelected: {
    borderColor: '#007bff',
    backgroundColor: '#f0f8ff'
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4
  },
  productPrice: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4
  },
  discountedPrice: {
    fontSize: 14,
    color: '#28a745',
    fontWeight: '600'
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    justifyContent: 'center'
  },
  quantityButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#007bff',
    alignItems: 'center',
    justifyContent: 'center'
  },
  quantityButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold'
  },
  quantityText: {
    marginHorizontal: 15,
    fontSize: 16,
    fontWeight: '600'
  },
  summarySection: {
    backgroundColor: '#f8f9fa',
    padding: 16,
    borderRadius: 8,
    marginBottom: 20
  },
  summaryTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#ddd'
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold'
  },
  totalAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#28a745'
  },
  addButton: {
    backgroundColor: '#28a745',
    padding: 16,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 20
  },
  buttonDisabled: {
    backgroundColor: '#ccc'
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  }
});

export default AddProducts;