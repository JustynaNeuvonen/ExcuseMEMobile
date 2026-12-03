import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { AbsurdityLevelDto } from '../api/excusesApi';
import { COLORS, FONTS } from '../theme/theme';

export const DEFAULT_LEVELS: AbsurdityLevelDto[] = [
  { id: 1, name: 'Possible', sortOrder: 1 },
  { id: 2, name: 'Wild', sortOrder: 2 },
  { id: 3, name: 'Crazy', sortOrder: 3 },
];

interface AbsurditySelectorProps {
  levels?: AbsurdityLevelDto[];
  selectedLevelId: number;
  onSelectLevelId?: (id: number) => void;
}

export function AbsurditySelector({
  levels = DEFAULT_LEVELS,
  selectedLevelId,
  onSelectLevelId,
}: AbsurditySelectorProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>ABSURDITY LEVEL</Text>

      <View style={styles.horizontalTrack}>
        {levels.map((item, index) => {
          const effectiveId = Number(item.id) || index + 1;
          const isSelected = Number(selectedLevelId) === effectiveId;
          const hasNextArrow = index < levels.length - 1;

          return (
            <React.Fragment key={`${effectiveId}-${item.name}`}>
              <TouchableOpacity
                onPress={() => onSelectLevelId?.(effectiveId)}
                activeOpacity={0.85}
                style={styles.stepColumn}>
                <View
                  style={[
                    styles.circle,
                    isSelected && styles.circleActive,
                  ]}>
                  <Text style={styles.circleNumber}>
                    {item.sortOrder ?? index + 1}
                  </Text>
                </View>
                <Text style={styles.stepLabel}>{item.name}</Text>
              </TouchableOpacity>

              {hasNextArrow && <Text style={styles.arrow}>→</Text>}
            </React.Fragment>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 10,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  horizontalTrack: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 8,
  },
  stepColumn: {
    alignItems: 'center',
    gap: 4,
    minWidth: 68,
  },
  circle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleActive: {
    backgroundColor: '#BEDFF6',
  },
  circleNumber: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text ?? '#1E1E1E',
  },
  stepLabel: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  arrow: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: '#1E1E1E',
    marginTop: 8,
  },
});