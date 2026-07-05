export const CACHE_CLIENT = 'CACHE_CLIENT';

export interface ICacheClient {
  get(key: string): Promise<string | null>;
  setex(key: string, ttlSeconds: number, value: string): Promise<void>;
  keys(pattern: string): Promise<string[]>;
  del(...keys: string[]): Promise<number>;
}
