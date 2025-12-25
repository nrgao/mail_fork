import React, { useReducer, useEffect } from 'react';
import { SafeAreaView, StyleSheet, StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppStack from './navigators/Stack';
import { appReducer } from './store/reducer/appReducer';
import { loadEmailsFromFile } from './store/loadEmails';
import { AuthContext } from './context';
import { navigationRef } from './navigators/RootNavigation';
import ShareMenu from 'react-native-share-menu';

const App = () => {
  const [state, dispatch] = useReducer(appReducer, {
    username: '',
    mails: [],
    sentEmails: [],
    activeTab: 'Mail',
  });

  useEffect(() => {
    const handleShare = (item) => {
      if (!item || !item.data) return;
      
      // Navigate to Compose with the shared item
      if (navigationRef.current) {
        navigationRef.current.navigate('SingleStack', {
          screen: 'Compose',
          params: { sharedFile: item },
        });
      }
    };

    ShareMenu.getInitialShare(handleShare);
    const listener = ShareMenu.addNewShareListener(handleShare);

    return () => {
      if (listener && listener.remove) {
        listener.remove();
      }
    };
  }, []);

  // Load emails dynamically from emulator storage
  useEffect(() => {
    const loadEmails = async () => {
      const emails = await loadEmailsFromFile();
      if (emails) {
        dispatch({ type: 'LOAD_INITIAL_STATE', payload: emails });
      }
    };
    loadEmails();
  }, []);

  return (
    <AuthContext.Provider value={{ state, dispatch }}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.areaContainer}>
        <NavigationContainer ref={navigationRef}>
          <AppStack />
        </NavigationContainer>
      </SafeAreaView>
    </AuthContext.Provider>
  );
};

const styles = StyleSheet.create({
  areaContainer: {
    flex: 1,
  },
});

export default App;
