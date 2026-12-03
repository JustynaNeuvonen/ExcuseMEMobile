import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { RecipientDto } from '../api/excusesApi';
import { COLORS, FONTS } from '../theme/theme';

export const DEFAULT_RECIPIENTS: RecipientDto[] = [
  { id: 1, name: 'Teacher' },
  { id: 2, name: 'Boss' },
  { id: 3, name: 'Partner' },
  { id: 4, name: 'Family' },
  { id: 5, name: 'Friends' },
];

interface RecipientSelectorProps {
  recipients?: RecipientDto[];
  selectedRecipientId: number;
  onSelectRecipientId?: (id: number) => void;
}

export function RecipientSelector({
  recipients = DEFAULT_RECIPIENTS,
  selectedRecipientId,
  onSelectRecipientId,
}: RecipientSelectorProps) {
  return (
    <View style={styles.row}>
      {recipients.map((recipient, index) => {
        const effectiveId = Number(recipient.id) || index + 1;
        const isSelected = Number(selectedRecipientId) === effectiveId;

        return (
          <TouchableOpacity
            key={`${effectiveId}-${recipient.name}`}
            onPress={() => onSelectRecipientId?.(effectiveId)}
            activeOpacity={0.85}
            style={[
              styles.rectButton,
              isSelected && styles.rectButtonActive,
            ]}>
            <Text style={styles.label} numberOfLines={1} adjustsFontSizeToFit>
              {recipient.name}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  rectButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rectButtonActive: {
    backgroundColor: '#BEDFF6',
  },
  label: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
});