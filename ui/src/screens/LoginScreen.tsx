import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PrimaryButton from '../components/PrimaryButton';
import { getApiErrorMessage, sendOtp, verifyOtp } from '../services/api';
import { useAuth } from '../services/auth';

function LoginScreen() {
  const { signIn } = useAuth();

  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const normalizedPhone = useMemo(() => phoneNumber.trim(), [phoneNumber]);

  const handleSendOtp = async () => {
    if (!normalizedPhone) {
      setError('Please enter a phone number');
      return;
    }

    setIsLoading(true);
    setError('');
    setInfo('');

    try {
      await sendOtp(normalizedPhone);
      setOtpSent(true);
      setInfo('OTP sent successfully');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp.trim()) {
      setError('Please enter OTP');
      return;
    }

    setIsLoading(true);
    setError('');
    setInfo('');

    try {
      const data = await verifyOtp(normalizedPhone, otp.trim());
      const token = data.token || data.access;

      if (!token) {
        throw new Error('Invalid OTP response: token missing');
      }

      await signIn(token, normalizedPhone);
    } catch (err) {
      setError(getApiErrorMessage(err) || 'Invalid OTP');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.card}>
        <Text style={styles.heading}>Welcome Back</Text>
        <Text style={styles.subHeading}>Sign in with your phone number</Text>

        <Text style={styles.label}>Phone Number</Text>
        <TextInput
          value={phoneNumber}
          onChangeText={setPhoneNumber}
          style={styles.input}
          keyboardType="phone-pad"
          autoCapitalize="none"
          placeholder="e.g. +91 9876543210"
          placeholderTextColor="#94a3b8"
        />

        {!otpSent ? (
          <PrimaryButton
            label="Send OTP"
            onPress={handleSendOtp}
            loading={isLoading}
            disabled={!normalizedPhone}
            style={styles.button}
          />
        ) : (
          <>
            <Text style={styles.label}>Enter OTP</Text>
            <TextInput
              value={otp}
              onChangeText={setOtp}
              style={styles.input}
              keyboardType="number-pad"
              placeholder="6-digit OTP"
              placeholderTextColor="#94a3b8"
              maxLength={6}
            />
            <PrimaryButton
              label="Verify OTP"
              onPress={handleVerifyOtp}
              loading={isLoading}
              disabled={!otp.trim()}
              style={styles.button}
            />
          </>
        )}

        {info ? <Text style={styles.infoText}>{info}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}
        <Text style={styles.helperText}>
          Backend URL: Android emulator uses http://10.0.2.2:8000 by default.
        </Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: '#f8fafc',
    paddingHorizontal: 20,
  },
  card: {
    borderRadius: 20,
    padding: 20,
    backgroundColor: '#ffffff',
    shadowColor: '#0f172a',
    shadowOpacity: 0.1,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  heading: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0f172a',
  },
  subHeading: {
    marginTop: 6,
    marginBottom: 20,
    fontSize: 15,
    color: '#64748b',
  },
  label: {
    marginBottom: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    color: '#0f172a',
    fontSize: 15,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  button: {
    marginTop: 4,
  },
  infoText: {
    marginTop: 12,
    color: '#16a34a',
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    marginTop: 12,
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '600',
  },
  helperText: {
    marginTop: 14,
    color: '#64748b',
    fontSize: 12,
    lineHeight: 18,
  },
});

export default LoginScreen;
