import React, {
  PropsWithChildren,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  clearPhoneNumber,
  clearToken,
  getPhoneNumber,
  getToken,
  savePhoneNumber,
  saveToken,
} from './secureStore';

type AuthContextValue = {
  token: string | null;
  phoneNumber: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (token: string, phoneNumber?: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [token, setToken] = useState<string | null>(null);
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const bootstrap = async () => {
      try {
        const [existingToken, existingPhone] = await Promise.all([
          getToken(),
          getPhoneNumber(),
        ]);
        if (mounted) {
          setToken(existingToken);
          setPhoneNumber(existingPhone);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      token,
      phoneNumber,
      isLoading,
      isAuthenticated: Boolean(token),
      signIn: async (nextToken: string, nextPhoneNumber?: string) => {
        await saveToken(nextToken);
        if (nextPhoneNumber) {
          await savePhoneNumber(nextPhoneNumber);
        }
        setToken(nextToken);
        if (nextPhoneNumber) {
          setPhoneNumber(nextPhoneNumber);
        }
      },
      signOut: async () => {
        await Promise.all([clearToken(), clearPhoneNumber()]);
        setToken(null);
        setPhoneNumber(null);
      },
    }),
    [token, phoneNumber, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
