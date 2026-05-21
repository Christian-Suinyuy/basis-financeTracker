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
 * Email/password sign-in plus Google OAuth (in-app browser after confirmation modal).
 */
export default function LoginScreen() {
  const router = useRouter();
  const isOnline = useNetworkOnline();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [googleModalVisible, setGoogleModalVisible] = useState(false);

  const handleLogin = async () => {
    if (!isOnline) {
      Toast.show({
        type: 'error',
        text1: 'You are offline',
        text2: 'Connect to the internet to sign in.',
      });
      return;
    }
    if (!email || !password) {
      Toast.show({ type: 'error', text1: 'Please fill in all fields' });
      return;
    }
    try {
      setIsLoading(true);
      logAuth('LoginScreen', 'Submitting email sign-in');
      await authService.signInWithEmail(email.trim().toLowerCase(), password);
      logAuth('LoginScreen', 'Email sign-in finished without throw');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logAuth('LoginScreen', 'Email sign-in failed', error);
      Toast.show({ type: 'error', text1: 'Login failed', text2: message });
    } finally {
      setIsLoading(false);
    }
  };

  /** First step: user confirms in a modal; second step: OAuth in an in-app browser. */
  const openGoogleModal = () => {
    if (!isOnline) {
      Toast.show({
        type: 'error',
        text1: 'You are offline',
        text2: 'Connect to the internet to use Google.',
      });
      return;
    }
    logAuth('LoginScreen', 'Google modal opened');
    setGoogleModalVisible(true);
  };

  const runGoogleSignIn = async () => {
    setGoogleModalVisible(false);
    try {
      setIsGoogleLoading(true);
      logAuth('LoginScreen', 'Google OAuth flow starting');
      const { cancelled } = await authService.signInWithGoogleInApp();
      if (cancelled) {
        logAuth('LoginScreen', 'Google OAuth cancelled by user');
        Toast.show({ type: 'info', text1: 'Google sign-in cancelled' });
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      logAuth('LoginScreen', 'Google sign-in failed', error);
      Toast.show({
        type: 'error',
        text1: 'Google login failed',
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
        variant="login"
        onClose={() => {
          logAuth('LoginScreen', 'Google modal closed (cancel)');
          setGoogleModalVisible(false);
        }}
        onContinue={runGoogleSignIn}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <Text style={styles.logo}>Basis</Text>
          <Text style={styles.tagline}>Your finances, simplified</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.title}>Welcome back</Text>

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
            placeholder="Password"
            placeholderTextColor={colors.text.secondary.light}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <TouchableOpacity
            onPress={() => router.push('/(auth)/forgot-password')}
            style={styles.forgotBtn}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.btn,
              styles.primaryBtn,
              (isLoading || !isOnline) && styles.btnDisabled,
            ]}
            onPress={handleLogin}
            disabled={isLoading || !isOnline}
          >
            {isLoading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryBtnText}>Sign In</Text>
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
            style={styles.registerLink}
            onPress={() => router.push('/(auth)/register')}
          >
            <Text style={styles.registerText}>
              {"Don't have an account? "}
              <Text style={styles.registerTextBold}>Sign up</Text>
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
  forgotBtn: { alignSelf: 'flex-end', marginBottom: spacing.md },
  forgotText: { color: colors.primary, fontSize: typography.sizes.sm },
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
  registerLink: { alignItems: 'center', marginTop: spacing.sm },
  registerText: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary.light,
  },
  registerTextBold: {
    color: colors.primary,
    fontWeight: typography.weights.semibold,
  },
});
