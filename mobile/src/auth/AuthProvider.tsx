import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as SecureStore from "expo-secure-store";
import * as authApi from "../api/auth";
import { ApiError, setAuthToken, setUnauthorizedHandler } from "../api/client";

const TOKEN_KEY = "auth_token";

type AuthState =
  | { status: "loading" } // checking for a saved session at startup
  | { status: "signedOut" }
  | { status: "signedIn"; user: authApi.User };

type AuthContextValue = {
  state: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  // Forget the session on this phone
  const clearSession = useCallback(async () => {
    setAuthToken(null);
    await SecureStore.deleteItemAsync(TOKEN_KEY);
    setState({ status: "signedOut" });
  }, []);

  // On app start: is there a saved token, and is it still valid?
  useEffect(() => {
    setUnauthorizedHandler(() => void clearSession());

    (async () => {
      const token = await SecureStore.getItemAsync(TOKEN_KEY);
      if (!token) {
        setState({ status: "signedOut" });
        return;
      }
      setAuthToken(token);
      try {
        const { user } = await authApi.getMe();
        setState({ status: "signedIn", user });
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          await clearSession(); // token expired or logged out elsewhere
        } else {
          // Offline or server down: keep the technician logged in
          setState({
            status: "signedIn",
            user: { email: "", name: "Technician" },
          });
        }
      }
    })();

    return () => setUnauthorizedHandler(null);
  }, [clearSession]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { token, user } = await authApi.login(email, password);
    await SecureStore.setItemAsync(TOKEN_KEY, token);
    setAuthToken(token);
    setState({ status: "signedIn", user });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout(); // tell the server to delete the session
    } catch {
      // Even if the server can't be reached, log out on this phone
    }
    await clearSession();
  }, [clearSession]);

  const value = useMemo(
    () => ({ state, signIn, signOut }),
    [state, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside <AuthProvider>");
  return context;
}
