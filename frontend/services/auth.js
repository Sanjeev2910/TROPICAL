// Amazon Cognito placeholder wrapper (swap with aws-amplify when deployed)
const USER_KEY = "sss_auth_user";

export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || "null");
  } catch {
    return null;
  }
}

export function signInLocal(name, email) {
  const user = { name, email, id: email.toLowerCase() };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export function signOutLocal() {
  localStorage.removeItem(USER_KEY);
}