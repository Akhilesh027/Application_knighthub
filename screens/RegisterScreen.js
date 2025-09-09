import { MaterialIcons } from "@expo/vector-icons";
import { useState } from "react";
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE = "http://192.168.0.100:5000";

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const isFormValid = () =>
    name && email && phone && password && confirmPassword && agreeTerms;

  // 🔹 Step 1: Send OTP
  const sendOtp = async () => {
    if (!isFormValid()) {
      Alert.alert("Error", "Fill all required fields and accept terms");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }
    if (phone.length !== 10) {
      Alert.alert("Error", "Enter valid 10-digit mobile number");
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phone}` }),
      });

      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        Alert.alert("Success", "OTP sent successfully");
      } else {
        Alert.alert("Error", data.message || "Failed to send OTP");
      }
    } catch (err) {
      Alert.alert("Error", "Server error while sending OTP");
    }
  };

  // 🔹 Step 2: Verify OTP & Register
  const verifyOtpAndRegister = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert("Error", "Enter valid 6-digit OTP");
      return;
    }

    try {
      // Verify OTP
      const verifyRes = await fetch(`${API_BASE}/api/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: `+91${phone}`, otp }),
      });
      const verifyData = await verifyRes.json();

      if (!verifyRes.ok || !verifyData.success) {
        Alert.alert("Verification Failed", verifyData.message || "Incorrect OTP");
        return;
      }

      // Register user
      const regRes = await fetch(`${API_BASE}/api/user/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone: `+91${phone}`,
          password,
          confirmPassword,
          referralCode,
        }),
      });

      const regData = await regRes.json();

      if (regRes.ok) {
        // ✅ Save token (backend should return token after register)
        if (regData.token) {
          await AsyncStorage.setItem("authToken", regData.token);
        }

        Alert.alert(
          "Success",
          `Account created! ${regData.referralCredits ? `You earned ${regData.referralCredits} credits.` : ""}`
        );

        // 🚀 Redirect to CompleteProfile
        navigation.replace("CompleteProfile");
      } else {
        Alert.alert("Registration Failed", regData.message || "Something went wrong");
      }
    } catch (err) {
      Alert.alert("Error", "Server error during registration");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.logoContainer}>
            <Image
              source={{ uri: "https://via.placeholder.com/150/14213d/FFFFFF?text=Logo" }}
              style={styles.logo}
            />
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Get started with our app</Text>
          </View>

          {/* Form Inputs */}
          <View style={styles.formContainer}>
            {/* Name */}
            <InputField
              icon="person"
              placeholder="Full Name"
              value={name}
              setValue={setName}
            />
            {/* Email */}
            <InputField
              icon="email"
              placeholder="Email Address"
              value={email}
              setValue={setEmail}
              keyboardType="email-address"
            />
            {/* Phone */}
            <InputField
              icon="phone"
              placeholder="Mobile Number"
              value={phone}
              setValue={setPhone}
              keyboardType="phone-pad"
            />
            {/* Password */}
            <PasswordField
              placeholder="Password"
              value={password}
              setValue={setPassword}
              show={showPassword}
              toggleShow={() => setShowPassword(!showPassword)}
            />
            {/* Confirm Password */}
            <PasswordField
              placeholder="Confirm Password"
              value={confirmPassword}
              setValue={setConfirmPassword}
              show={showConfirmPassword}
              toggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
            />
            {/* Referral Code */}
            <InputField
              icon="card-giftcard"
              placeholder="Referral Code (Optional)"
              value={referralCode}
              setValue={setReferralCode}
            />

            {/* Terms */}
            <TouchableOpacity
              style={styles.checkboxContainer}
              onPress={() => setAgreeTerms(!agreeTerms)}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkedBox]}>
                {agreeTerms && <MaterialIcons name="check" size={16} color="#fff" />}
              </View>
              <Text style={styles.termsText}>
                I agree to the <Text style={styles.termsLink}>Terms</Text> and{" "}
                <Text style={styles.termsLink}>Privacy Policy</Text>
              </Text>
            </TouchableOpacity>

            {/* Button Area */}
            {!otpSent ? (
              <TouchableOpacity
                style={[styles.registerButton, !isFormValid() && styles.disabledButton]}
                onPress={sendOtp}
                disabled={!isFormValid()}
              >
                <Text style={styles.registerButtonText}>Send OTP</Text>
              </TouchableOpacity>
            ) : (
              <>
                <InputField
                  icon="sms"
                  placeholder="Enter OTP"
                  value={otp}
                  setValue={setOtp}
                  keyboardType="number-pad"
                />
                <TouchableOpacity
                  style={[styles.registerButton, (!otp || !agreeTerms) && styles.disabledButton]}
                  onPress={verifyOtpAndRegister}
                  disabled={!otp || !agreeTerms}
                >
                  <Text style={styles.registerButtonText}>Verify & Register</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

// 🔧 Small Reusable Input Components
const InputField = ({ icon, placeholder, value, setValue, keyboardType }) => (
  <View style={styles.inputContainer}>
    <MaterialIcons name={icon} size={20} color="#6c757d" style={styles.inputIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#6c757d"
      keyboardType={keyboardType || "default"}
      value={value}
      onChangeText={setValue}
    />
    {value.length > 0 && (
      <TouchableOpacity onPress={() => setValue("")}>
        <MaterialIcons name="cancel" size={20} color="#6c757d" />
      </TouchableOpacity>
    )}
  </View>
);

const PasswordField = ({ placeholder, value, setValue, show, toggleShow }) => (
  <View style={styles.inputContainer}>
    <MaterialIcons name="lock" size={20} color="#6c757d" style={styles.inputIcon} />
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      placeholderTextColor="#6c757d"
      secureTextEntry={!show}
      value={value}
      onChangeText={setValue}
    />
    <TouchableOpacity onPress={toggleShow}>
      <MaterialIcons name={show ? "visibility" : "visibility-off"} size={20} color="#6c757d" />
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#eafcff" },
  scrollContainer: { flexGrow: 1, justifyContent: "center", paddingBottom: 30 },
  container: { flex: 1, padding: 20 },
  logoContainer: { alignItems: "center", marginBottom: 30 },
  logo: { width: 100, height: 100, marginBottom: 15 },
  title: { fontSize: 28, fontWeight: "bold", color: "#222", marginBottom: 8 },
  subtitle: { fontSize: 16, color: "#6c757d" },
  formContainer: { width: "100%" },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#e9ecef",
  },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 16, color: "#222", paddingVertical: 0 },
  checkboxContainer: { flexDirection: "row", alignItems: "center", marginBottom: 20 },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#6c757d",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  checkedBox: { backgroundColor: "#14213d", borderColor: "#14213d" },
  termsText: { flex: 1, color: "#495057" },
  termsLink: { color: "#14213d", fontWeight: "500" },
  registerButton: {
    backgroundColor: "#14213d",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 25,
  },
  disabledButton: {
    backgroundColor: "#6c757d",
    opacity: 0.7,
  },
  registerButtonText: { color: "#fff", fontSize: 18, fontWeight: "600" },
});

export default RegisterScreen;
