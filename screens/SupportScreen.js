import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Alert,
  FlatList,
  Linking,
  Share,
  SafeAreaView,
  StatusBar
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { useNavigation } from '@react-navigation/native';



const SupportScreen = () => {
  const navigation = useNavigation();
  const [activeCategory, setActiveCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');

  const faqCategories = [
    { id: 'general', name: 'General', icon: 'help-circle' },
    { id: 'orders', name: 'Orders', icon: 'bag' },
    { id: 'payments', name: 'Payments', icon: 'card' },
    { id: 'returns', name: 'Returns', icon: 'refresh' },
    { id: 'account', name: 'Account', icon: 'person' },
  ];

  const faqItems = {
    general: [
      { question: 'How do I contact customer support?', answer: 'You can reach our support team 24/7 through the live chat feature or by emailing support@shopapp.com.' },
      { question: 'What are your business hours?', answer: 'Our customer support team is available 24 hours a day, 7 days a week.' },
      { question: 'Do you have a physical store?', answer: 'We are an online-only retailer but occasionally have pop-up stores in major cities.' },
    ],
    orders: [
      { question: 'How can I track my order?', answer: 'You can track your order from the "My Orders" section in the app. We\'ll also send you regular updates via email and SMS.' },
      { question: 'Can I modify my order after placing it?', answer: 'You can modify your order within 30 minutes of placing it. After that, please contact our support team immediately.' },
      { question: 'Why is my order delayed?', answer: 'Orders can be delayed due to weather conditions, high demand, or logistical issues. We apologize for any inconvenience.' },
    ],
    payments: [
      { question: 'What payment methods do you accept?', answer: 'We accept credit/debit cards, UPI, net banking, and popular wallets like Paytm and PhonePe.' },
      { question: 'Is it safe to pay on your app?', answer: 'Yes, we use industry-standard encryption to protect your payment information.' },
      { question: 'Why was my payment declined?', answer: 'Payment can be declined due to insufficient funds, incorrect details, or bank restrictions. Please try again or use a different method.' },
    ],
    returns: [
      { question: 'What is your return policy?', answer: 'We offer a 30-day return policy for most items. Some products like innerwear and personalized items cannot be returned.' },
      { question: 'How do I initiate a return?', answer: 'Go to "My Orders", select the item you want to return, and follow the instructions. We\'ll arrange a pickup within 24 hours.' },
      { question: 'How long does it take to process a refund?', answer: 'Refunds are processed within 5-7 business days after we receive the returned item.' },
    ],
    account: [
      { question: 'How do I reset my password?', answer: 'Go to the login screen, tap "Forgot Password", and follow the instructions sent to your registered email.' },
      { question: 'Can I have multiple addresses?', answer: 'Yes, you can save up to 5 addresses in your address book for faster checkout.' },
      { question: 'How do I update my personal information?', answer: 'Go to your profile settings where you can edit your name, email, phone number, and other details.' },
    ],
  };

  const contactOptions = [
    { id: 'chat', title: 'Live Chat', description: 'Chat with our support team', icon: 'chatbubbles', color: '#6a51ae' },
    { id: 'email', title: 'Email Us', description: 'Get a response within 24 hours', icon: 'mail', color: '#4caf50' },
    { id: 'call', title: 'Call Support', description: 'Mon-Sat, 9AM-6PM', icon: 'call', color: '#ff9800' },
  ];

  const handleContactOption = (option) => {
    if (option === 'call') {
      Linking.openURL('tel:+18005551234');
    } else if (option === 'email') {
      Linking.openURL('mailto:support@shopapp.com');
    } else {
      Alert.alert('Live Chat', 'Our live chat agents are available 24/7 to assist you.');
    }
  };

  const renderFaqItem = ({ item, index }) => (
    <View style={styles.faqItem}>
      <Text style={styles.faqQuestion}>{item.question}</Text>
      <Text style={styles.faqAnswer}>{item.answer}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safeContainer}>
      <StatusBar backgroundColor="#6a51ae" barStyle="light-content" />
      <View style={styles.container}>
        <View style={styles.screenHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.screenTitle}>Support & Help</Text>
          <View style={styles.emptyView} />
        </View>

        <ScrollView style={styles.scrollContainer}>
          {/* Search Bar */}
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={20} color="#666" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search for help topics..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          {/* Contact Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Get Help Quickly</Text>
            <View style={styles.contactOptions}>
              {contactOptions.map(option => (
                <TouchableOpacity 
                  key={option.id}
                  style={styles.contactOption}
                  onPress={() => handleContactOption(option.id)}
                >
                  <View style={[styles.contactIcon, { backgroundColor: option.color }]}>
                    <Ionicons name={option.icon} size={24} color="white" />
                  </View>
                  <Text style={styles.contactTitle}>{option.title}</Text>
                  <Text style={styles.contactDesc}>{option.description}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* FAQ Categories */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>FAQs</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {faqCategories.map(category => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryButton,
                    activeCategory === category.id && styles.categoryButtonActive
                  ]}
                  onPress={() => setActiveCategory(category.id)}
                >
                  <Ionicons 
                    name={category.icon} 
                    size={20} 
                    color={activeCategory === category.id ? '#6a51ae' : '#666'} 
                  />
                  <Text style={[
                    styles.categoryText,
                    activeCategory === category.id && styles.categoryTextActive
                  ]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <FlatList
              data={faqItems[activeCategory]}
              renderItem={renderFaqItem}
              keyExtractor={(item, index) => index.toString()}
              scrollEnabled={false}
            />
          </View>

          {/* Additional Help Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Still Need Help?</Text>
            <View style={styles.helpCard}>
              <Ionicons name="help-buoy" size={40} color="#6a51ae" />
              <Text style={styles.helpTitle}>We're Here for You</Text>
              <Text style={styles.helpText}>
                Our customer support team is available 24/7 to assist you with any questions or concerns.
              </Text>
              <TouchableOpacity style={styles.helpButton}>
                <Text style={styles.helpButtonText}>Request a Callback</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};
const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  backButton: {
    padding: 4,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  emptyView: {
    width: 30,
  },
  scrollContainer: {
    flex: 1,
    padding: 16,
  },
  
  // Referral Screen Styles
  heroSection: {
    marginBottom: 24,
  },
  referralCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  referralIllustration: {
    position: 'relative',
    marginBottom: 16,
  },
  iconOverlay: {
    position: 'absolute',
    bottom: -10,
    right: -10,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
  section: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  codeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
  },
  referralCode: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6a51ae',
    letterSpacing: 2,
  },
  copyButton: {
    padding: 8,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6a51ae',
    borderRadius: 8,
    padding: 16,
  },
  shareButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6a51ae',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  stepsContainer: {
    marginTop: 8,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#6a51ae',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 4,
  },
  stepNumberText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  stepDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  seeAllText: {
    color: '#6a51ae',
    fontWeight: '500',
  },
  referralItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  referralAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6a51ae',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  referralDetails: {
    flex: 1,
  },
  referralName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  referralDate: {
    fontSize: 12,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 12,
  },
  successBadge: {
    backgroundColor: '#e8f5e9',
  },
  pendingBadge: {
    backgroundColor: '#fff3e0',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  creditText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  termsSection: {
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  termsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  termsText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  
  // Support Screen Styles
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  contactOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  contactOption: {
    alignItems: 'center',
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  contactIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  contactTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
    textAlign: 'center',
  },
  contactDesc: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  categoryScroll: {
    marginBottom: 16,
  },
  categoryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
  },
  categoryButtonActive: {
    backgroundColor: '#e8eaf6',
  },
  categoryText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  categoryTextActive: {
    color: '#6a51ae',
    fontWeight: '500',
  },
  faqItem: {
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  faqQuestion: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 8,
  },
  faqAnswer: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  helpCard: {
    backgroundColor: '#e8eaf6',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
  },
  helpTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginVertical: 12,
  },
  helpText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  helpButton: {
    backgroundColor: '#6a51ae',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 24,
  },
  helpButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  
  // Addresses Screen Styles
  addAddressButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#6a51ae',
    borderStyle: 'dashed',
  },
  addAddressText: {
    color: '#6a51ae',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 8,
  },
  addressCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  addressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  addressName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 8,
  },
  defaultBadge: {
    backgroundColor: '#e8f5e9',
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  defaultText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#4caf50',
  },
  addressText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  addressActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  actionText: {
    fontSize: 14,
    marginLeft: 4,
  },
  noteSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff8e1',
    borderRadius: 8,
    padding: 12,
    marginTop: 16,
  },
  noteText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    lineHeight: 16,
  },
});

export default SupportScreen;