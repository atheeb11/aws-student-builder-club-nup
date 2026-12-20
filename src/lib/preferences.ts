// The site remains usable when the browser blocks local storage.
const temporary = new Map<string, string>();
export function readPreference(key: string) {
  if (temporary.has(key)) return temporary.get(key);
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function savePreference(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
    temporary.delete(key);
  } catch {
    temporary.set(key, value);
  }
}
