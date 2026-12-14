export interface IKeyValueStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

export class SafeStorageAdapter implements IKeyValueStorage {
  private readonly memoryFallback = new Map<string, string>();

  public getItem(key: string): string | null {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key);
    }
    return this.memoryFallback.get(key) ?? null;
  }

  public setItem(key: string, value: string): void {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value);
      return;
    }
    this.memoryFallback.set(key, value);
  }
}
