import { PermissionsAndroid, Platform } from 'react-native';
import RNFS from 'react-native-fs';

export const loadEmailsFromFile = async () => {
  try {
    const path = '/sdcard/Android/data/com.gmailclone/files/state.json';
    const content = await RNFS.readFile(path, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    console.error('Failed to load emails:', err);
    return null;
  }
};
