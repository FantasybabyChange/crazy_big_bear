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

export class WxStorageAdapter implements StorageAdapter {
  get(key: string): string | null {
    try {
      const v = wx.getStorageSync(key);
      return v || null;
    } catch (e) {
      console.warn('wx storage read failed', e);
      return null;
    }
  }

  set(key: string, value: string): void {
    try {
      wx.setStorageSync(key, value);
    } catch (e) {
      console.warn('wx storage write failed', e);
    }
  }
}

export function createStorage(): StorageAdapter {
  if (typeof wx !== 'undefined' && typeof wx.setStorageSync === 'function') {
    return new WxStorageAdapter();
  }
  return new LocalStorageAdapter();
}
