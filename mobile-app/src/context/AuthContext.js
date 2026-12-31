import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCOUNTS_KEY = "@rhymetime_accounts";
const SESSION_KEY = "@rhymetime_session";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_KEY);
        if (storedSession) {
          setUser(JSON.parse(storedSession));
        }
      } catch {
        // Ignore storage read errors in prototype
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, []);

  const readAccounts = async () => {
    try {
      const raw = await AsyncStorage.getItem(ACCOUNTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  };

  const register = async ({ name, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await readAccounts();

    const exists = accounts.some((acc) => acc.email === normalizedEmail);
    if (exists) {
      return {
        ok: false,
        error: "An account with this email already exists. Please log in instead.",
      };
    }

    // Prototype storage only; never log raw passwords
    const newAccount = {
      id: String(Date.now()),
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    const updatedAccounts = [...accounts, newAccount];
    const sessionUser = { id: newAccount.id, name: newAccount.name, email: newAccount.email };

    await AsyncStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updatedAccounts));
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);

    return { ok: true, user: sessionUser };
  };

  const login = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const accounts = await readAccounts();

    const match = accounts.find(
      (acc) => acc.email === normalizedEmail && acc.password === password
    );

    if (!match) {
      return {
        ok: false,
        error: "Incorrect email or password. Please try again.",
      };
    }

    const sessionUser = { id: match.id, name: match.name, email: match.email };
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
    setUser(sessionUser);

    return { ok: true, user: sessionUser };
  };

  const logout = async () => {
    await AsyncStorage.removeItem(SESSION_KEY);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
