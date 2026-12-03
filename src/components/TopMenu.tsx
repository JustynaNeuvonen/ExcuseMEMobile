import React, { useState } from 'react';
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../theme/theme';

interface TopMenuProps {
  onInfoPress: () => void;
  topInset?: number;
}

export function TopMenu({ onInfoPress, topInset = 0 }: TopMenuProps) {
  const [isPressed, setIsPressed] = useState(false);
  const safeTop = Math.max(topInset, 28);

  return (
    <View style={[styles.topBar, { paddingTop: safeTop }]}>
      <View style={styles.sideSpacer} />

      <View style={styles.centerLogo}>
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <TouchableOpacity
        onPress={onInfoPress}
        onPressIn={() => setIsPressed(true)}
        onPressOut={() => setIsPressed(false)}
        activeOpacity={0.85}
        style={[
          styles.rightButton,
          isPressed && styles.rightButtonPressed,
        ]}>
        <Image
          source={require('../../assets/info.png')}
          style={styles.infoIcon}
          resizeMode="contain"
        />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    minHeight: 100,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 2,
    borderBottomColor: '#1E1E1E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sideSpacer: {
    width: 40,
    height: 40,
  },
  centerLogo: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 126,
    height: 40,
  },
  rightButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightButtonPressed: {
    backgroundColor: COLORS.lightAccent,
  },
  infoIcon: {
    width: 22,
    height: 22,
  },
});