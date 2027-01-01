import {BUILD} from '../version';

const LATEST =
  'https://api.github.com/repos/Tannic-Chalice/LinkRide-frontend/releases/latest';

export type Update = {version: string; url: string};

// The newest APK on GitHub, if it is newer than this one. Releases are tagged
// v1.0.<build>, and builds from other branches are never "latest".
export const checkForUpdate = async (): Promise<Update | undefined> => {
  if (!BUILD) {
    return;
  }
  try {
    const response = await fetch(LATEST);
    if (!response.ok) {
      return;
    }
    const {tag_name, assets} = await response.json();
    const version = String(tag_name).replace(/^v/, '');
    const apk = assets?.find((asset: {name: string}) =>
      asset.name.endsWith('.apk'),
    );
    if (apk && Number(version.split('.').pop()) > BUILD) {
      return {version, url: apk.browser_download_url};
    }
  } catch {
    // No connection or no GitHub: try again the next time the app opens.
  }
};
