// AppNavigation.js
import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "react-native-vector-icons/Ionicons";

// Import your screens
import Index from "./Index.js";
import ProductDetailPage from "./ProductDetail.js";
import ProductsList from "./ProductList.js";
import BillingScreen from "./Billing.js";
import OrderConfirmation from "./OrderSuccess.js";
import Login from "./Login.js";
import RegisterScreen from "./RegisterScreen.js";
import ProfileScreen from "./ProfileSection.js";
import OrdersScreen from "./OrdersScreen.js";
import WishlistScreen from "./WishlistScreen.js";
import ReferralScreen from "./ReferralScreen.js";
import SupportScreen from "./SupportScreen.js";
import AddressesScreen from "./AdressesScreen.js";
import OrderDetailsScreen from "./OrderDetailScreen.js";
import CategoriesPage from "./CategoriesPage.js";
import { SearchBar } from "react-native-screens";
import SearchScreen from "./Search.js";
import CompleteProfileScreen from "./CompleteProfile.js";
import RoomsList from "./User/RoomsList.js";
import CreateRoom from "./User/CreateRoom.js";
import JoinRoom from "./User/JoinRoom.js";
import RoomDashboard from "./User/RoomDashboard.js";
import AddProducts from "./User/Addproduct.js";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* -------------------- TABS -------------------- */
function AppTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: true,
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "gray",
        tabBarStyle: {
          backgroundColor: "#fff",
          borderTopWidth: 0.5,
          height: 60,
          paddingBottom: 8,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName;
          if (route.name === "Home") {
            iconName = "home-outline";
          } else if (route.name === "Categories") {
            iconName = "apps-outline";
          } 
           else if (route.name === "Room") {
            iconName = "pricetag-outline";
           }else if (route.name === "Orders") {
            iconName = "cart-outline";
          } else if (route.name === "Account") {
            iconName = "person-outline";
          }
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={Index} />
      <Tab.Screen name="Categories" component={CategoriesPage} />
      <Tab.Screen name="Room" component={RoomsList} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Account" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

/* -------------------- STACK (with Tabs) -------------------- */
export default function AppNavigation({ isLoggedIn }) {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isLoggedIn ? (
        <>
          {/* 👇 Tabs as main entry */}
          <Stack.Screen name="MainTabs" component={AppTabs} />

          {/* Other pages (outside tabs) */}
          <Stack.Screen name="ProductDetail" component={ProductDetailPage} />
          <Stack.Screen name="ProductList" component={ProductsList} />
          <Stack.Screen name="BillNow" component={BillingScreen} />
          <Stack.Screen name="OrderConfirmation" component={OrderConfirmation} />
          <Stack.Screen name="Wishlist" component={WishlistScreen} />
          <Stack.Screen name="Referral" component={ReferralScreen} />
          <Stack.Screen name="Support" component={SupportScreen} />
          <Stack.Screen name="Search" component={SearchScreen} />
          <Stack.Screen name="Addresses" component={AddressesScreen} />
          <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
          <Stack.Screen name="CompleteProfile" component={CompleteProfileScreen} />
           <Stack.Screen name="RoomList" component={RoomsList} options={{ title: 'Room Offers' }} />
        <Stack.Screen name="CreateRoom" component={CreateRoom} options={{ title: 'Create Room' }} />
        <Stack.Screen name="JoinRoom" component={JoinRoom} options={{ title: 'Join Room' }} />
        <Stack.Screen name="RoomDashboard" component={RoomDashboard} options={{ title: 'Room Dashboard' }} />
        <Stack.Screen name="AddProducts" component={AddProducts} options={{ title: 'Add Products' }} />
             <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}
