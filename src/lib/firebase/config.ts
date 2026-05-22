export interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  appId: string;
  databaseURL?: string;
}

export const firebaseConfig: FirebaseEnvConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ?? "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "",
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL
};

export function hasFirebaseConfig(config = firebaseConfig) {
  return Boolean(
    config.apiKey && config.authDomain && config.projectId && config.appId
  );
}

export function hasRealtimeDatabaseConfig(config = firebaseConfig) {
  return hasFirebaseConfig(config) && Boolean(config.databaseURL);
}
