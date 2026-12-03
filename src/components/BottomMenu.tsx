import React, { useState } from 'react';
import {
  Image,
  ImageSourcePropType,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

export type TabKey = 'generate' | 'saved' | 'submit' | 'stats';

interface TabItem {
  key: TabKey;
  label: string;
  icon: ImageSourcePropType;
}

const TABS: TabItem[] = [
  {
    key: 'generate',
    label: 'Generate',
    icon: require('../../assets/generate.png'),
  },
  {
    key: 'saved',
    label: 'Saved',
    icon: require('../../assets/save.png'),
  },
  {
    key: 'submit',
    label: 'Submit',
    icon: require('../../assets/edit.png'),
  },
  {
    key: 'stats',
    label: 'Stats',
    icon: require('../../assets/stats.png'),
  },
];

interface BottomMenuProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  bottomInset?: number;
}

export function BottomMenu({
  activeTab,
  onSelectTab,
  bottomInset = 0,
}: BottomMenuProps) {
  const [pressedTab, setPressedTab] = useState<TabKey | null>(null);
  const safeBottom = Math.max(bottomInset, 12);

  return (
    <View style={[styles.bottomBar, { paddingBottom: safeBottom }]}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        const isPressed = pressedTab === tab.key;

        return (
          <TouchableOpacity
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            onPressIn={() => setPressedTab(tab.key)}
            onPressOut={() => setPressedTab(null)}
            activeOpacity={0.9}
            style={[
              styles.tabButton,
              (isActive || isPressed) && styles.tabButtonHighlighted,
            ]}>
            <Image
              source={tab.icon}
              style={styles.icon}
              resizeMode="contain"
            />
            <Text style={styles.label}>{tab.label}</Text>
            {isActive && <View style={styles.activeUnderline} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    paddingTop: 10,
    paddingHorizontal: 12,
    backgroundColor: COLORS.surface,
    borderTopWidth: 3,
    borderTopColor: '#1E1E1E',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    gap: 8,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    borderRadius: 12,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonHighlighted: {
    backgroundColor: COLORS.accent,
  },
  icon: {
    width: 24,
    height: 24,
    marginBottom: 2,
  },
  label: {
    fontFamily: FONTS.regular,
    fontSize: FONTS.sizeSmall,
    color: COLORS.text,
  },
  activeUnderline: {
    marginTop: 4,
    width: '65%',
    height: 3,
    backgroundColor: '#1E1E1E',
    borderRadius: 2,
  },
});