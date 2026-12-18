// Amazon Cognito session helper (swap sign-in call with aws-amplify when deployed)
const USER_KEY = "sss_auth_user";
const TOKEN_KEY = "sss_auth_token";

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

export function signOutLocal() {
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
}
