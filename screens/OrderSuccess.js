import React from "react";
import { 
  View, 
  Text, 
  Image, 
  StyleSheet, 
  ScrollView, 
  SafeAreaView,
  StatusBar
} from "react-native";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";

const OrderConfirmation = ({ route }) => {
  const { orderId, orderDetails } = route?.params || {};

  if (!orderDetails) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.errorText}>Order details not available</Text>
        </View>
      </SafeAreaView>
    );
  }

  const {
    orderNumber,
    orderDate,
    estimatedDelivery,
    totalAmount = 0,
    paymentMethod,
    paymentStatus,
    products = [],
     offers = [],   
    shippingAddress = {}
  } = orderDetails;

  // Format date safely
  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Calculate subtotal
  const subtotal = products.reduce((sum, product) => 
    sum + (product.price * product.quantity), 0
  );
  
  // Calculate shipping (fixed or percentage)
  const shippingCost = totalAmount - subtotal > 0 ? totalAmount - subtotal : 0;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar backgroundColor="#14213d" barStyle="light-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Order Confirmation</Text>
      </View>
      
      <ScrollView style={styles.container}>
        {/* Success Banner */}
        <View style={styles.successBanner}>
          <View style={styles.successIcon}>
            <Ionicons name="checkmark" size={32} color="#fff" />
          </View>
          <Text style={styles.successTitle}>Order Successful!</Text>
          <Text style={styles.successText}>
            Thank you for your purchase. Your order #{orderNumber} has been placed.
          </Text>
        </View>

        {/* Order Summary */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Summary</Text>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Order Number:</Text>
            <Text style={styles.summaryValue}>{orderNumber || "N/A"}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Order Date:</Text>
            <Text style={styles.summaryValue}>{formatDate(orderDate)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Estimated Delivery:</Text>
            <Text style={styles.summaryValue}>{formatDate(estimatedDelivery)}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Method:</Text>
            <Text style={styles.summaryValue}>{paymentMethod || "N/A"}</Text>
          </View>
          
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Status:</Text>
            <View style={[styles.statusBadge, 
              paymentStatus === 'Completed' ? styles.statusSuccess : styles.statusPending]}>
              <Text style={styles.statusText}>{paymentStatus || "N/A"}</Text>
            </View>
          </View>
        </View>

        {/* Shipping Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="location-on" size={20} color="#4b6584" />
            <Text style={styles.cardTitle}>Shipping Address</Text>
          </View>
          
          <View style={styles.addressContainer}>
            <Text style={styles.addressText}>{shippingAddress.street || ""}</Text>
            <Text style={styles.addressText}>
              {shippingAddress.city || ""}, {shippingAddress.state || ""} {shippingAddress.zip || ""}
            </Text>
            <Text style={styles.addressText}>{shippingAddress.country || ""}</Text>
           
          </View>
        </View>

        {/* Products */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Ionicons name="bag-handle" size={20} color="#4b6584" />
            <Text style={styles.cardTitle}>Products ({products.length})</Text>
          </View>
          
          {products.length > 0 ? (
            products.map((product, index) => (
              <View key={index} style={styles.productRow}>
                {product.image && (
                  <Image
                    source={{ uri: `${product.image}`}}
                    style={styles.productImage}
                  />
                )}
                <View style={styles.productInfo}>
                  <Text style={styles.productName} numberOfLines={2}>
                    {product.name || "Unnamed Product"}
                  </Text>
                  <View style={styles.productDetails}>
                    {product.size && (
                      <Text style={styles.productDetail}>Size: {product.size}</Text>
                    )}
                    {product.color && (
                      <Text style={styles.productDetail}>Color: {product.color}</Text>
                    )}
                  </View>
                  <View style={styles.priceRow}>
                    <Text style={styles.productPrice}>
                      ₹{Number(product.price || 0).toFixed(2)}
                    </Text>
                    <Text style={styles.productQuantity}>× {product.quantity || 1}</Text>
                    <Text style={styles.productTotal}>
                      ₹{(product.price * product.quantity).toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            ))
          ) : (
            <Text style={styles.noProducts}>No products in this order.</Text>
          )}
          {/* Offer Products */}
{offers.length > 0 && (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <Ionicons name="gift" size={20} color="#4b6584" />
      <Text style={styles.cardTitle}>Offer Products ({offers.length})</Text>
    </View>

    {offers.map((offer, index) => (
      <View key={index} style={styles.productRow}>
        {offer.image && (
          <Image
            source={{ uri: `http://192.168.0.100:5000${offer.image}` }}
            style={styles.productImage}
          />
        )}
        <View style={styles.productInfo}>
          <Text style={styles.productName} numberOfLines={2}>
            {offer.name}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.productPrice}>₹{offer.price.toFixed(2)}</Text>
            <Text style={styles.productQuantity}>× {offer.quantity}</Text>
            <Text style={styles.productTotal}>
              ₹{(offer.price * offer.quantity).toFixed(2)}
            </Text>
          </View>
        </View>
      </View>
    ))}
  </View>
)}

        </View>

        {/* Order Total */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Order Total</Text>
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Subtotal:</Text>
            <Text style={styles.totalValue}>₹{subtotal.toFixed(2)}</Text>
          </View>
          
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Shipping:</Text>
            <Text style={styles.totalValue}>₹{shippingCost.toFixed(2)}</Text>
          </View>
          
          <View style={styles.divider} />
          
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, styles.grandTotal]}>Total:</Text>
            <Text style={[styles.totalValue, styles.grandTotal]}>
              ₹{Number(totalAmount).toFixed(2)}
            </Text>
          </View>
        </View>

        {/* Next Steps */}
        <View style={styles.nextSteps}>
          <Text style={styles.nextStepsTitle}>What's Next?</Text>
          <View style={styles.step}>
            <FontAwesome name="circle" size={8} color="#4b6584" style={styles.stepIcon} />
            <Text style={styles.stepText}>
              You'll receive an order confirmation email shortly
            </Text>
          </View>
          <View style={styles.step}>
            <FontAwesome name="circle" size={8} color="#4b6584" style={styles.stepIcon} />
            <Text style={styles.stepText}>
              We'll notify you when your order ships
            </Text>
          </View>
          <View style={styles.step}>
            <FontAwesome name="circle" size={8} color="#4b6584" style={styles.stepIcon} />
            <Text style={styles.stepText}>
              Track your order in the 'My Orders' section
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#14213d',
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    elevation: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
    fontFamily: 'sans-serif-medium',
  },
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f8f9fa',
  },
  successBanner: {
    backgroundColor: '#2a9d8f',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
  },
  successIcon: {
    backgroundColor: '#fff',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
    fontFamily: 'sans-serif-medium',
  },
  successText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
    lineHeight: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    paddingBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#14213d',
    marginLeft: 10,
    fontFamily: 'sans-serif-medium',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#495057',
    fontFamily: 'sans-serif',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    fontFamily: 'sans-serif-medium',
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 20,
  },
  statusSuccess: {
    backgroundColor: '#d4edda',
  },
  statusPending: {
    backgroundColor: '#fff3cd',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    fontFamily: 'sans-serif-medium',
  },
  addressContainer: {
    marginTop: 5,
  },
  addressText: {
    fontSize: 16,
    color: '#495057',
    marginBottom: 5,
    fontFamily: 'sans-serif',
  },
  productRow: {
    flexDirection: 'row',
    marginVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
    paddingBottom: 15,
  },
  productImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 15,
    backgroundColor: '#f8f9fa',
  },
  productInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  productName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    marginBottom: 5,
    fontFamily: 'sans-serif-medium',
  },
  productDetails: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  productDetail: {
    fontSize: 14,
    color: '#6c757d',
    backgroundColor: '#f8f9fa',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginRight: 8,
    marginBottom: 5,
    fontFamily: 'sans-serif',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  productPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#14213d',
    fontFamily: 'sans-serif-medium',
  },
  productQuantity: {
    fontSize: 14,
    color: '#6c757d',
    marginLeft: 10,
    marginRight: 'auto',
    fontFamily: 'sans-serif',
  },
  productTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#14213d',
    fontFamily: 'sans-serif-medium',
  },
  noProducts: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    paddingVertical: 20,
    fontFamily: 'sans-serif',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  totalLabel: {
    fontSize: 16,
    color: '#495057',
    fontFamily: 'sans-serif',
  },
  totalValue: {
    fontSize: 16,
    fontWeight: '500',
    color: '#212529',
    fontFamily: 'sans-serif-medium',
  },
  grandTotal: {
    fontSize: 18,
    fontWeight: '700',
    color: '#14213d',
  },
  divider: {
    height: 1,
    backgroundColor: '#e9ecef',
    marginVertical: 15,
  },
  nextSteps: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    elevation: 2,
  },
  nextStepsTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#14213d',
    marginBottom: 15,
    fontFamily: 'sans-serif-medium',
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepIcon: {
    marginTop: 6,
    marginRight: 10,
  },
  stepText: {
    fontSize: 16,
    color: '#495057',
    flex: 1,
    lineHeight: 24,
    fontFamily: 'sans-serif',
  },
  errorText: {
    color: "#e63946",
    fontSize: 18,
    textAlign: "center",
    marginTop: 40,
    fontFamily: 'sans-serif-medium',
  },
});

export default OrderConfirmation;