import React, { useEffect, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import MaterialIcons from "react-native-vector-icons/MaterialIcons";
import FontAwesome from "react-native-vector-icons/FontAwesome";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://192.168.0.100:5000/api";

const BillingScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const [currentStep, setCurrentStep] = useState(1);
  const {
    product,
    quantity: selectedQuantity,
    cartItems: passedCartItems,
    selectedOffers = [], // Added selectedOffers from route params
  } = route.params || {};

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [loadingAddresses, setLoadingAddresses] = useState(true);
const [offerProducts, setOfferProducts] = useState([]);
// Add this line with your other state declarations
const [selectedOffer, setSelectedOffer] = useState([]);
const [walletCredits, setWalletCredits] = useState(0); // User wallet balance
const [redeemCredits, setRedeemCredits] = useState(0); // Credits user wants to use

  // Initialize cart items including offer products
 const initialCartItems = React.useMemo(() => {
  // Process regular products
  const regularItems = passedCartItems?.length
    ? passedCartItems.map((item) => {
        const productData = item.productDetails || item;
        return {
          id: productData._id || item.productId,
          key: `product-${productData._id || item.productId}`,
          name: productData.name || "Unknown Product",
          price: parseFloat(
            (typeof productData.price === "string"
              ? productData.price.replace(/[^\d.]/g, "")
              : productData.price) || 0
          ),
          quantity: item.quantity || 1,
          image:
            (productData.images && productData.images[0]) ||
            productData.image ||
            null,
          vendorId: item.vendorId || productData.vendorId || null,
          type: "product",
        };
      })
    : product
    ? [
        {
          id: product._id,
          key: `product-${product._id}`,
          name: product.name || "Unknown Product",
          price: parseFloat(
            (typeof product.price === "string"
              ? product.price.replace(/[^\d.]/g, "")
              : product.price) || 0
          ),
          quantity: selectedQuantity || 1,
          image:
            (product.images && product.images[0]) || product.image || null,
          vendorId: product.vendorId || null,
          type: "product",
        },
      ]
    : [];

  // Process offer products with a fallback to an empty array
  const offerItems = (selectedOffers ?? []).map((offer) => ({
    id: offer._id || offer.id,
    key: `offer-${offer._id || offer.id}`,
    name: offer.name || "Special Offer",
    price: offer.price || 0,
    quantity: 1,
    image: offer.image || null,
    vendorId: offer.vendorId || product?.vendorId || null,
    type: "offer",
    offerId: offer._id || offer.id,
  }));

  return [...regularItems, ...offerItems];
}, [passedCartItems, product, selectedQuantity, selectedOffers]);

  const [cartItems, setCartItems] = useState(initialCartItems);

  const [newAddress, setNewAddress] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    country: "United States",
  });
  const [saveForNextTime, setSaveForNextTime] = useState(false);
  const [addingNew, setAddingNew] = useState(false);
useEffect(() => {
  const fetchWalletCredits = async () => {
    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) throw new Error("User not authenticated");

      const res = await axios.get(`${API_BASE_URL}/referral/stats/${userId}`);
      if (res.data && res.data.earnedCredits !== undefined) {
        setWalletCredits(res.data.earnedCredits);
      }
    } catch (error) {
      console.error("Failed to fetch wallet credits:", error);
    }
  };
  fetchWalletCredits();
}, []);

  // Corrected useEffect with async/await
  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const userId = await AsyncStorage.getItem("userId");
        if (!userId) {
          throw new Error("User not authenticated");
        }
        const res = await axios.get(`${API_BASE_URL}/address/${userId}`);
        if (res.data.success) {
          setAddresses(res.data.addresses);
          if (res.data.addresses.length > 0) {
            setSelectedAddressId(res.data.addresses[0]._id);
          }
        }
      } catch (err) {
        console.error("Failed to fetch addresses:", err);
      } finally {
        setLoadingAddresses(false);
      }
    };
    fetchAddresses();
  }, []);

  // Corrected handleSaveAddress with async/await
  const handleSaveAddress = async () => {
    if (!saveForNextTime) return;

    try {
      const userId = await AsyncStorage.getItem("userId");
      if (!userId) {
        throw new Error("User not authenticated");
      }
      const res = await axios.post(`${API_BASE_URL}/address/save`, {
        userId,
        ...newAddress,
      });
      if (res.data.success) {
        setAddresses((prev) => [...prev, res.data.address]);
        setSelectedAddressId(res.data.address._id);
        setAddingNew(false);
        setNewAddress({
          fullName: "",
          email: "",
          phone: "",
          address: "",
          city: "",
          state: "",
          zip: "",
          country: "United States",
        });
      }
    } catch (err) {
      console.error("Failed to save address:", err);
    }
  };

  const [paymentMethod, setPaymentMethod] = useState("creditCard");
  const [cardDetails, setCardDetails] = useState({
    cardNumber: "123454432",
    cardName: "Akhiles",
    expiry: "12/12",
    cvv: "123",
  });
  const [saveInfo, setSaveInfo] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const shippingMethods = [
    {
      id: "standard",
      name: "Standard Shipping",
      price: 4.99,
      delivery: "3-5 business days",
    },
    {
      id: "express",
      name: "Express Shipping",
      price: 9.99,
      delivery: "1-2 business days",
    },
    {
      id: "priority",
      name: "Priority Shipping",
      price: 14.99,
      delivery: "Next business day",
    },
  ];
  const [selectedShipping, setSelectedShipping] = useState("express");

  // Calculate totals
const calculateSubtotal = () => {
  // Use nullish coalescing to ensure cartItems is an array.
  // If cartItems is null or undefined, it defaults to an empty array [].
  return (cartItems ?? []).reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
};
  const calculateTax = () => calculateSubtotal() * 0;

  const getShippingCost = () => {
    const method = shippingMethods.find((m) => m.id === selectedShipping);
    return method ? method.price : 0;
  };

const calculateTotal = () =>
  calculateSubtotal() + calculateTax() + getShippingCost() - (redeemCredits || 0);

  const handleInputChange = (field, value) => {
    setNewAddress((prev) => ({ ...prev, [field]: value }));
  };

  const handleCardInputChange = (field, value) => {
    setCardDetails((prev) => ({ ...prev, [field]: value }));
  };

  const calculateDeliveryDate = () => {
    const deliveryDays = {
      standard: 5,
      express: 2,
      priority: 1,
    };
    const deliveryDate = new Date();
    deliveryDate.setDate(
      deliveryDate.getDate() + deliveryDays[selectedShipping]
    );
    return deliveryDate.toDateString();
  };

  const handleNextStep = () => {
    if (currentStep === 1) {
      setCurrentStep(2);
      return;
    }

    if (currentStep === 2) {
      const selectedAddress = addresses.find(
        (addr) => addr._id === selectedAddressId
      );
      const isNewAddressValid =
        newAddress.fullName &&
        newAddress.email &&
        newAddress.address &&
        newAddress.city &&
        newAddress.zip;

      if (!selectedAddress && (!addingNew || !isNewAddressValid)) {
        Alert.alert(
          "Missing Information",
          "Please select a saved address or fill in all required new address information."
        );
        return;
      }
      setCurrentStep(3);
    }
  };
 const handlePlaceOrder = async () => {
  if (!agreedToTerms) {
    Alert.alert("Terms Required", "Please agree to the terms and conditions");
    return;
  }

  if (
    paymentMethod === "creditCard" &&
    (!cardDetails.cardNumber ||
      !cardDetails.cardName ||
      !cardDetails.expiry ||
      !cardDetails.cvv)
  ) {
    Alert.alert(
      "Card Details Required",
      "Please enter complete credit card information"
    );
    return;
  }

  setIsPlacingOrder(true);
  setOrderError("");

  try {
    const userId = await AsyncStorage.getItem("userId");
    if (!userId) throw new Error("User not authenticated");

    // Map regular products from cartItems
    const productsToOrder = cartItems
      .filter((item) => item.type === "product")
      .map((item) => ({
        _id: item.id,
        vendorId: item.vendorId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image || "",
      }));

    // Combine regular products and the selected offers into one array
    const allItemsToOrder = [...productsToOrder, ...selectedOffer,...selectedOffers];

    // Validate shipping info
    const shippingInfo =
      addresses.length > 0
        ? addresses.find((addr) => addr._id === selectedAddressId) ||
          newAddress
        : newAddress;

    if (
      !shippingInfo ||
      !shippingInfo.fullName ||
      !shippingInfo.address ||
      !shippingInfo.city ||
      !shippingInfo.zip
    ) {
      throw new Error("Incomplete shipping information");
    }

    const vendorId = cartItems[0]?.vendorId;
    if (!vendorId) throw new Error("Vendor ID is missing");

    // Build final order data with all items
    const orderData = {
      userId,
      customer: {
        name: shippingInfo.fullName,
        email: shippingInfo.email,
        phone: shippingInfo.phone,
        address: {
          street: shippingInfo.address,
          city: shippingInfo.city,
          state: shippingInfo.state,
          postalCode: shippingInfo.zip,
          country: shippingInfo.country,
        },
      },
      // Pass the combined array to the 'products' field
      products: allItemsToOrder,
      paymentMethod,
      shippingAddress: {
        street: shippingInfo.address,
        city: shippingInfo.city,
        state: shippingInfo.state,
        postalCode: shippingInfo.zip,
        country: shippingInfo.country,
      },
      totalAmount: calculateTotal(),
       redeemedCredits: redeemCredits,
    };

    const response = await axios.post(`${API_BASE_URL}/orders`, orderData);
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 7);

    if (response.data && response.data.orderId) {
      navigation.navigate("OrderConfirmation", {
        orderId: response.data._id,
        orderDetails: {
          ...orderData,
          orderNumber: `ORD-${response.data._id}`,
          orderDate: new Date().toISOString(),
          estimatedDelivery: deliveryDate.toISOString(),
          paymentStatus: "Completed",
        },
      });
    } else {
      throw new Error("Failed to create order");
    }
  } catch (error) {
    console.error("Order placement error:", error);
    setOrderError("Failed to place order. Please try again.");
    Alert.alert("Order Error", "Failed to place order. Please try again.");
  } finally {
    setIsPlacingOrder(false);
  }
};
const handleOfferSelect = (offer) => {
  setSelectedOffer((prevOffers) => {
    // Check if the offer is already selected to avoid duplicates
    if (prevOffers.some((o) => o._id === offer._id)) {
      // If it exists, remove it (toggle behavior)
      return prevOffers.filter((o) => o._id !== offer._id);
    } else {
      // If it doesn't exist, add it
      return [...prevOffers, offer];
    }
  });
};
const subtotal = calculateTotal();

useEffect(() => {
  if (subtotal >= 2000) {
    const fetchOffers = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/offer/products`);
        // The API returns an array, not an object with a 'success' key.
        // So we set the state directly with the response data.
        if (response.data && Array.isArray(response.data)) {
          setOfferProducts(response.data);
        }
      } catch (error) {
        console.error("Failed to fetch offer products:", error);
      }
    };
    fetchOffers();
  } else {
    setOfferProducts([]);
  }
}, [subtotal]);
const renderOffers = () => {
  if (subtotal < 2000) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Offers</Text>
        <Text style={styles.ineligibleText}>
          Purchase for ₹{(2000 - subtotal).toFixed(2)} more to unlock special offers!
        </Text>
      </View>
    );
  }

  if (offerProducts.length === 0) {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Special Offers for You!</Text>
        <Text style={styles.noOffersText}>No special offers available at this time.</Text>
      </View>
    );
  }

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Special Offers for You!</Text>
      {offerProducts.map((offer) => {
        // Check if the current offer is in the selectedOffers array
        const isSelected = selectedOffers.some((o) => o._id === offer._id);

        return (
          <TouchableOpacity
            key={offer._id}
            style={[styles.offerItem, isSelected && styles.selectedOfferItem]}
            onPress={() => handleOfferSelect(offer)}
          >
            {offer.image ? (
              <Image
                source={{ uri: `http://192.168.0.100:5000${offer.image}` }}
                style={styles.offerImage}
              />
            ) : (
              <View style={styles.noImageBox}>
                <Ionicons name="image-outline" size={30} color="#777" />
              </View>
            )}
            <View style={styles.offerDetails}>
              <Text style={styles.offerName}>{offer.name}</Text>
              <Text style={styles.offerPrice}>₹{offer.price.toFixed(2)}</Text>
              <Text style={styles.offerDescription}>
                {offer.description} - {offer.discountPercentage}% Off!
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
  const renderCartItem = (item) => (
    <View key={item.key} style={styles.cartItem}>
       <Image
          source={{ uri: `${item.image}` }}
          style={styles.cartItemImage}
        />
      <View style={{ flex: 1 }}>
        <Text style={styles.cartItemName}>
          {item.name}
          {item.type === "offer" && (
            <Text style={styles.offerBadge}> (OFFER)</Text>
          )}
        </Text>
        <Text style={styles.cartItemQty}>Qty: {item.quantity}</Text>
      </View>
      <Text
        style={[
          styles.cartItemTotal,
          item.type === "offer" && styles.offerPrice,
        ]}
      >
        ₹{(item.price * item.quantity).toFixed(2)}
      </Text>
    </View>
  );

  const renderShippingMethod = (method) => (
    <TouchableOpacity
      key={method.id}
      style={[
        styles.shippingMethod,
        selectedShipping === method.id && styles.selectedShippingMethod,
      ]}
      onPress={() => setSelectedShipping(method.id)}
    >
      <View style={styles.radioButton}>
        {selectedShipping === method.id && (
          <View style={styles.radioButtonSelected} />
        )}
      </View>
      <View style={styles.shippingMethodDetails}>
        <Text style={styles.shippingMethodName}>{method.name}</Text>
        <Text style={styles.shippingMethodDelivery}>{method.delivery}</Text>
      </View>
      <Text style={styles.shippingMethodPrice}>₹{method.price.toFixed(2)}</Text>
    </TouchableOpacity>
  );

  const renderStepIndicator = () => (
    <View style={styles.stepContainer}>
      <TouchableOpacity
        style={[styles.step, currentStep === 1 && styles.activeStep]}
        onPress={() => setCurrentStep(1)}
      >
        <Text
          style={[styles.stepText, currentStep === 1 && styles.activeStepText]}
        >
          1
        </Text>
        <Text style={styles.stepLabel}>Summary</Text>
      </TouchableOpacity>

      <View style={styles.stepDivider} />

      <TouchableOpacity
        style={[styles.step, currentStep === 2 && styles.activeStep]}
        onPress={() => setCurrentStep(2)}
      >
        <Text
          style={[styles.stepText, currentStep === 2 && styles.activeStepText]}
        >
          2
        </Text>
        <Text style={styles.stepLabel}>Shipping</Text>
      </TouchableOpacity>

      <View style={styles.stepDivider} />

      <TouchableOpacity
        style={[styles.step, currentStep === 3 && styles.activeStep]}
        onPress={() => setCurrentStep(3)}
      >
        <Text
          style={[styles.stepText, currentStep === 3 && styles.activeStepText]}
        >
          3
        </Text>
        <Text style={styles.stepLabel}>Payment</Text>
      </TouchableOpacity>
    </View>
  );

  const renderOrderSummary = () => (
    <>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Order Summary</Text>
        {cartItems.map(renderCartItem)}
{walletCredits >= 50 && (
  <View style={{ marginVertical: 10 }}>
    <Text style={{ fontWeight: "bold" }}>
      You have ₹{walletCredits.toFixed(2)} wallet credits
    </Text>

    <View style={{ flexDirection: "row", alignItems: "center", marginTop: 5 }}>
      <TextInput
        style={[styles.input, { flex: 1 }]}
        placeholder="Enter credits to redeem"
        keyboardType="numeric"
        value={redeemCredits.toString()}
        onChangeText={(text) => {
          let val = parseFloat(text) || 0;
          // Ensure user cannot redeem more than walletCredits or total
          val = Math.min(val, walletCredits, calculateTotal());
          setRedeemCredits(val);
        }}
      />
      <Text style={{ marginLeft: 8 }}>₹</Text>
    </View>
  </View>
)}
        <View style={styles.summaryRow}>
          <Text>Subtotal:</Text>
          <Text>₹{calculateSubtotal().toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text>Shipping:</Text>
          <Text>₹{getShippingCost().toFixed(2)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text>Tax (8%):</Text>
          <Text>₹{calculateTax().toFixed(2)}</Text>
        </View>
        <View style={[styles.summaryRow, styles.totalRow]}>
          <Text style={styles.totalText}>Total:</Text>
          <Text style={styles.totalText}>₹{calculateTotal().toFixed(2)}</Text>
        </View>
      </View>
{renderOffers()}
      
    </>
  );

  const renderShippingInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Shipping Information</Text>

      {loadingAddresses ? (
        <ActivityIndicator size="large" color="#4b6584" />
      ) : (
        <>
          {addresses.length > 0 && !addingNew && (
            <View style={{ marginBottom: 20 }}>
              <Text
                style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}
              >
                Select a Saved Address
              </Text>
              {addresses.map((addr) => (
                <TouchableOpacity
                  key={addr._id}
                  style={[
                    styles.addressItem,
                    selectedAddressId === addr._id &&
                      styles.selectedAddressItem,
                  ]}
                  onPress={() => setSelectedAddressId(addr._id)}
                >
                  <View style={styles.radioButton}>
                    {selectedAddressId === addr._id && (
                      <View style={styles.radioButtonSelected} />
                    )}
                  </View>
                  <Text
                    style={styles.addressText}
                  >{`${addr.fullName}, ${addr.address}, ${addr.city}, ${addr.state} ${addr.zip}`}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                onPress={() => setAddingNew(true)}
                style={styles.addNewButton}
              >
                <Text style={styles.addNewButtonText}>+ Add a New Address</Text>
              </TouchableOpacity>
            </View>
          )}

          {(addingNew || addresses.length === 0) && (
            <View>
              {addresses.length > 0 && (
                <TouchableOpacity
                  onPress={() => setAddingNew(false)}
                  style={styles.backToSavedButton}
                >
                  <Text style={styles.backToSavedButtonText}>
                    ← Use Saved Address
                  </Text>
                </TouchableOpacity>
              )}
              <Text
                style={{ fontSize: 16, fontWeight: "bold", marginBottom: 10 }}
              >
                {addresses.length > 0
                  ? "Add New Address"
                  : "Enter Shipping Details"}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Full Name *"
                value={newAddress.fullName}
                onChangeText={(text) => handleInputChange("fullName", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Email *"
                keyboardType="email-address"
                value={newAddress.email}
                onChangeText={(text) => handleInputChange("email", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Phone"
                keyboardType="phone-pad"
                value={newAddress.phone}
                onChangeText={(text) => handleInputChange("phone", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Address *"
                value={newAddress.address}
                onChangeText={(text) => handleInputChange("address", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="City *"
                value={newAddress.city}
                onChangeText={(text) => handleInputChange("city", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="State"
                value={newAddress.state}
                onChangeText={(text) => handleInputChange("state", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="ZIP *"
                keyboardType="numeric"
                value={newAddress.zip}
                onChangeText={(text) => handleInputChange("zip", text)}
              />
              <TextInput
                style={styles.input}
                placeholder="Country"
                value={newAddress.country}
                onChangeText={(text) => handleInputChange("country", text)}
              />

              <TouchableOpacity
                style={styles.saveInfoContainer}
                onPress={() => setSaveForNextTime(!saveForNextTime)}
              >
                <View
                  style={[
                    styles.checkbox,
                    saveForNextTime && styles.checkedBox,
                  ]}
                >
                  {saveForNextTime && (
                    <MaterialIcons name="check" size={16} color="#fff" />
                  )}
                </View>
                <Text style={styles.saveInfoText}>
                  Save this address for next time
                </Text>
              </TouchableOpacity>
              {saveForNextTime && (
                <TouchableOpacity
                  onPress={handleSaveAddress}
                  style={styles.saveAddressButton}
                >
                  <Text style={styles.saveAddressButtonText}>Save Address</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </>
      )}
    </View>
  );

  const renderPaymentInfo = () => (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Payment Method</Text>

      <View style={styles.paymentMethods}>
        <TouchableOpacity
          style={[
            styles.paymentMethod,
            paymentMethod === "creditCard" && styles.selectedPaymentMethod,
          ]}
          onPress={() => setPaymentMethod("creditCard")}
        >
          <Ionicons
            name="card"
            size={24}
            color={paymentMethod === "creditCard" ? "#4b6584" : "#a0aec0"}
          />
          <Text
            style={[
              styles.paymentMethodText,
              paymentMethod === "creditCard" &&
                styles.selectedPaymentMethodText,
            ]}
          >
            Credit Card
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentMethod,
            paymentMethod === "paypal" && styles.selectedPaymentMethod,
          ]}
          onPress={() => setPaymentMethod("paypal")}
        >
          <FontAwesome
            name="paypal"
            size={24}
            color={paymentMethod === "paypal" ? "#4b6584" : "#a0aec0"}
          />
          <Text
            style={[
              styles.paymentMethodText,
              paymentMethod === "paypal" && styles.selectedPaymentMethodText,
            ]}
          >
            PayPal
          </Text>
        </TouchableOpacity>
      </View>

      {paymentMethod === "creditCard" && (
        <>
          <TextInput
            style={styles.input}
            placeholder="Card Number *"
            keyboardType="numeric"
            maxLength={16}
            value={cardDetails.cardNumber}
            onChangeText={(text) => handleCardInputChange("cardNumber", text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Name on Card *"
            value={cardDetails.cardName}
            onChangeText={(text) => handleCardInputChange("cardName", text)}
          />
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <TextInput
              style={[styles.input, { flex: 1, marginRight: 8 }]}
              placeholder="Expiry Date MM/YY *"
              maxLength={5}
              value={cardDetails.expiry}
              onChangeText={(text) => handleCardInputChange("expiry", text)}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="CVV *"
              keyboardType="numeric"
              maxLength={4}
              value={cardDetails.cvv}
              onChangeText={(text) => handleCardInputChange("cvv", text)}
            />
          </View>
        </>
      )}

      {paymentMethod === "paypal" && (
        <Text style={{ marginTop: 10, fontStyle: "italic", color: "#555" }}>
          You will be redirected to PayPal to complete your payment
        </Text>
      )}


      <TouchableOpacity
        style={styles.saveInfoContainer}
        onPress={() => setAgreedToTerms(!agreedToTerms)}
      >
        <View style={[styles.checkbox, agreedToTerms && styles.checkedBox]}>
          {agreedToTerms && (
            <MaterialIcons name="check" size={16} color="#fff" />
          )}
        </View>
        <Text style={styles.saveInfoText}>
          I agree to the Terms & Conditions and Privacy Policy
        </Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 32 }} />
      </View>

      {renderStepIndicator()}

   <ScrollView contentContainerStyle={styles.scrollContent}>
  {currentStep === 1 && (
    <>
      {renderOrderSummary()}
    </>
  )}

  {currentStep === 2 && renderShippingInfo()}
  {currentStep === 3 && renderPaymentInfo()}

  {orderError ? <Text style={styles.errorText}>{orderError}</Text> : null}
</ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity
            style={[styles.footerButton, styles.backButton]}
            onPress={() => setCurrentStep(currentStep - 1)}
          >
            <Text style={styles.footerButtonText}>Back</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[
            styles.footerButton,
            styles.nextButton,
            isPlacingOrder && { opacity: 0.6 },
          ]}
          onPress={currentStep === 3 ? handlePlaceOrder : handleNextStep}
          disabled={isPlacingOrder}
        >
          {isPlacingOrder ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.footerButtonText}>
              {currentStep === 3 ? "Place Order" : "Continue"}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#f9f9f9" },
  scrollContent: { padding: 16, paddingBottom: 80 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    backgroundColor: "#fff",
  },
  backButton: { padding: 8 },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    flex: 1,
    textAlign: "center",
  },
  section: {
    marginBottom: 20,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 16,
    color: "#333",
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  stepContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  step: {
    alignItems: "center",
    padding: 8,
    borderRadius: 20,
    width: 70,
  },
  stepText: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#f0f0f0",
    textAlign: "center",
    lineHeight: 30,
    color: "#777",
    fontWeight: "bold",
    marginBottom: 4,
  },
  activeStep: {
    backgroundColor: "#f0f7ff",
  },
  activeStepText: {
    backgroundColor: "#4b6584",
    color: "#fff",
  },
  stepLabel: {
    fontSize: 12,
    color: "#777",
    fontWeight: "500",
  },
  stepDivider: {
    height: 1,
    flex: 1,
    backgroundColor: "#ddd",
    marginHorizontal: 4,
  },
  input: {
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    paddingVertical: 14,
    marginBottom: 16,
    fontSize: 16,
    backgroundColor: "#fff",
  },
  saveInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1,
    borderColor: "#ccc",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
    backgroundColor: "#fff",
  },
  checkedBox: { backgroundColor: "#4b6584", borderColor: "#4b6584" },
  saveInfoText: { fontSize: 14, color: "#555", flex: 1 },
  shippingMethod: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    marginBottom: 12,
  },
  selectedShippingMethod: {
    borderColor: "#4b6584",
    backgroundColor: "#f0f7ff",
  },
  radioButton: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: "#4b6584",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  radioButtonSelected: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: "#4b6584",
  },
  shippingMethodDetails: { flex: 1 },
  shippingMethodName: { fontWeight: "600", color: "#333" },
  shippingMethodDelivery: { fontSize: 13, color: "#777" },
  shippingMethodPrice: { fontWeight: "700", color: "#333" },
  paymentMethods: { flexDirection: "row", marginBottom: 16 },
  paymentMethod: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    marginRight: 12,
    flex: 1,
    justifyContent: "center",
  },
  selectedPaymentMethod: {
    borderColor: "#4b6584",
    backgroundColor: "#f0f7ff",
  },
  paymentMethodText: {
    marginLeft: 8,
    fontSize: 15,
    color: "#666",
    fontWeight: "500",
  },
  selectedPaymentMethodText: {
    color: "#4b6584",
    fontWeight: "600",
  },
  cartItem: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "center",
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cartItemImage: {
    width: 70,
    height: 70,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: "#f0f0f0",
  },
  noImageBox: {
    width: 70,
    height: 70,
    backgroundColor: "#f5f5f5",
    marginRight: 16,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  cartItemName: {
    fontWeight: "600",
    fontSize: 16,
    color: "#333",
    marginBottom: 4,
  },
  cartItemQty: {
    fontSize: 14,
    color: "#777",
  },
  cartItemTotal: {
    fontWeight: "700",
    fontSize: 16,
    color: "#333",
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
    paddingVertical: 4,
  },
  totalRow: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderColor: "#eee",
  },
  totalText: {
    fontWeight: "700",
    fontSize: 16,
    color: "#333",
  },
  footer: {
    flexDirection: "row",
    padding: 16,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  footerButton: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    backgroundColor: "#f0f0f0",
    marginRight: 12,
  },
  nextButton: {
    backgroundColor: "#14213d",
  },
  footerButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
  errorText: {
    marginTop: 12,
    color: "red",
    textAlign: "center",
    padding: 8,
    backgroundColor: "#ffeeee",
    borderRadius: 8,
  },
  addressItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    marginBottom: 10,
  },
  selectedAddressItem: {
    borderColor: "#4b6584",
    backgroundColor: "#f0f7ff",
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    color: "#333",
    marginLeft: 10,
  },
  addNewButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingVertical: 8,
  },
  addNewButtonText: {
    color: "#4b6584",
    fontWeight: "bold",
  },
  backToSavedButton: {
    marginBottom: 10,
  },
  backToSavedButtonText: {
    color: "#4b6584",
    textDecorationLine: "underline",
  },
  saveAddressButton: {
    backgroundColor: "#4b6584",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 15,
  },
  saveAddressButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  offerBadge: {
    color: "#e63946",
    fontSize: 12,
    fontWeight: "bold",
  },
  offerPrice: {
    color: "#e63946",
    fontWeight: "bold",
  },
    offerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    padding: 10,
    marginVertical: 8,
  },
  offerImage: {
    width: 60,
    height: 60,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  noImageBox: {
    width: 60,
    height: 60,
    borderRadius: 8,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  offerDetails: {
    flex: 1,
    marginLeft: 10,
  },
  offerName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  offerPrice: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  offerDescription: {
    fontSize: 12,
    color: '#555',
    marginTop: 4,
    fontStyle: 'italic',
  },
  ineligibleText: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
  noOffersText: {
    fontSize: 14,
    color: '#777',
    textAlign: 'center',
    marginTop: 10,
    fontStyle: 'italic',
  },
});

export default BillingScreen;
