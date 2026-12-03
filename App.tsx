import React, { useState } from 'react';
import {
  Alert,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import { BottomMenu, TabKey } from './src/components/BottomMenu';
import { TopMenu } from './src/components/TopMenu';
import { COLORS, FONTS } from './src/theme/theme';

function MainApp() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('generate');

  const handleInfoPress = () => {
    Alert.alert('Informacje', 'ExcuseMe — informacja o aplikacji.');
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <TopMenu onInfoPress={handleInfoPress} topInset={insets.top} />

      <View style={styles.content}>
        <Text style={styles.title}>{activeTab.toUpperCase()}</Text>
        <Text style={styles.body}>Tu pojawi się ekran: {activeTab}</Text>
      </View>

      <BottomMenu
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        bottomInset={insets.bottom}
      />
    </View>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: FONTS.sizeTitle,
    color: COLORS.text,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: FONTS.sizeBody,
    color: COLORS.mutedText,
  },
});

export default App;