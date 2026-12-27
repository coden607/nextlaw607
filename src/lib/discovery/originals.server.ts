import { createHash, createHmac } from 'node:crypto';
type Config = { endpoint: URL; bucket: string; access: string; secret: string };
function config(): Config | null {
  const endpoint = process.env.R2_ENDPOINT?.trim(); const bucket = process.env.R2_BUCKET?.trim();
  const access = process.env.R2_ACCESS_KEY_ID?.trim(); const secret = process.env.R2_SECRET_ACCESS_KEY?.trim();
  if (!endpoint || !bucket || !access || !secret) return null;
  const url = new URL(endpoint);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('R2_ENDPOINT must be credential-free HTTPS.');
  return { endpoint: url, bucket, access, secret };
}
const hash = (v: string | Buffer) => createHash('sha256').update(v).digest('hex');
const mac = (k: Buffer | string, v: string) => createHmac('sha256', k).update(v).digest();
function signingKey(secret: string, date: string): Buffer { return mac(mac(mac(mac('AWS4' + secret, date), 'auto'), 's3'), 'aws4_request'); }
function stamp() { const full = new Date().toISOString().replace(/[:-]|\.\d{3}/g, ''); return { date: full.slice(0,8), full }; }
function enc(v: string) { return encodeURIComponent(v).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()); }
function objectUrl(c: Config, key: string): URL { const u = new URL(c.endpoint); u.pathname = '/' + enc(c.bucket) + '/' + key.split('/').map(enc).join('/'); u.search = ''; return u; }
export async function archiveOriginal(input: { userId: string; setId: string; fileId: string; bytes: Buffer; mimeType: string }): Promise<{ status: 'stored' | 'not_configured'; key: string | null; sha256: string }> {
  const digest = hash(input.bytes); const c = config(); if (!c) return { status: 'not_configured', key: null, sha256: digest };
  for (const id of [input.userId, input.setId, input.fileId]) if (!/^[A-Za-z0-9_-]{1,200}$/.test(id)) throw new Error('Invalid evidence storage identity.');
  const key = 'nextlaw607/' + input.userId + '/' + input.setId + '/' + input.fileId + '/original'; const url = objectUrl(c, key); const t = stamp();
  const headers: Record<string,string> = { 'content-type': input.mimeType || 'application/octet-stream', host: url.host, 'x-amz-content-sha256': digest, 'x-amz-date': t.full };
  const signed = Object.keys(headers).sort().join(';'); const canonicalHeaders = Object.entries(headers).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => k + ':' + v.trim() + '\n').join('');
  const canonical = ['PUT',url.pathname,'',canonicalHeaders,signed,digest].join('\n'); const scope = t.date + '/auto/s3/aws4_request';
  const toSign = ['AWS4-HMAC-SHA256',t.full,scope,hash(canonical)].join('\n'); const signature = createHmac('sha256',signingKey(c.secret,t.date)).update(toSign).digest('hex');
  const authorization = 'AWS4-HMAC-SHA256 Credential=' + c.access + '/' + scope + ', SignedHeaders=' + signed + ', Signature=' + signature;
  const response = await fetch(url,{method:'PUT',headers:{...headers,authorization},body:new Uint8Array(input.bytes)});
  if (!response.ok) throw new Error('Private original storage failed (HTTP ' + response.status + ').'); return {status:'stored',key,sha256:digest};
}
export async function presignOriginalGet(key: string, expires = 300): Promise<string> {
  const c = config(); if (!c) throw new Error('Original-file storage is not configured.');
  if (!key.startsWith('nextlaw607/') || key.includes('..')) throw new Error('Invalid original object key.');
  const url = objectUrl(c,key); const t = stamp(); const scope = t.date + '/auto/s3/aws4_request';
  const params: Record<string,string> = {'X-Amz-Algorithm':'AWS4-HMAC-SHA256','X-Amz-Credential':c.access + '/' + scope,'X-Amz-Date':t.full,'X-Amz-Expires':String(expires),'X-Amz-SignedHeaders':'host'};
  const query = Object.entries(params).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => enc(k) + '=' + enc(v)).join('&');
  const canonical = ['GET',url.pathname,query,'host:' + url.host + '\n','host','UNSIGNED-PAYLOAD'].join('\n');
  const toSign = ['AWS4-HMAC-SHA256',t.full,scope,hash(canonical)].join('\n'); const sig = createHmac('sha256',signingKey(c.secret,t.date)).update(toSign).digest('hex');
  url.search = query + '&X-Amz-Signature=' + sig; return url.toString();
}
export async function deleteOriginal(key: string): Promise<void> {
  const c = config(); if (!c) throw new Error('Original-file storage is not configured.');
  if (!key.startsWith('nextlaw607/') || key.includes('..')) throw new Error('Invalid original object key.');
  const url = objectUrl(c, key); const t = stamp(); const emptyHash = hash(Buffer.alloc(0));
  const headers: Record<string,string> = { host: url.host, 'x-amz-content-sha256': emptyHash, 'x-amz-date': t.full };
  const signed = Object.keys(headers).sort().join(';');
  const canonicalHeaders = Object.entries(headers).sort(([a],[b]) => a.localeCompare(b)).map(([k,v]) => k + ':' + v.trim() + '\n').join('');
  const canonical = ['DELETE', url.pathname, '', canonicalHeaders, signed, emptyHash].join('\n');
  const scope = t.date + '/auto/s3/aws4_request';
  const toSign = ['AWS4-HMAC-SHA256', t.full, scope, hash(canonical)].join('\n');
  const signature = createHmac('sha256', signingKey(c.secret, t.date)).update(toSign).digest('hex');
  const authorization = 'AWS4-HMAC-SHA256 Credential=' + c.access + '/' + scope + ', SignedHeaders=' + signed + ', Signature=' + signature;
  const response = await fetch(url, { method: 'DELETE', headers: { ...headers, authorization } });
  if (!response.ok && response.status !== 404) throw new Error('Private original deletion failed (HTTP ' + response.status + ').');
}
