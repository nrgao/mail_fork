// store.js (or stateLoader.js)
import RNFS from 'react-native-fs';

export const loadInitialState = async () => {
  try {
    // Adjust the path if your state.json is under src/store/
    const path = RNFS.MainBundlePath + 'src/store/state.json';
    const data = await RNFS.readFile(path);
    return JSON.parse(data);
  } catch (err) {
    console.error('Failed to load initial state:', err);
    // fallback default state
    return { username: '', mails: [], activeTab: 'Mail' };
  }
};
