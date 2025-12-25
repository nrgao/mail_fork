import { NativeModules } from 'react-native';

const { FilenameResolver } = NativeModules as { FilenameResolver?: { getDisplayName: (uri: string) => Promise<string> } };

export async function getDisplayName(uri: string): Promise<string | null> {
  try {
    if (!FilenameResolver) return null;
    const name = await FilenameResolver.getDisplayName(uri);
    return name || null;
  } catch (e) {
    return null;
  }
}
