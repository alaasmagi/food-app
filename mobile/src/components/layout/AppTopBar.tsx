import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { LogoLockup } from '@/components/brand/LogoLockup';
import { colors, spacing } from '@/theme/tokens';

/** Figma v2 mobile "Top bar": brand lockup on the surface colour above every tab screen. */
export function AppTopBar(): React.ReactElement {
  return (
    <SafeAreaView edges={['top']} style={styles.bar}>
      <LogoLockup />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: spacing[4],
    paddingBottom: spacing[3],
    paddingTop: spacing[3],
    backgroundColor: colors.surfaceRaised,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderSubtle,
  },
});
