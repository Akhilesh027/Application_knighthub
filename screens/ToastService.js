// ToastService.js
import Toast from 'react-native-toast-message';

export const showToast = (message, type = 'default') => {
  Toast.show({
    type: type,
    text1: message,
    position: 'top',
    visibilityTime: 3000,
  });
};