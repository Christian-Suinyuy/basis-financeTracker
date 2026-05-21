import { View, Text, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, spacing, typography } from '@/config/theme';

type Props = {
  visible: boolean;
};

/**
 * Thin banner when there is no usable network (email/password and Google need online).
 */
export function OfflineBanner({ visible }: Props) {
  const insets = useSafeAreaInsets();
  if (!visible) return null;

  return (
    <View
      style={[styles.wrap, { paddingTop: Math.max(insets.top, spacing.sm) }]}
    >
      <Text style={styles.text}>
        Offline — connect to the internet to sign in or create an account.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: colors.text.primary.light,
    paddingBottom: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  text: {
    color: '#fff',
    fontSize: typography.sizes.sm,
    textAlign: 'center',
    lineHeight: 18,
  },
});
