const API_URL = 'http://192.168.29.109:8080/api';

// PLACEHOLDER: skips the backend while it is being built, so any login works.
// Set to false to use the real API. Always off in release builds.
export const USE_DUMMY_AUTH = __DEV__ && true;

const dummyAuth = (name: string, email: string) => ({
  accessToken: 'dummy-access-token',
  refreshToken: 'dummy-refresh-token',
  user: {name, email},
});

export const loginAPI = async (email: string, password: string) => {
  if (USE_DUMMY_AUTH) {
    return dummyAuth('Test Student', email);
  }

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    return data;
  } catch (error) {
    throw error;
  }
};

export const signupAPI = async (
  name: string,
  phone: string,
  email: string,
  password: string,
  confirmPassword: string,
) => {
  if (USE_DUMMY_AUTH) {
    return dummyAuth(name, email);
  }

  try {
    const response = await fetch(`${API_URL}/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name, phone, email, password, confirmPassword }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Signup failed');
    }

    return data;
  } catch (error) {
    throw error;
  }
};
