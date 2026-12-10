import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme/tokens';

/** Figma "FoodRoulette / Logo lockup": wheel mark + wordmark ('Roulette' is always roulette/400). */
export function LogoLockup(): React.ReactElement {
  return (
    <View style={styles.lockup} accessible accessibilityRole="header" accessibilityLabel="FoodRoulette">
      <Image source={require('../../../assets/brand/mark.png')} style={styles.mark} />
      <Text style={styles.word}>
        Food<Text style={styles.accent}>Roulette</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  mark: {
    width: 36,
    height: 36,
  },
  word: {
    fontFamily: fonts.bodyMedium,
    fontSize: 24,
    letterSpacing: -0.48,
    color: colors.textPrimary,
  },
  accent: {
    color: colors.roulette400,
  },
});
