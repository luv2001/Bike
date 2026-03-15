import * as Keychain from 'react-native-keychain';

const AUTH_USERNAME = 'auth_token';
const AUTH_SERVICE = 'com.ui.auth';
const PHONE_USERNAME = 'user_phone';
const PHONE_SERVICE = 'com.ui.profile';

export async function saveToken(token: string): Promise<void> {
  await Keychain.setGenericPassword(AUTH_USERNAME, token, {
    service: AUTH_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getToken(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: AUTH_SERVICE,
  });

  if (!credentials) {
    return null;
  }

  return credentials.password;
}

export async function clearToken(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: AUTH_SERVICE,
  });
}

export async function savePhoneNumber(phoneNumber: string): Promise<void> {
  await Keychain.setGenericPassword(PHONE_USERNAME, phoneNumber, {
    service: PHONE_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getPhoneNumber(): Promise<string | null> {
  const credentials = await Keychain.getGenericPassword({
    service: PHONE_SERVICE,
  });

  if (!credentials) {
    return null;
  }

  return credentials.password;
}

export async function clearPhoneNumber(): Promise<void> {
  await Keychain.resetGenericPassword({
    service: PHONE_SERVICE,
  });
}
