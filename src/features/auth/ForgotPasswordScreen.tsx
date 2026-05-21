import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { authService } from '@/services/authService';
import { colors, spacing, typography } from '@/config/theme';
import { logAuth } from '@/utils/logger';
import { useNetworkOnline } from '@/hooks/useNetworkOnline';
import { OfflineBanner } from '@/features/auth/components/OfflineBanner';

/**
 * Sends a Supabase password reset email; requires network.
 */
export default function ForgotPasswordScreen() {
  const router = useRouter();
  const isOnline = useNetworkOnline();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);

  const handleReset = async () => {
    if (!isOnline) {
      Toast.show({
        type: 'error',
        text1: 'You are offline',
        text2: 'Connect to the internet to reset your password.',
      });
      return;
    }
    if (!email) {
      Toast.show({ type: 'error', text1: 'Please enter your email address' });
      return;
    }
    try {
      setIsLoading(true);
      logAuth('ForgotPasswordScreen', 'Requesting reset email', {
        email: email.trim().toLowerCase(),
      });
      await authService.resetPassword(email.trim().toLowerCase());
      setIsSent(true);
      logAuth('ForgotPasswordScreen', 'Reset email flow completed');
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Something went wrong';
      logAuth('ForgotPasswordScreen', 'Reset email failed', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to send reset email',
        text2: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <OfflineBanner visible={!isOnline} />

      <View style={styles.inner}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.content}>
          {isSent ? (
            <View style={styles.successBox}>
              <Text style={styles.successIcon}>✉️</Text>
              <Text style={styles.successTitle}>Check your email</Text>
              <Text style={styles.successBody}>
                We sent a password reset link to {email}. Check your inbox and
                follow the instructions.
              </Text>
              <TouchableOpacity
                style={styles.backToLoginBtn}
                onPress={() => router.replace('/(auth)/login')}
              >
                <Text style={styles.backToLoginText}>Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.title}>Reset password</Text>
              <Text style={styles.subtitle}>
                Enter your email and we'll send you a link to reset your
                password.
              </Text>

              <TextInput
                style={styles.input}
                placeholder="Email address"
                placeholderTextColor={colors.text.secondary.light}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                style={[
                  styles.btn,
                  (isLoading || !isOnline) && styles.btnDisabled,
                ]}
                onPress={handleReset}
                disabled={isLoading || !isOnline}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.btnText}>Send Reset Link</Text>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  inner: { flex: 1, padding: spacing.lg },
  backBtn: { marginTop: spacing.lg, marginBottom: spacing.xl },
  backText: { color: colors.primary, fontSize: typography.sizes.md },
  content: { flex: 1, justifyContent: 'center' },
  form: {
    backgroundColor: colors.surface.light,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  title: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary.light,
    marginBottom: spacing.sm,
  },
  subtitle: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary.light,
    marginBottom: spacing.lg,
    lineHeight: 20,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: colors.border.light,
    borderRadius: 10,
    paddingHorizontal: spacing.md,
    fontSize: typography.sizes.md,
    color: colors.text.primary.light,
    marginBottom: spacing.md,
    backgroundColor: colors.background.light,
  },
  btn: {
    height: 52,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  btnDisabled: { opacity: 0.6 },
  successBox: { alignItems: 'center', padding: spacing.lg },
  successIcon: { fontSize: 64, marginBottom: spacing.lg },
  successTitle: {
    fontSize: typography.sizes.xl,
    fontWeight: typography.weights.bold,
    color: colors.text.primary.light,
    marginBottom: spacing.md,
  },
  successBody: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary.light,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: spacing.xl,
  },
  backToLoginBtn: {
    height: 52,
    width: '100%',
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backToLoginText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
});
