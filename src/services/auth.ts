import {USE_DUMMY_AUTH} from './api';

// PLACEHOLDER: no SMS is sent, and any 4-digit code is accepted.

const requireDummyAuth = () => {
  if (!USE_DUMMY_AUTH) {
    throw new Error('Phone sign-in is not connected yet.');
  }
};

// TODO(backend): send a one-time code to this number.
export const sendOtp = async (_phone: string): Promise<void> => {
  requireDummyAuth();
};

// TODO(backend): check the code and return the real tokens and user.
export const verifyOtp = async (phone: string, _code: string) => {
  requireDummyAuth();
  return {
    accessToken: 'dummy-access-token',
    refreshToken: 'dummy-refresh-token',
    user: {name: 'Test Student', phone},
  };
};
