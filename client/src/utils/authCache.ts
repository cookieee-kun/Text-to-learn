import { InMemoryCache, type ICache } from "@auth0/auth0-react";

// Let Auth0 manage expiry and logout. Restrict persistence to this tab and tenant.
export function createAuthCache(domain: string, clientId: string): ICache {
  const prefix = `ttl:auth:${domain}:${clientId}:`;
  let storage: Storage;
  try {
    storage = window.sessionStorage;
    storage.setItem(prefix, "check");
    storage.removeItem(prefix);
  } catch {
    return new InMemoryCache().enclosedCache;
  }
  return {
    set(key, entry) {
      storage.setItem(prefix + key, JSON.stringify(entry));
    },
    get<T>(key: string): T | undefined {
      const value = storage.getItem(prefix + key);
      if (value === null) return;
      try {
        return JSON.parse(value) as T;
      } catch {
        storage.removeItem(prefix + key);
        return;
      }
    },
    remove(key) {
      storage.removeItem(prefix + key);
    },
    allKeys() {
      return Object.keys(storage)
        .filter((key) => key.startsWith(prefix))
        .map((key) => key.slice(prefix.length));
    },
  };
}
