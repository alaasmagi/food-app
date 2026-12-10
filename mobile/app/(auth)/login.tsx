import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoLockup } from '@/components/brand/LogoLockup';
import { Button } from '@/components/design-system/forms/Button';
import { useAuth } from '@/auth/AuthContext';
import { colors, fonts, radius, spacing, typography } from '@/theme/tokens';

/** Login screen (Figma v2 "Mobile / 01 Sign in"): a single button that starts the OAuth PKCE flow. */
export default function LoginScreen() {
  const { login } = useAuth();
  const [busy, setBusy] = useState(false);

  const onLogin = async () => {
    setBusy(true);
    try {
      await login();
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <Image
        source={require('../../assets/brand/hero-mark.png')}
        style={styles.hero}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
      <View style={styles.content}>
        <View style={styles.card}>
          <LogoLockup />
          <View style={styles.copy}>
            <Text style={styles.title}>Sign in</Text>
            <Text style={styles.subtitle}>Sign in with your account to continue.</Text>
          </View>
          <Button
            variant="primary"
            icon="arrow-right"
            fullWidth
            loading={busy}
            onPress={onLogin}
            accessibilityLabel="Log in"
          >
            Log in
          </Button>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.surfaceApp,
    overflow: 'hidden',
  },
  // Figma: 620pt hero mark anchored at 4.4% / 56% of the frame.
  hero: {
    position: 'absolute',
    left: '4.4%',
    top: '56%',
    width: 620,
    height: 620,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing[4],
  },
  card: {
    gap: spacing[6],
    padding: spacing[6],
    borderWidth: 1,
    borderColor: colors.borderSubtle,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceCard,
  },
  copy: {
    gap: spacing[2],
  },
  title: {
    fontFamily: fonts.bodySemibold,
    fontSize: 28,
    lineHeight: 34,
    color: colors.textPrimary,
  },
  subtitle: {
    fontFamily: fonts.body,
    fontSize: typography.size.base,
    lineHeight: 24,
    color: colors.textSecondary,
  },
});
