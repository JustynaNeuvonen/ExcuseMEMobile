import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  AbsurdityLevelDto,
  deletePendingSubmission,
  getGeneratorOptions,
  getMySubmissions,
  MySubmissionDto,
  RecipientDto,
  submitExcuse,
  updatePendingSubmission,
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

export function SubmitScreen() {
  const [recipients, setRecipients] =
    useState<RecipientDto[]>(DEFAULT_RECIPIENTS);
  const [levels, setLevels] = useState<AbsurdityLevelDto[]>(DEFAULT_LEVELS);

  const [selectedRecipientId, setSelectedRecipientId] = useState<number>(1);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(1);

  const [part1, setPart1] = useState<string>('');
  const [part2, setPart2] = useState<string>('');
  const [part3, setPart3] = useState<string>('');
  const [part4, setPart4] = useState<string>('');

  const [editingId, setEditingId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<MySubmissionDto[]>([]);
  const [isLoadingSubmissions, setIsLoadingSubmissions] =
    useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  const loadSubmissions = useCallback(async () => {
    setIsLoadingSubmissions(true);
    try {
      const list = await getMySubmissions();
      setSubmissions(list);
    } catch {
      // Jeśli endpoint nie jest jeszcze podpięty, zostawiamy pustą listę bez blokowania formularza
    } finally {
      setIsLoadingSubmissions(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function init() {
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
        // Domyślne listy
      }

      if (isMounted) {
        await loadSubmissions();
      }
    }

    init();
    return () => {
      isMounted = false;
    };
  }, [loadSubmissions]);

  const resetForm = () => {
    setPart1('');
    setPart2('');
    setPart3('');
    setPart4('');
    setEditingId(null);
  };

  const handleSubmitOrUpdate = async () => {
    if (isSubmitting) {
      return;
    }

    const p1 = part1.trim();
    const p2 = part2.trim();
    const p3 = part3.trim();
    const p4 = part4.trim();

    if (!p1 || !p2 || !p3 || !p4) {
      setErrorMessage('All four excuse parts must be filled in.');
      setStatusMessage('');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      if (editingId !== null) {
        await updatePendingSubmission(editingId, {
          part1Content: p1,
          part2Content: p2,
          part3Content: p3,
          part4Content: p4,
        });
        setStatusMessage('Pending submission updated.');
      } else {
        await submitExcuse({
          recipientId: selectedRecipientId,
          absurdityLevelId: selectedLevelId,
          part1Content: p1,
          part2Content: p2,
          part3Content: p3,
          part4Content: p4,
        });
        setStatusMessage('Excuse submitted for review!');
      }

      resetForm();
      await loadSubmissions();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to submit excuse.';
      setErrorMessage(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStartEdit = (item: MySubmissionDto) => {
    setEditingId(item.id);
    setSelectedRecipientId(item.recipientId);
    setSelectedLevelId(item.absurdityLevelId);
    setPart1(item.part1Content);
    setPart2(item.part2Content);
    setPart3(item.part3Content);
    setPart4(item.part4Content);
    setErrorMessage('');
    setStatusMessage('Editing pending submission...');
  };

  const handleDelete = async (id: number) => {
    if (deletingId !== null) {
      return;
    }

    setDeletingId(id);
    setErrorMessage('');
    setStatusMessage('');

    try {
      await deletePendingSubmission(id);
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      if (editingId === id) {
        resetForm();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to delete submission.';
      setErrorMessage(message);
    } finally {
      setDeletingId(null);
    }
  };

  const partInputs = [
    {
      num: 1,
      placeholder: 'Part 1 (e.g. Sorry I am late,)',
      value: part1,
      onChangeText: setPart1,
    },
    {
      num: 2,
      placeholder: 'Part 2 (e.g. my alarm clock)',
      value: part2,
      onChangeText: setPart2,
    },
    {
      num: 3,
      placeholder: 'Part 3 (e.g. got abducted by)',
      value: part3,
      onChangeText: setPart3,
    },
    {
      num: 4,
      placeholder: 'Part 4 (e.g. sleepy raccoons.)',
      value: part4,
      onChangeText: setPart4,
    },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.mainHeading}>SUBMIT AN EXCUSE</Text>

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
        <View style={styles.partsColumn}>
          {partInputs.map((input) => (
            <View key={input.num} style={styles.partInputRow}>
              <TextInput
                value={input.value}
                onChangeText={input.onChangeText}
                placeholder={input.placeholder}
                placeholderTextColor="#555555"
                style={styles.partInput}
                multiline
              />
            </View>
          ))}
        </View>

        {errorMessage ? (
          <Text style={styles.errorText}>{errorMessage}</Text>
        ) : null}

        {statusMessage ? (
          <Text style={styles.statusText}>{statusMessage}</Text>
        ) : null}
      </View>

      <TouchableOpacity
        onPress={handleSubmitOrUpdate}
        disabled={isSubmitting}
        activeOpacity={0.85}
        style={styles.submitButton}>
        <Text style={styles.submitButtonText}>
          {isSubmitting
            ? 'SENDING...'
            : editingId !== null
              ? 'UPDATE PENDING EXCUSE'
              : 'SUBMIT EXCUSE'}
        </Text>
      </TouchableOpacity>

      {editingId !== null && (
        <TouchableOpacity
          onPress={resetForm}
          activeOpacity={0.85}
          style={styles.cancelButton}>
          <Text style={styles.cancelButtonText}>CANCEL EDIT</Text>
        </TouchableOpacity>
      )}

      <View style={styles.mySection}>
        <Text style={styles.subHeading}>MY SUBMISSIONS</Text>

        {isLoadingSubmissions ? (
          <ActivityIndicator size="small" color="#1E1E1E" />
        ) : submissions.length === 0 ? (
          <Text style={styles.emptyText}>No submissions yet.</Text>
        ) : (
          <View style={styles.partsColumn}>
            {submissions.map((item) => {
              const combinedText = [
                item.part1Content,
                item.part2Content,
                item.part3Content,
                item.part4Content,
              ]
                .map((p) => p.trim())
                .filter(Boolean)
                .join(' ');
              const isPending =
                item.status.toLowerCase() === 'pending';
              const isDeleting = deletingId === item.id;

              return (
                <View key={item.id} style={styles.submissionCard}>
                  <View style={styles.submissionBody}>
                    <Text style={styles.submissionStatus}>
                      {item.status.toUpperCase()}
                    </Text>
                    <Text style={styles.submissionText}>{combinedText}</Text>
                    {item.rejectionReason ? (
                      <Text style={styles.rejectionText}>
                        Reason: {item.rejectionReason}
                      </Text>
                    ) : null}
                  </View>

                  {isPending && (
                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        onPress={() => handleStartEdit(item)}
                        activeOpacity={0.8}
                        style={styles.smallBtn}>
                        <Image
                          source={require('../../assets/edit.png')}
                          style={styles.smallIcon}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleDelete(item.id)}
                        disabled={isDeleting}
                        activeOpacity={0.8}
                        style={styles.smallBtn}>
                        {isDeleting ? (
                          <ActivityIndicator size="small" color="#1E1E1E" />
                        ) : (
                          <Image
                            source={require('../../assets/delete.png')}
                            style={styles.smallIcon}
                            resizeMode="contain"
                          />
                        )}
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}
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
  subHeading: {
    fontFamily: FONTS.bold,
    fontSize: 16,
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
  },
  partsColumn: {
    flexDirection: 'column',
    gap: 8,
  },
  partInputRow: {
    width: '100%',
    minHeight: 54,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  partInput: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
    padding: 0,
  },
  submitButton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text ?? '#1E1E1E',
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
  },
  mySection: {
    gap: 10,
    paddingBottom: 12,
  },
  submissionCard: {
    width: '100%',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  submissionBody: {
    flex: 1,
    gap: 2,
  },
  submissionStatus: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: COLORS.text ?? '#1E1E1E',
  },
  submissionText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
  },
  rejectionText: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: '#B00020',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 6,
  },
  smallBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    borderWidth: 1.5,
    borderColor: '#1E1E1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallIcon: {
    width: 16,
    height: 16,
  },
  emptyText: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.mutedText ?? '#555555',
    textAlign: 'center',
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
});