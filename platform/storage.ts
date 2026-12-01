export interface StorageAdapter {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export class LocalStorageAdapter implements StorageAdapter {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn('storage read failed', e);
      return null;
    }
  }

  set(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn('storage write failed', e);
    }
  }
}
