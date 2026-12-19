// Amazon Cognito + AWS Amplify Auth helper.
// Uses real Cognito when VITE_USER_POOL_ID and VITE_USER_POOL_CLIENT_ID are configured,
// and falls back seamlessly to local demo mode otherwise.
import { Amplify } from "aws-amplify";
import {
  confirmSignUp as amplifyConfirmSignUp,
  fetchAuthSession,
  signIn as amplifySignIn,
  signOut as amplifySignOut,
  signUp as amplifySignUp,
} from "aws-amplify/auth";

const USER_KEY = "sss_auth_user";
const TOKEN_KEY = "sss_auth_token";

const USER_POOL_ID = import.meta.env.VITE_USER_POOL_ID || "";
const USER_POOL_CLIENT_ID = import.meta.env.VITE_USER_POOL_CLIENT_ID || "";

export const isCognitoConfigured = Boolean(USER_POOL_ID && USER_POOL_CLIENT_ID);

if (isCognitoConfigured) {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: USER_POOL_ID,
        userPoolClientId: USER_POOL_CLIENT_ID,
        loginWith: { email: true },
      },
    },
  });
}

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

export function getAuthToken() {
  try {
    return localStorage.getItem(TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

export function setAuthSession({ user, idToken = "" }) {
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
  if (idToken) {
    localStorage.setItem(TOKEN_KEY, idToken);
  }
}

export function signInLocal(name, email) {
  const user = {
    name: name.trim(),
    email: email.trim(),
    id: email.trim().toLowerCase(),
  };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function signInWithCognito({ name, email, password }) {
  if (!isCognitoConfigured) {
    return { user: signInLocal(name || email.split("@")[0], email), mode: "local" };
  }
  await amplifySignIn({ username: email, password });
  const session = await fetchAuthSession();
  const idToken = session.tokens?.idToken?.toString() || "";
  const claims = session.tokens?.idToken?.payload || {};
  const user = {
    id: claims.sub || email,
    email: claims.email || email,
    name: name || claims.name || email.split("@")[0],
  };
  setAuthSession({ user, idToken });
  return { user, idToken, mode: "cognito" };
}

export async function registerWithCognito({ name, email, password }) {
  if (!isCognitoConfigured) {
    return {
      user: signInLocal(name, email),
      needsConfirmation: false,
      mode: "local",
    };
  }
  const result = await amplifySignUp({
    username: email,
    password,
    options: {
      userAttributes: { email, name },
    },
  });
  return {
    needsConfirmation: !result.isSignUpComplete,
    nextStep: result.nextStep,
    mode: "cognito",
  };
}

export async function confirmCognitoSignUp({ email, code }) {
  if (!isCognitoConfigured) return { confirmed: true, mode: "local" };
  await amplifyConfirmSignUp({ username: email, confirmationCode: code });
  return { confirmed: true, mode: "cognito" };
}

export async function signOut() {
  if (isCognitoConfigured) {
    try {
      await amplifySignOut();
    } catch {
      // Clear local session regardless
    }
  }
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export function signOutLocal() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
