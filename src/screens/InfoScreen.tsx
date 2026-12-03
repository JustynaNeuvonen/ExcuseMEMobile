import React from 'react';
import {
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS, FONTS } from '../theme/theme';

interface InfoScreenProps {
  onBack: () => void;
}

interface IconCreditItem {
  title: string;
  credit: string;
  url: string;
}

const ICON_CREDITS: IconCreditItem[] = [
  {
    title: 'Statistics icon',
    credit: 'Stats icons created by Creatype - Flaticon',
    url: 'https://www.flaticon.com/free-icons/stats',
  },
  {
    title: 'Save icon',
    credit: 'Save icons created by Yogi Aprelliyanto - Flaticon',
    url: 'https://www.flaticon.com/free-icons/save',
  },
  {
    title: 'Generate icon',
    credit: 'Shine icons created by Magnific - Flaticon',
    url: 'https://www.flaticon.com/free-icons/shine',
  },
  {
    title: 'Submit icon',
    credit: 'Pencil icons created by Anggara - Flaticon',
    url: 'https://www.flaticon.com/free-icons/pencil',
  },
  {
    title: 'Redo icon',
    credit: 'Redo icons created by gungyoga04 - Flaticon',
    url: 'https://www.flaticon.com/free-icons/redo',
  },
  {
    title: 'Info icon',
    credit: 'Info icons created by Magnific - Flaticon',
    url: 'https://www.flaticon.com/free-icons/info',
  },
  {
    title: 'Delete icon',
    credit: 'Trashbin icons created by Hugh Lee - Flaticon',
    url: 'https://www.flaticon.com/free-icons/trashbin',
  },
];

export function InfoScreen({ onBack }: InfoScreenProps) {
  const openUrl = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}>
      <Text style={styles.mainHeading}>ABOUT EXCUSEME</Text>

      <View style={styles.outerBox}>
        <View style={styles.brandCard}>
          <Image
            source={require('../../assets/logoOmetta.png')}
            style={styles.omettaLogo}
            resizeMode="contain"
          />

          <Text style={styles.projectText}>
            This is a non-profit project by Ometta Softworks.
          </Text>

          <TouchableOpacity
            onPress={() => openUrl('https://www.ometta.fi')}
            activeOpacity={0.75}>
            <Text style={styles.linkText}>www.ometta.fi</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => openUrl('mailto:info@ometta.fi')}
            activeOpacity={0.75}>
            <Text style={styles.infoLine}>
              email: <Text style={styles.linkText}>info@ometta.fi</Text>
            </Text>
          </TouchableOpacity>

          <Text style={styles.infoLine}>
            Author: <Text style={styles.boldText}>Justyna Neuvonen</Text>
          </Text>
        </View>

        <Text style={styles.sectionTitle}>ICON CREDITS</Text>

        <View style={styles.creditsColumn}>
          {ICON_CREDITS.map((item) => (
            <TouchableOpacity
              key={item.title}
              onPress={() => openUrl(item.url)}
              activeOpacity={0.8}
              style={styles.creditCard}>
              <Text style={styles.creditTitle}>{item.title}</Text>
              <Text style={styles.creditLink}>{item.credit}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity
        onPress={onBack}
        activeOpacity={0.85}
        style={styles.backButton}>
        <Text style={styles.backButtonText}>BACK TO APP</Text>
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
  outerBox: {
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: COLORS.surface ?? '#F9F5EF',
    padding: 12,
    gap: 12,
  },
  brandCard: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 6,
  },
  omettaLogo: {
    width: 160,
    height: 54,
    marginBottom: 4,
  },
  projectText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  infoLine: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  boldText: {
    fontFamily: FONTS.bold,
  },
  linkText: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
    textDecorationLine: 'underline',
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
    textAlign: 'center',
  },
  creditsColumn: {
    flexDirection: 'column',
    gap: 8,
  },
  creditCard: {
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 2,
  },
  creditTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: COLORS.text ?? '#1E1E1E',
  },
  creditLink: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 17,
    color: COLORS.text ?? '#1E1E1E',
    textDecorationLine: 'underline',
  },
  backButton: {
    paddingVertical: 13,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 3,
    borderColor: '#1E1E1E',
    backgroundColor: '#BEDFF6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: COLORS.text ?? '#1E1E1E',
  },
});