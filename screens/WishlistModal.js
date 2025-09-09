import React from 'react';
import { 
  Modal, 
  Animated, 
  Dimensions, 
  View, 
  Text, 
  TouchableOpacity, 
  FlatList, 
  Image, 
  StyleSheet ,TouchableWithoutFeedback  
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const WishlistModal = ({ visible, closeWishlist, wishlistSlideAnim, wishlistItems }) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="none"
      onRequestClose={closeWishlist}
    >
      <TouchableWithoutFeedback onPress={closeWishlist}>
        <View style={styles.cartBackdrop} />
      </TouchableWithoutFeedback>

      <Animated.View
        style={[
          styles.wishlistContainer,
          {
            transform: [
              {
                translateX: wishlistSlideAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [Dimensions.get("window").width, 0],
                }),
              },
            ],
          },
        ]}
      >
        <View style={styles.cartHeader}>
          <Text style={styles.cartTitle}>Your Wishlist</Text>
          <TouchableOpacity
            onPress={closeWishlist}
            style={styles.closeButton}
          >
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={wishlistItems}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.cartItem}>
              <Image
                source={{ uri: item.image }}
                style={styles.cartItemImage}
              />
              <View style={styles.cartItemDetails}>
                <Text style={styles.cartItemName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.cartItemPrice}>
                  ₹{item.price.toFixed(2)}
                </Text>
                <View style={styles.wishlistButtons}>
                  <TouchableOpacity style={styles.moveToCartButton}>
                    <Text style={styles.moveToCartText}>Add to Cart</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.deleteButton}>
                    <Ionicons
                      name="trash-outline"
                      size={20}
                      color="#ff3b30"
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
          contentContainerStyle={styles.cartItemsContainer}
          ListEmptyComponent={
            <View style={styles.emptyWishlist}>
              <Ionicons name="heart-outline" size={60} color="#e0e0e0" />
              <Text style={styles.emptyText}>Your wishlist is empty</Text>
              <Text style={styles.emptySubtext}>
                Save items you love for later
              </Text>
            </View>
          }
        />
      </Animated.View>
    </Modal>
  );
};

const { width } = Dimensions.get("window");
const styles = StyleSheet.create({
  cartBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  wishlistContainer: {
    position: "absolute",
    right: 0,
    top: 0,
    width: width * 0.85,
    height: "100%",
    backgroundColor: "#fff",
    padding: 16,
    elevation: 10,
  },
  cartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    marginBottom: 16,
  },
  cartTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#333",
    fontFamily: "Poppins-Bold",
  },
  closeButton: {
    padding: 8,
  },
  cartItemsContainer: {
    paddingBottom: 16,
  },
  cartItem: {
    flexDirection: "row",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cartItemImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    marginRight: 16,
  },
  cartItemDetails: {
    flex: 1,
    justifyContent: "center",
  },
  cartItemName: {
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    color: "#222",
    marginBottom: 4,
  },
  cartItemPrice: {
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
    color: "#14213d",
    marginBottom: 8,
  },
  wishlistButtons: {
    flexDirection: "row",
    marginTop: 10,
  },
  moveToCartButton: {
    backgroundColor: "#14213d",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 12,
    marginRight: 10,
  },
  moveToCartText: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Poppins-Medium",
  },
  deleteButton: {
    padding: 8,
    justifyContent: "center",
  },
  emptyWishlist: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 50,
  },
  emptyText: {
    fontSize: 18,
    fontFamily: "Poppins-SemiBold",
    color: "#333",
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    fontFamily: "Poppins-Regular",
    color: "#888",
    marginTop: 5,
  },
});

export default WishlistModal;