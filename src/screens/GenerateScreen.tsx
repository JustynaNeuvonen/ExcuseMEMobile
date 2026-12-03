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
  ExcusePartDto,
  generateRandomExcuse,
  getGeneratorOptions,
  RecipientDto,
  rerollExcusePart,
  saveExcuse,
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

export interface ExcuseItem {
  id: number;
  recipientId: number;
  recipientName: string;
  absurdityLevelId: number;
  absurdityName: string;
  parts: ExcusePartDto[];
  fullText: string;
}

interface GenerateScreenProps {
  savedExcuses: ExcuseItem[];
  onSaveExcuse: (excuse: ExcuseItem) => void;
}

export function GenerateScreen({
  savedExcuses,
  onSaveExcuse,
}: GenerateScreenProps) {
  const [recipients, setRecipients] =
    useState<RecipientDto[]>(DEFAULT_RECIPIENTS);
  const [levels, setLevels] = useState<AbsurdityLevelDto[]>(DEFAULT_LEVELS);

  const [selectedRecipientId, setSelectedRecipientId] = useState<number>(1);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);

  const [parts, setParts] = useState<ExcusePartDto[]>([]);
  const [isOptionsLoading, setIsOptionsLoading] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [rerollingPartNumber, setRerollingPartNumber] = useState<number | null>(
    null,
  );
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isGenerateHighlighted, setIsGenerateHighlighted] = useState(false);

  const fetchExcuse = useCallback(
    async (recipientId: number, levelId: number) => {
      setIsLoading(true);
      setErrorMessage('');
      setStatusMessage('');

      try {
        const result = await generateRandomExcuse(recipientId, levelId);
        const sortedParts = [...result.parts].sort(
          (a, b) => a.partNumber - b.partNumber,
        );
        setParts(sortedParts);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Failed to generate excuse.';
        setErrorMessage(message);
      } finally {
        setIsLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let isMounted = true;

    async function initOptions() {
      setIsOptionsLoading(true);
      setErrorMessage('');

      try {
        const options = await getGeneratorOptions();
        if (!isMounted) {
          return;
        }

        const loadedRecipients =
          options.recipients.length > 0
            ? options.recipients
            : DEFAULT_RECIPIENTS;
        const loadedLevels =
          options.absurdityLevels.length > 0
            ? options.absurdityLevels
            : DEFAULT_LEVELS;

        setRecipients(loadedRecipients);
        setLevels(loadedLevels);

        setSelectedRecipientId(loadedRecipients[0].id);
        setSelectedLevelId(loadedLevels[0].id);
      } catch (err) {
        if (!isMounted) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Cannot connect to backend API.';
        setErrorMessage(message);
      } finally {
        if (isMounted) {
          setIsOptionsLoading(false);
        }
      }
    }

    initOptions();

    return () => {
      isMounted = false;
    };
  }, []);

  const fullText = parts
    .map((p) => p.content.trim())
    .join(' ')
    .trim();

  const isSaved =
    parts.length === 4 &&
    savedExcuses.some(
      (item) =>
        item.fullText === fullText &&
        item.recipientId === selectedRecipientId &&
        item.absurdityLevelId === selectedLevelId,
    );

  const handleGenerateExcuse = async () => {
    setIsGenerateHighlighted(true);
    setTimeout(() => {
      setIsGenerateHighlighted(false);
    }, 220);

    await fetchExcuse(selectedRecipientId, selectedLevelId);
  };

  const handleSelectRecipient = (recipientId: number) => {
    setSelectedRecipientId(recipientId);
    setParts([]);
    setErrorMessage('');
    setStatusMessage('');
  };

  const handleSelectLevel = (levelId: number) => {
    setSelectedLevelId(levelId);
    setParts([]);
    setErrorMessage('');
    setStatusMessage('');
  };

  const handleRegeneratePart = async (part: ExcusePartDto) => {
    const partNum = part.partNumber as 1 | 2 | 3 | 4;
    setRerollingPartNumber(partNum);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const updatedPart = await rerollExcusePart(
        selectedRecipientId,
        selectedLevelId,
        partNum,
        part.id,
      );

      setParts((prev) =>
        prev.map((item) =>
          item.partNumber === updatedPart.partNumber ? updatedPart : item,
        ),
      );
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to reroll part.';
      setErrorMessage(message);
    } finally {
      setRerollingPartNumber(null);
    }
  };

  const handleSave = async () => {
    if (parts.length !== 4 || isSaving) {
      return;
    }

    if (isSaved) {
      setStatusMessage('Already saved');
      return;
    }

    setIsSaving(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      const response = await saveExcuse({
        recipientId: selectedRecipientId,
        absurdityLevelId: selectedLevelId,
        part1Id: parts[0].id,
        part2Id: parts[1].id,
        part3Id: parts[2].id,
        part4Id: parts[3].id,
      });

      const recipientObj = recipients.find((r) => r.id === selectedRecipientId);
      const levelObj = levels.find((l) => l.id === selectedLevelId);

      onSaveExcuse({
        id: response.id,
        recipientId: selectedRecipientId,
        recipientName: recipientObj?.name ?? 'Unknown',
        absurdityLevelId: selectedLevelId,
        absurdityName: levelObj?.name ?? '',
        parts,
        fullText,
      });

      setStatusMessage('Saved to database!');
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to save excuse.';
      setErrorMessage(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.mainHeading}>WHO ARE YOU LYING TO?</Text>

      <RecipientSelector
        recipients={recipients}
        selectedRecipientId={selectedRecipientId}
        onSelectRecipientId={handleSelectRecipient}
      />

      <AbsurditySelector
        levels={levels}
        selectedLevelId={selectedLevelId}
        onSelectLevelId={handleSelectLevel}
      />

      <TouchableOpacity
        onPress={handleGenerateExcuse}
        onPressIn={() => setIsGenerateHighlighted(true)}
        disabled={isLoading || isOptionsLoading}
        activeOpacity={0.9}
        style={[
          styles.generateButton,
          isGenerateHighlighted && styles.generateButtonPressed,
        ]}>
        <Text style={styles.generateButtonText}>
          {isLoading ? 'GENERATING...' : 'GENERATE EXCUSE'}
        </Text>
      </TouchableOpacity>

      <View style={styles.outerBox}>
        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#1E1E1E" />
          </View>
        ) : parts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              Pick who you are lying to and the absurdity level, then tap
              GENERATE EXCUSE.
            </Text>
          </View>
        ) : (
          <View style={styles.partsColumn}>
            {parts.map((part) => {
              const isPartRerolling = rerollingPartNumber === part.partNumber;
              return (
                <View key={part.partNumber} style={styles.partRowRect}>
                  <Text style={styles.partText} numberOfLines={2}>
                    {part.content}
                  </Text>

                  <TouchableOpacity
                    onPress={() => handleRegeneratePart(part)}
                    disabled={isPartRerolling || isLoading}
                    activeOpacity={0.8}
                    style={styles.partRedoButton}>
                    {isPartRerolling ? (
                      <ActivityIndicator size="small" color="#1E1E1E" />
                    ) : (
                      <Image
                        source={require('../../assets/redo.png')}
                        style={styles.redoIcon}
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

        {statusMessage ? (
          <Text style={styles.statusText}>{statusMessage}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        onPress={handleSave}
        disabled={parts.length !== 4 || isSaving || isLoading}
        activeOpacity={0.85}
        style={[styles.saveButton, isSaved && styles.saveButtonSaved]}>
        <Image
          source={require('../../assets/save.png')}
          style={styles.saveIcon}
          resizeMode="contain"
        />
        <Text style={styles.saveButtonText}>
          {isSaving ? 'SAVING...' : isSaved ? 'SAVED' : 'SAVE'}
        </Text>
      </TouchableOpacity>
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
  generateButton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  generateButtonPressed: {
    backgroundColor: '#BEDFF6',
  },
  generateButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text ?? '#1E1E1E',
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
  loadingBox: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyBox: {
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
  partsColumn: {
    flexDirection: 'column',
    gap: 8,
  },
  partRowRect: {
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
  partText: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
  },
  partRedoButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    borderWidth: 1.5,
    borderColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  redoIcon: {
    width: 16,
    height: 16,
  },
  errorText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: '#B00020',
    textAlign: 'center',
  },
  statusText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.mutedText ?? '#555555',
    textAlign: 'center',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
  },
  saveButtonSaved: {
    backgroundColor: '#BEDFF6',
  },
  saveIcon: {
    width: 20,
    height: 20,
  },
  saveButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.text ?? '#1E1E1E',
  },
});