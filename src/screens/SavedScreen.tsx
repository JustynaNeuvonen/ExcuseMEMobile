import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AbsurdityLevelDto,
  deleteSavedExcuse,
  getGeneratorOptions,
  getSavedExcuses,
  RecipientDto,
  SavedExcuseItemDto,
} from '../api/excusesApi';
import {
  AbsurditySelector,
  DEFAULT_LEVELS,
} from '../components/AbsurditySelector';
import {
  DEFAULT_RECIPIENTS,
  RecipientSelector,
} from '../components/RecipientSelector';
import { COLORS, FONTS } from '../theme/theme';

interface SavedScreenProps {
  refreshKey?: number;
  onExcuseDeleted?: (id: number) => void;
}

export function SavedScreen({
  refreshKey = 0,
  onExcuseDeleted,
}: SavedScreenProps) {
  const [recipients, setRecipients] =
    useState<RecipientDto[]>(DEFAULT_RECIPIENTS);
  const [levels, setLevels] = useState<AbsurdityLevelDto[]>(DEFAULT_LEVELS);

  const [selectedRecipientId, setSelectedRecipientId] = useState<number>(1);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);
  const [isOptionsReady, setIsOptionsReady] = useState<boolean>(false);

  const [items, setItems] = useState<SavedExcuseItemDto[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    let isMounted = true;

    async function initOptions() {
      try {
        const options = await getGeneratorOptions();
        if (!isMounted) {
          return;
        }

        if (options.recipients.length > 0) {
          setRecipients(options.recipients);
          setSelectedRecipientId(options.recipients[0].id);
        }

        if (options.absurdityLevels.length > 0) {
          setLevels(options.absurdityLevels);
          setSelectedLevelId(options.absurdityLevels[0].id);
        }
      } catch {
        // Przy błędzie pobierania opcji używamy list domyślnych
      } finally {
        if (isMounted) {
          setIsOptionsReady(true);
        }
      }
    }

    initOptions();
    return () => {
      isMounted = false;
    };
  }, []);

  const loadSaved = useCallback(
    async (recipientId: number, levelId: number) => {
      setIsLoading(true);
      setErrorMessage('');

      try {
        const screenData = await getSavedExcuses(recipientId, levelId);
        setItems((screenData.items ?? []).slice(0, 10));
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to load saved excuses.';
        setErrorMessage(message);
        setItems([]);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (!isOptionsReady) {
      return;
    }

    loadSaved(selectedRecipientId, selectedLevelId);
  }, [
    isOptionsReady,
    selectedRecipientId,
    selectedLevelId,
    refreshKey,
    loadSaved,
  ]);

  const handleDelete = async (id: number) => {
    if (deletingId !== null) {
      return;
    }

    setDeletingId(id);
    setErrorMessage('');

    try {
      await deleteSavedExcuse(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
      onExcuseDeleted?.(id);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete saved excuse.';
      setErrorMessage(message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.mainHeading}>SAVED EXCUSES</Text>

      <RecipientSelector
        recipients={recipients}
        selectedRecipientId={selectedRecipientId}
        onSelectRecipientId={setSelectedRecipientId}
      />

      <AbsurditySelector
        levels={levels}
        selectedLevelId={selectedLevelId}
        onSelectLevelId={setSelectedLevelId}
      />

      <View style={styles.outerBox}>
        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#1E1E1E" />
          </View>
        ) : items.length === 0 ? (
          <View style={styles.centerBox}>
            <Text style={styles.emptyText}>
              No saved excuses for this combination yet.
            </Text>
          </View>
        ) : (
          <View style={styles.listColumn}>
            {items.map((excuse) => {
              const isDeleting = deletingId === excuse.id;

              return (
                <View key={excuse.id} style={styles.excuseCard}>
                  <Text style={styles.excuseText}>
                    {excuse.fullExcuseText}
                  </Text>

                  <TouchableOpacity
                    onPress={() => handleDelete(excuse.id)}
                    disabled={isDeleting}
                    activeOpacity={0.8}
                    style={styles.deleteButton}>
                    {isDeleting ? (
                      <ActivityIndicator size="small" color="#1E1E1E" />
                    ) : (
                      <Image
                        source={require('../../assets/delete.png')}
                        style={styles.deleteIcon}
                        resizeMode="contain"
                      />
                    )}
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  mainHeading: {
    fontFamily: FONTS.bold,
    fontSize: 20,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  outerBox: {
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    padding: 12,
    gap: 8,
    minHeight: 260,
    justifyContent: 'center',
  },
  centerBox: {
    paddingVertical: 36,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.mutedText ?? '#555555',
    textAlign: 'center',
  },
  listColumn: {
    flexDirection: 'column',
    gap: 8,
  },
  excuseCard: {
    width: '100%',
    minHeight: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  excuseText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
  },
  deleteButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    borderWidth: 1.5,
    borderColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    width: 16,
    height: 16,
  },
  errorText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: '#B00020',
    textAlign: 'center',
  },
});