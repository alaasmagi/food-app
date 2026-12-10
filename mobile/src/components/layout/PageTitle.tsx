import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts, spacing } from '@/theme/tokens';

/** Figma v2 page "Title block": mono eyebrow above the 40px mobile display title. */
export function PageTitle({ eyebrow, title }: { eyebrow: string; title: string }): React.ReactElement {
  return (
    <View style={styles.block}>
      <Text style={styles.eyebrow}>{eyebrow.toUpperCase()}</Text>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: spacing[2],
  },
  eyebrow: {
    fontFamily: fonts.monoMedium,
    fontSize: 13,
    letterSpacing: 1.04,
    color: colors.accent9,
  },
  title: {
    fontFamily: fonts.bodyBold,
    fontSize: 40,
    lineHeight: 42,
    letterSpacing: -1.2,
    color: colors.textPrimary,
  },
});
