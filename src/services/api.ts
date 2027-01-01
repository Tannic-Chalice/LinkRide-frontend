import {NativeModules} from 'react-native';

import {clearAuthData, getAuthData, saveAuthData} from './storage';

// The hosted backend, used by release builds.
const RELEASE_URL = 'https://linkride-backend.onrender.com';
const TIMEOUT_MS = 30000;

// In development the backend runs on the computer that serves the app's code,
// so use that address. Over USB, also run: adb reverse tcp:8080 tcp:8080
const getServerUrl = () => {
  if (!__DEV__) {
    return RELEASE_URL;
  }
  const source = NativeModules.SourceCode;
  const url = source?.getConstants?.().scriptURL ?? source?.scriptURL;
  const host = url?.match(/^https?:\/\/([^/:]+)/)?.[1];
  return host ? `http://${host}:8080` : RELEASE_URL;
};

const API_URL = `${getServerUrl()}/api/v1`;

let onSessionExpired = () => {};
let onAccountPaused = () => {};

// Called when the student's college has paused their account.
export const setAccountPausedHandler = (handler: () => void) => {
  onAccountPaused = handler;
};

// What went wrong with a call. The message can be shown to the user.
export class ApiError extends Error {
  constructor(
    message: string,
    // 0 when the server could not be reached.
    readonly status: number,
    // The backend's name for the problem, such as RIDE_OFF_CAMPUS.
    readonly code?: string,
  ) {
    super(message);
  }

  get offline() {
    return this.status === 0;
  }
}

// Called when the backend no longer accepts the saved login.
export const setSessionExpiredHandler = (handler: () => void) => {
  onSessionExpired = handler;
};

type Options = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: object;
  // Login and signup are sent without a token.
  signedIn?: boolean;
};

// A login lasts about an hour. Calls that fail together share one renewal.
let renewal: Promise<boolean> | undefined;

const renewLogin = () => {
  renewal = renewal ?? renew().finally(() => (renewal = undefined));
  return renewal;
};

const renew = async () => {
  const saved = await getAuthData();
  if (!saved?.refreshToken) {
    return false;
  }
  try {
    const auth = await loginWithToken(saved.refreshToken);
    await saveAuthData(auth.accessToken!, auth.refreshToken!, auth.user);
    return true;
  } catch (error) {
    if (error instanceof ApiError && error.status !== 401) {
      // The server is away for a moment, so keep the login and try later.
      throw error;
    }
    return false;
  }
};

// Calls the backend. Throws an ApiError.
export const request = async <T>(
  path: string,
  options: Options = {},
  renewed = false,
): Promise<T> => {
  const {method = 'GET', body, signedIn = true} = options;
  const headers: Record<string, string> = {};
  // A form, as for a photo, sets its own type and goes as it is.
  const form = body instanceof FormData;
  if (body && !form) {
    headers['Content-Type'] = 'application/json';
  }
  if (signedIn) {
    const token = (await getAuthData())?.accessToken;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  let response: Response;
  let text: string;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: form ? body : body && JSON.stringify(body),
      signal: controller.signal,
    });
    text = await response.text();
  } catch {
    throw new ApiError('Could not reach the server. Check your connection.', 0);
  } finally {
    clearTimeout(timer);
  }

  if (signedIn && response.status === 401) {
    if (!renewed && (await renewLogin())) {
      return request(path, options, true);
    }
    await clearAuthData();
    onSessionExpired();
    throw new ApiError('Your session has ended. Please log in again.', 401);
  }

  let data: any;
  try {
    data = text ? JSON.parse(text) : undefined;
  } catch {
    throw new ApiError('The server sent an unexpected reply.', 502);
  }
  if (!response.ok) {
    if (data?.code === 'ACCOUNT_PAUSED') {
      onAccountPaused();
    }
    // Validation messages start with the name of the field, such as "email: ".
    const message = data?.message?.replace(/^[a-z]\w*(\.\w+)*: /, '');
    throw new ApiError(
      message || 'Something went wrong. Please try again.',
      response.status,
      data?.code,
    );
  }
  return data;
};

type AuthResponse = {
  user: {id: string; fullName: string; collegeEmail: string};
  // Null after signup when the email address must be confirmed first.
  accessToken: string | null;
  refreshToken: string | null;
};

const toAuth = ({user, accessToken, refreshToken}: AuthResponse) => ({
  accessToken,
  refreshToken,
  user: {id: user.id, name: user.fullName, email: user.collegeEmail},
});

const loginWithToken = async (refreshToken: string) =>
  toAuth(
    await request<AuthResponse>('/auth/refresh', {
      method: 'POST',
      body: {refreshToken},
      signedIn: false,
    }),
  );

export const loginAPI = async (email: string, password: string) =>
  toAuth(
    await request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: {email: email.trim(), password},
      signedIn: false,
    }),
  );

export const signupAPI = async (
  name: string,
  phone: string,
  email: string,
  password: string,
  confirmPassword: string,
) =>
  toAuth(
    await request<AuthResponse>('/auth/signup', {
      method: 'POST',
      body: {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        // The screen only calls this once the box is ticked.
        acceptedTermsVersion: '1',
      },
      signedIn: false,
    }),
  );

export const sendPasswordReset = (email: string) =>
  request<void>('/auth/forgot-password', {
    method: 'POST',
    body: {email: email.trim()},
    signedIn: false,
  });

export const resendConfirmation = (email: string) =>
  request<void>('/auth/resend-confirmation', {
    method: 'POST',
    body: {email: email.trim()},
    signedIn: false,
  });
