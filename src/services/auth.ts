// The backend signs in with email only. Turn this on once it can send and check
// phone codes; until then the app opens on the email login.
export const PHONE_SIGN_IN = false;

type PhoneAuth = {
  accessToken: string;
  refreshToken: string;
  user: {id: string; name: string; email: string};
};

// TODO(backend): send a one-time code to this number.
export const sendOtp = async (_phone: string): Promise<void> => {
  throw new Error('Phone sign-in is not connected yet.');
};

// TODO(backend): check the code and return the real tokens and user.
export const verifyOtp = async (
  _phone: string,
  _code: string,
): Promise<PhoneAuth> => {
  throw new Error('Phone sign-in is not connected yet.');
};
