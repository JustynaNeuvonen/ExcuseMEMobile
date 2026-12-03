import React, { useState } from 'react';
import {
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
import { ExcuseItem, GenerateScreen } from './src/screens/GenerateScreen';
import { InfoScreen } from './src/screens/InfoScreen';
import { SavedScreen } from './src/screens/SavedScreen';
import { StatsScreen } from './src/screens/StatsScreen';
import { SubmitScreen } from './src/screens/SubmitScreen';
import { COLORS, FONTS } from './src/theme/theme';

function MainApp() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<TabKey>('generate');
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false);
  const [savedExcuses, setSavedExcuses] = useState<ExcuseItem[]>([]);
  const [savedRefreshKey, setSavedRefreshKey] = useState<number>(0);
  const [statsRefreshKey, setStatsRefreshKey] = useState<number>(0);

  const handleInfoPress = () => {
    setIsInfoOpen((prev) => !prev);
  };

  const handleSaveExcuse = (excuse: ExcuseItem) => {
    setSavedExcuses((prev) =>
      prev.some((item) => item.id === excuse.id) ? prev : [excuse, ...prev],
    );
    setSavedRefreshKey((prev) => prev + 1);
    setStatsRefreshKey((prev) => prev + 1);
  };

  const handleExcuseDeleted = (id: number) => {
    setSavedExcuses((prev) => prev.filter((item) => item.id !== id));
    setStatsRefreshKey((prev) => prev + 1);
  };

  const handleSelectTab = (tab: TabKey) => {
    setIsInfoOpen(false);
    setActiveTab(tab);
    if (tab === 'saved') {
      setSavedRefreshKey((prev) => prev + 1);
    } else if (tab === 'stats') {
      setStatsRefreshKey((prev) => prev + 1);
    }
  };

  const renderContent = () => {
    if (isInfoOpen) {
      return <InfoScreen onBack={() => setIsInfoOpen(false)} />;
    }

    if (activeTab === 'generate') {
      return (
        <GenerateScreen
          savedExcuses={savedExcuses}
          onSaveExcuse={handleSaveExcuse}
        />
      );
    }

    if (activeTab === 'saved') {
      return (
        <SavedScreen
          refreshKey={savedRefreshKey}
          onExcuseDeleted={handleExcuseDeleted}
        />
      );
    }

    if (activeTab === 'submit') {
      return <SubmitScreen />;
    }

    if (activeTab === 'stats') {
      return <StatsScreen refreshKey={statsRefreshKey} />;
    }

    return (
      <View style={styles.placeholder}>
        <Text style={styles.title}>{activeTab.toUpperCase()}</Text>
        <Text style={styles.body}>Saved count: {savedExcuses.length}</Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={COLORS.background}
      />

      <TopMenu onInfoPress={handleInfoPress} topInset={insets.top} />

      <View style={styles.content}>{renderContent()}</View>

      <BottomMenu
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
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
  },
  placeholder: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontFamily: FONTS.bold,
    fontSize: 24,
    color: COLORS.text,
  },
  body: {
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.mutedText,
  },
});

export default App;