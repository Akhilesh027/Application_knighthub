import React, { useRef, useEffect } from 'react';
import { View, Image, FlatList, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const { width } = Dimensions.get('window');
import banner from "../images/banner.jpg";

const BannerSlider = () => {
  const flatListRef = useRef(null);
  const navigation = useNavigation();

  const banners = [banner, banner, banner, banner]; // same image 4 times

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      index = (index + 1) % banners.length;
      flatListRef.current.scrollToOffset({
        offset: index * width,
        animated: true,
      });
    }, 3000); // scroll every 3 seconds

    return () => clearInterval(timer);
  }, []);

  const handleBannerPress = () => {
    navigation.navigate('RoomList'); // Navigate to your RoomList screen
  };

  return (
    <View style={styles.heroContainer}>
      <FlatList
        ref={flatListRef}
        data={banners}
        keyExtractor={(_, index) => index.toString()}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <TouchableOpacity onPress={handleBannerPress} activeOpacity={0.8}>
            <Image source={item} style={styles.heroImage} resizeMode="cover" />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  heroContainer: {
    height: 200,
  },
  heroImage: {
    width: width,
    height: '100%',
  },
});

export default BannerSlider;
