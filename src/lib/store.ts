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

/** Fails a storage call that takes too long, so a slow store can never hang a page. */
function timed<T>(p: Promise<T>, what: string, ms = 4000): Promise<T> {
  let t: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    t = setTimeout(() => reject(new Error(`Storage timed out: ${what}`)), ms);
  });
  return Promise.race([p, timeout]).finally(() => clearTimeout(t));
}

function blobsKV(name: string): KV {
  const raw = blobsKVRaw(name);
  return {
    getJSON: (key) => timed(raw.getJSON(key), `get ${name}/${key}`),
    setJSON: (key, value) => timed(raw.setJSON(key, value), `set ${name}/${key}`),
    getBytes: (key) => timed(raw.getBytes(key), `get ${name}/${key}`),
    setBytes: (key, data, type) => timed(raw.setBytes(key, data, type), `set ${name}/${key}`, 15000),
    list: (prefix) => timed(raw.list(prefix), `list ${name}/${prefix}`),
  };
}

function blobsKVRaw(name: string): KV {
  // Strong reads go to an uncached endpoint; only stats needs them (read, add one, write).
  const store = () => getStore(name === 'stats' ? { name, consistency: 'strong' } : { name });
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
