import 'server-only';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { getStore } from '@netlify/blobs';

/**
 * A tiny key-value store. On Netlify it uses Netlify Blobs; anywhere else
 * (local `next dev`, tests) it falls back to files under ./.data so the site
 * runs without any setup.
 */
export interface KV {
  getJSON<T>(key: string): Promise<T | null>;
  setJSON(key: string, value: unknown): Promise<void>;
  getBytes(key: string): Promise<{ data: ArrayBuffer; type: string } | null>;
  setBytes(key: string, data: ArrayBuffer, type: string): Promise<void>;
  list(prefix: string): Promise<string[]>;
}

const onNetlify = () => Boolean(process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext);

function blobsKV(name: string): KV {
  const store = () => getStore({ name, consistency: 'strong' });
  return {
    async getJSON<T>(key: string) {
      return ((await store().get(key, { type: 'json' })) as T | null) ?? null;
    },
    async setJSON(key, value) {
      await store().setJSON(key, value);
    },
    async getBytes(key) {
      const r = await store().getWithMetadata(key, { type: 'arrayBuffer' });
      if (!r) return null;
      return { data: r.data as ArrayBuffer, type: String((r.metadata as { type?: string }).type || 'application/octet-stream') };
    },
    async setBytes(key, data, type) {
      await store().set(key, data, { metadata: { type } });
    },
    async list(prefix) {
      const { blobs } = await store().list({ prefix });
      return blobs.map((b) => b.key);
    },
  };
}

function fileKV(name: string): KV {
  const root = path.join(process.cwd(), '.data', name);
  const file = (key: string) => path.join(root, encodeURIComponent(key));
  return {
    async getJSON<T>(key: string) {
      try {
        return JSON.parse(await fs.readFile(file(key), 'utf8')) as T;
      } catch {
        return null;
      }
    },
    async setJSON(key, value) {
      await fs.mkdir(root, { recursive: true });
      await fs.writeFile(file(key), JSON.stringify(value));
    },
    async getBytes(key) {
      try {
        const buf = await fs.readFile(file(key));
        const type = await fs.readFile(file(key) + '.type', 'utf8').catch(() => 'application/octet-stream');
        return { data: buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer, type };
      } catch {
        return null;
      }
    },
    async setBytes(key, data, type) {
      await fs.mkdir(root, { recursive: true });
      await fs.writeFile(file(key), Buffer.from(data));
      await fs.writeFile(file(key) + '.type', type);
    },
    async list(prefix) {
      try {
        return (await fs.readdir(root)).map(decodeURIComponent).filter((k) => k.startsWith(prefix) && !k.endsWith('.type'));
      } catch {
        return [];
      }
    },
  };
}

export const kv = (name: 'site' | 'media' | 'stats'): KV => (onNetlify() ? blobsKV(name) : fileKV(name));
