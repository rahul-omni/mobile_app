// src/screens/auth/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { AuthStackParamList } from '../../types/navigation';
import { theme } from '../../theme';
import { useAuth } from '../../context/AuthContext';

type LoginScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Login'>;

interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
}

const LoginScreen: React.FC<LoginScreenProps> = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { login, loginWithOtp, sendOtp, isLoading: authLoading } = useAuth();
  
  // Form states
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  
  // UI states
  const [activeTab, setActiveTab] = useState<'organization' | 'individual'>('individual');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState('');
  
  // OTP resend timer
  const [resendDisabled, setResendDisabled] = useState(false);
  const [resendTimer, setResendTimer] = useState(30);

  // Timer effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendDisabled && resendTimer > 0) {
      timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    } else if (resendTimer === 0) {
      setResendDisabled(false);
      setResendTimer(30);
    }
    return () => clearTimeout(timer);
  }, [resendDisabled, resendTimer]);


  const handleSubmit = async () => {
    setError('');
    
    try {
      if (activeTab === 'organization') {
        const result = await login(email, password);
        if (!result.success) {
          setError(result.message || 'Login failed');
          return;
        }
        
      } else {
        if (!otpSent) {
          const result = await sendOtp(mobileNumber);
          console.log('sendOtp result', result);
          if (!result.success) {
            setError('Your number is not registered. Please sign up first.');
            return;
          }
          
          setOtpSent(true);
          setResendDisabled(true);
          Alert.alert('Success', 'OTP sent successfully!');
          
        } else {
          const result = await loginWithOtp(mobileNumber, otp);
          if (!result.success) {
            setError(result.message || 'OTP verification failed');
            return;
          }
          
          Alert.alert('Success', 'Mobile number verified successfully!');
          // Navigation will be handled automatically by AuthContext
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  const handleResendOtp = async () => {
    try {
      const result = await sendOtp(mobileNumber);
      if (!result.success) {
        setError('Your number is not registered. Please sign up first.');
        return;
      }
      
      setResendDisabled(true);
      setResendTimer(30);
      Alert.alert('Success', 'New OTP sent to your mobile number');
      
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resend OTP');
    }
  };

  const handleTabChange = (tab: 'organization' | 'individual') => {
    setActiveTab(tab);
    setOtpSent(false);
    setError('');
    setOtp('');
    setPassword('');
    setMobileNumber('');
  };

  const isSubmitDisabled = () => {
    if (activeTab === 'organization') {
      return authLoading || !email || !password;
    } else {
      if (otpSent) {
        return authLoading || !otp || otp.length !== 6;
      }
      return authLoading || !mobileNumber;
    }
  };

  const getButtonText = () => {
    if (authLoading) {
      if (activeTab === 'organization') {
        return 'Signing in...';
      } else {
        return otpSent ? 'Verifying...' : 'Sending OTP...';
      }
    }
    
    if (activeTab === 'organization') {
      return 'Sign in';
    } else {
      return otpSent ? 'Verify OTP' : 'Send OTP';
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContainer}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.title}>Sign in</Text>
          <Text style={styles.subtitle}>Access your legal workspace</Text>
        </View>

        {/* Tabs */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'individual' && styles.activeTab
            ]}
            onPress={() => handleTabChange('individual')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'individual' && styles.activeTabText
            ]}>
              Individual
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.tab,
              activeTab === 'organization' && styles.activeTab
            ]}
            onPress={() => handleTabChange('organization')}
          >
            <Text style={[
              styles.tabText,
              activeTab === 'organization' && styles.activeTabText
            ]}>
              Organization
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {activeTab === 'organization' && (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Email Address</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter your email"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!authLoading}
                />
              </View>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Password</Text>
                <TextInput
                  style={styles.input}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter your password"
                  secureTextEntry
                  editable={!authLoading}
                />
              </View>
            </>
          )}

          {activeTab === 'individual' && (
            <>
              <View style={styles.inputContainer}>
                <Text style={styles.label}>Mobile Number</Text>
                <TextInput
                  style={styles.input}
                  value={mobileNumber}
                  onChangeText={setMobileNumber}
                  placeholder="Enter your mobile number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  editable={!authLoading}
                />
              </View>

              {otpSent && (
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>OTP (Sent to your mobile)</Text>
                  <TextInput
                    style={styles.input}
                    value={otp}
                    onChangeText={setOtp}
                    placeholder="Enter 6-digit OTP"
                    keyboardType="number-pad"
                    maxLength={6}
                    editable={!authLoading}
                  />
                  <View style={styles.otpFooter}>
                    <TouchableOpacity
                      onPress={handleResendOtp}
                      disabled={resendDisabled || authLoading}
                      style={styles.resendButton}
                    >
                      <Text style={[
                        styles.resendText,
                        (resendDisabled || authLoading) && styles.disabledText
                      ]}>
                        {resendDisabled
                          ? `Resend OTP in ${resendTimer}s`
                          : authLoading
                          ? 'Sending...'
                          : 'Resend OTP'}
                      </Text>
                    </TouchableOpacity>
                    {otp.length > 0 && (
                      <Text style={styles.otpCounter}>
                        {otp.length}/6 digits
                      </Text>
                    )}
                  </View>
                </View>
              )}
            </>
          )}

          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          <TouchableOpacity
            style={[
              styles.submitButton,
              isSubmitDisabled() && styles.disabledButton
            ]}
            onPress={handleSubmit}
            disabled={isSubmitDisabled()}
          >
            {authLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="white" />
                <Text style={styles.buttonText}>{getButtonText()}</Text>
              </View>
            ) : (
              <Text style={styles.buttonText}>{getButtonText()}</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Links */}
        <View style={styles.footer}>
          {activeTab === 'organization' && (
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>Forgot your password?</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={styles.linkButton}
            onPress={() => navigation.navigate('Register')}
          >
            <Text style={styles.linkText}>
              Don't have an account? Sign up
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background.default,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: theme.typography.fontSize['3xl'],
    fontWeight: 'bold',
    color: theme.colors.text.default,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: theme.typography.fontSize.base,
    color: theme.colors.text.light,
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.background.light,
    borderRadius: 12,
    padding: 4,
    marginBottom: 30,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: theme.colors.primary.default,
  },
  tabText: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: '500',
    color: theme.colors.text.light,
  },
  activeTabText: {
    color: 'white',
  },
  form: {
    marginBottom: 30,
  },
  inputContainer: {
    marginBottom: 20,
  },
  label: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: '500',
    color: theme.colors.text.light,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border.default,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: theme.typography.fontSize.base,
    backgroundColor: theme.colors.background.light,
    color: theme.colors.text.default,
  },
  otpFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  resendButton: {
    paddingVertical: 4,
  },
  resendText: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.primary.default,
    fontWeight: '500',
  },
  disabledText: {
    color: theme.colors.muted.default,
  },
  otpCounter: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.muted.default,
  },
  errorContainer: {
    backgroundColor: theme.colors.error.light,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  errorText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.error.dark,
  },
  submitButton: {
    backgroundColor: theme.colors.primary.default,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: theme.colors.muted.default,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: theme.typography.fontSize.base,
    fontWeight: '600',
    marginLeft: 8,
  },
  footer: {
    alignItems: 'center',
    gap: 16,
  },
  linkButton: {
    paddingVertical: 8,
  },
  linkText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.primary.default,
    fontWeight: '500',
  },
});

export default LoginScreen;
