// This phone's address for pushes. Both calls are harmless in a build that has
// no Firebase file.
import messaging from '@react-native-firebase/messaging';

let forgetting: Promise<unknown> = Promise.resolve();

export const pushToken = async () => {
  // A new token must not be asked for while the old one is being thrown away.
  await forgetting;
  return messaging().getToken();
};

// So that the next person on this phone does not get the last one's pushes.
export const forgetPushToken = () => {
  forgetting = (async () => messaging().deleteToken())().catch(() => {});
};
