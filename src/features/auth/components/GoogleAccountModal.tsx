import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, typography } from '@/config/theme';

type Props = {
  visible: boolean;
  /** Login vs register only changes copy; the OAuth flow is the same. */
  variant: 'login' | 'register';
  onClose: () => void;
  /** Opens the in-app Google window (account picker when multiple accounts exist). */
  onContinue: () => void;
};

/**
 * In-app sheet so Google is not launched on the first tap.
 * Google still hosts account choice inside the secure browser session; we pass
 * `prompt=select_account` so multi-account users see their emails to pick from.
 */
export function GoogleAccountModal({
  visible,
  variant,
  onClose,
  onContinue,
}: Props) {
  const title =
    variant === 'register' ? 'Sign up with Google' : 'Sign in with Google';

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.body}>
            A secure Google window will open on top of this screen. If you use
            more than one Google account, Google will list them so you can
            choose which one to use.
          </Text>
          <TouchableOpacity
            style={styles.primary}
            onPress={onContinue}
            activeOpacity={0.85}
          >
            <Text style={styles.primaryLabel}>Continue</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondary}
            onPress={onClose}
            activeOpacity={0.85}
          >
            <Text style={styles.secondaryLabel}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  card: {
    backgroundColor: colors.surface.light,
    borderRadius: 16,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.text.primary.light,
    marginBottom: spacing.md,
  },
  body: {
    fontSize: typography.sizes.sm,
    color: colors.text.secondary.light,
    lineHeight: 20,
    marginBottom: spacing.lg,
  },
  primary: {
    height: 48,
    borderRadius: 10,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  primaryLabel: {
    color: '#fff',
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.semibold,
  },
  secondary: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryLabel: {
    color: colors.text.secondary.light,
    fontSize: typography.sizes.md,
    fontWeight: typography.weights.medium,
  },
});
