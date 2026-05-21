import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Toast from 'react-native-toast-message';
import { authService } from '@/services/authService';
import { colors, spacing, typography } from '@/config/theme';
import { logAuth } from '@/utils/logger';
import { useNetworkOnline } from '@/hooks/useNetworkOnline';
import { OfflineBanner } from '@/features/auth/components/OfflineBanner';
import { GoogleAccountModal } from '@/features/auth/components/GoogleAccountModal';

/**
 * Email registration plus optional Google sign-up (same Supabase Google provider as login).
 */
export default function RegisterScreen() {
  const router = useRouter();
  const isOnline = useNetworkOnline();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleModalVisible, setGoogleModalVisible] = useState(false);

  const handleRegister = async () => {
    if (!isOnline) {
      Toast.show({
        type: 'error',
        text1: 'You are offline',
        text2: 'Connect to the internet to register.',
      });
      return;
    }
    if (!displayName || !email || !password || !confirmPassword) {
      Toast.show({ type: 'error', text1: 'Please fill in all fields' });
      return;
    }
    if (password !== confirmPassword) {
      Toast.show({ type: 'error', text1: 'Passwords do not match' });
      return;
    }
    if (password.length < 8) {
      Toast.show({
        type: 'error',
        text1: 'Password must be at least 8 characters',
      });
      return;
    }
    try {
      setIsLoading(true);
      logAuth('RegisterScreen', 'Submitting email sign-up');
      await authService.signUpWithEmail(
        email.trim().toLowerCase(),
        password,
        displayName.trim()
      );
      Toast.show({
        type: 'success',
        text1: 'Account created!',
        text2: 'Please check your email to verify your account.',
      });
      router.replace('/(auth)/login');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logAuth('RegisterScreen', 'Registration failed', error);
      Toast.show({
        type: 'error',
        text1: 'Registration failed',
        text2: message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openGoogleModal = () => {
    if (!isOnline) {
      Toast.show({
        type: 'error',
        text1: 'You are offline',
        text2: 'Connect to the internet to use Google.',
      });
      return;
    }
    logAuth('RegisterScreen', 'Google modal opened (sign-up)');
    setGoogleModalVisible(true);
  };

  const runGoogleSignUp = async () => {
    setGoogleModalVisible(false);
    try {
      setIsGoogleLoading(true);
      logAuth('RegisterScreen', 'Google OAuth flow starting');
      const { cancelled } = await authService.signInWithGoogleInApp();
      if (cancelled) {
        logAuth('RegisterScreen', 'Google OAuth cancelled');
        Toast.show({ type: 'info', text1: 'Google sign-up cancelled' });
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logAuth('RegisterScreen', 'Google sign-up failed', error);
      Toast.show({
        type: 'error',
        text1: 'Google sign-up failed',
        text2: message,
      });
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <OfflineBanner visible={!isOnline} />
      <GoogleAccountModal
        visible={googleModalVisible}
        variant="register"
        onClose={() => {
          logAuth('RegisterScreen', 'Google modal closed (cancel)');
          setGoogleModalVisible(false);
        }}
        onContinue={runGoogleSignUp}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>Basis</Text>
          <Text style={styles.tagline}>Start your financial journey</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Create account</Text>

          <TextInput
            style={styles.input}
            placeholder="Full name"
            placeholderTextColor={colors.text.secondary.light}
            value={displayName}
            onChangeText={setDisplayName}
            autoCapitalize="words"
          />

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

          <TextInput
            style={styles.input}
            placeholder="Password (min. 8 characters)"
            placeholderTextColor={colors.text.secondary.light}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TextInput
            style={styles.input}
            placeholder="Confirm password"
            placeholderTextColor={colors.text.secondary.light}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />

          <TouchableOpacity
            style={[
              styles.btn,
              styles.primaryBtn,
              (isLoading || !isOnline) && styles.btnDisabled,
            ]}
            onPress={handleRegister}
            disabled={isLoading || !isOnline}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={[
              styles.btn,
              styles.googleBtn,
              (isGoogleLoading || !isOnline) && styles.btnDisabled,
            ]}
            onPress={openGoogleModal}
            disabled={isGoogleLoading || !isOnline}
          >
            {isGoogleLoading ? (
              <ActivityIndicator color={colors.text.primary.light} />
            ) : (
              <View style={styles.googleRow}>
                <FontAwesome name="google" size={20} color="#4285F4" />
                <Text style={styles.googleBtnText}>Continue with Google</Text>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.loginLink}
            onPress={() => router.back()}
          >
            <Text style={styles.loginText}>
              Already have an account?{' '}
              <Text style={styles.loginTextBold}>Sign in</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background.light },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  header: { alignItems: 'center', marginBottom: spacing.xl },
  logo: {
    fontSize: 48,
    fontWeight: typography.weights.bold,
    color: colors.primary,
  },
  tagline: {
    fontSize: typography.sizes.md,
    color: colors.text.secondary.light,
    marginTop: spacing.xs,
  },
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
    marginBottom: spacing.lg,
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: { backgroundColor: colors.primary, marginBottom: spacing.md },
  primaryBtnText: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  btnDisabled: { opacity: 0.6 },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border.light },
  dividerText: {
    marginHorizontal: spacing.sm,
    color: colors.text.secondary.light,
    fontSize: typography.sizes.sm,
  },
  googleBtn: {
    borderWidth: 1,
    borderColor: colors.border.light,
    backgroundColor: colors.surface.light,
    marginBottom: spacing.md,
  },
  googleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  googleBtnText: {
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
    color: colors.text.primary.light,
  },
  loginLink: { alignItems: 'center', marginTop: spacing.sm },
  loginText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary.light,
  },
  loginTextBold: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
});
