
const ARCHIVE_PREFIX = "/\u65e7\u535a\u5ba2\u8bb0\u5f55";
const INTERNAL_PREFIX = "/\u65e7\u535a\u5ba2\u8bb0\u5f55/secure-archive";
const KEY_STORAGE_KEY = 'archive-key-bytes-v1';
const encoder = new TextEncoder();
const decoder = new TextDecoder();
const assetBlobCache = new Map();
const cssTokenPattern = /archive-enc:[^"')\s]+/g;

function rootAttr(name) {
  return document.documentElement.getAttribute(name) || '';
}

function isShellDocument() {
  return rootAttr('data-archive-shell') === 'true';
}

function isDecryptedDocument() {
  return rootAttr('data-archive-decrypted') === 'true';
}

function setStatus(message, tone = 'neutral') {
  const statusEl = document.getElementById('archive-status');
  if (!statusEl) return;
  statusEl.textContent = message;
  statusEl.dataset.tone = tone;
}

function whenReady(task, onError) {
  const run = () => task().catch(onError);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run, { once: true });
  } else {
    run();
  }
}

function base64ToBytes(value) {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function bytesToBase64(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function getStoredKeyBytes() {
  try {
    const value = localStorage.getItem(KEY_STORAGE_KEY);
    return value ? base64ToBytes(value) : null;
  } catch (error) {
    console.warn('[archive-runtime] failed to read saved key', error);
    return null;
  }
}

function storeKeyBytes(bytes) {
  try {
    localStorage.setItem(KEY_STORAGE_KEY, bytesToBase64(bytes));
  } catch (error) {
    console.warn('[archive-runtime] failed to persist key', error);
  }
}

function clearStoredKey() {
  try {
    localStorage.removeItem(KEY_STORAGE_KEY);
  } catch (error) {
    console.warn('[archive-runtime] failed to clear key', error);
  }
}

async function importArchiveKey(keyBytes) {
  return crypto.subtle.importKey('raw', keyBytes, 'AES-GCM', false, ['decrypt']);
}

async function deriveKeyBytes(password) {
  const material = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: base64ToBytes(rootAttr('data-archive-salt')),
      iterations: Number(rootAttr('data-archive-iterations') || '0'),
      hash: rootAttr('data-archive-hash') || 'SHA-256'
    },
    material,
    Number(rootAttr('data-archive-key-bits') || '256')
  );
  return new Uint8Array(bits);
}

async function decryptPayload(url, key) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`无法读取密文文件：${url}`);
  }
  const packed = new Uint8Array(await response.arrayBuffer());
  const nonce = packed.slice(0, 12);
  const encrypted = packed.slice(12);
  const plaintext = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce }, key, encrypted);
  return new Uint8Array(plaintext);
}

async function renderCurrentShell(keyBytes) {
  const key = await importArchiveKey(keyBytes);
  const htmlBytes = await decryptPayload(rootAttr('data-archive-payload'), key);
  storeKeyBytes(keyBytes);
  document.open();
  document.write(decoder.decode(htmlBytes));
  document.close();
}

async function tryAutoUnlock() {
  const storedKey = getStoredKeyBytes();
  if (!storedKey) {
    return false;
  }
  try {
    setStatus('检测到本地已保存的访问密钥，正在直接解密当前页面…', 'success');
    await renderCurrentShell(storedKey);
    return true;
  } catch (error) {
    console.warn('[archive-runtime] saved key invalid, clearing', error);
    clearStoredKey();
    return false;
  }
}

async function handleUnlock(event) {
  event.preventDefault();
  const passwordInput = document.getElementById('archive-password');
  const submitButton = document.getElementById('archive-submit');
  if (!passwordInput || !submitButton) {
    return;
  }
  const password = passwordInput.value;
  if (!password) {
    setStatus('请输入访问密码。', 'danger');
    return;
  }
  submitButton.disabled = true;
  setStatus('正在解密当前页面…');
  try {
    const keyBytes = await deriveKeyBytes(password);
    await renderCurrentShell(keyBytes);
  } catch (error) {
    console.error('[archive-runtime] unlock failed', error);
    setStatus(error.message || '密码错误，或当前页面密文已损坏。', 'danger');
  } finally {
    submitButton.disabled = false;
  }
}

function handleClear() {
  clearStoredKey();
  setStatus('已清除浏览器中保存的解密密钥。', 'success');
}

async function resolveEncryptedAsset(rawValue, key) {
  const targetUrl = new URL(rawValue, window.location.href).toString();
  if (assetBlobCache.has(targetUrl)) {
    return assetBlobCache.get(targetUrl);
  }
  const parsed = new URL(targetUrl);
  const mimeType = parsed.searchParams.get('mime') || 'application/octet-stream';
  const bytes = await decryptPayload(targetUrl, key);
  const blobUrl = URL.createObjectURL(new Blob([bytes], { type: mimeType }));
  assetBlobCache.set(targetUrl, blobUrl);
  return blobUrl;
}

async function resolveSrcset(value, key) {
  const rewritten = [];
  for (const part of value.split(',')) {
    const item = part.trim();
    if (!item) continue;
    const firstSpace = item.indexOf(' ');
    if (firstSpace === -1) {
      rewritten.push(await resolveEncryptedAsset(item, key));
      continue;
    }
    const url = item.slice(0, firstSpace);
    const descriptor = item.slice(firstSpace + 1).trim();
    rewritten.push(`${await resolveEncryptedAsset(url, key)} ${descriptor}`);
  }
  return rewritten.join(', ');
}

async function hydrateEncodedAttributes(key) {
  const elements = Array.from(document.querySelectorAll('*'));
  for (const element of elements) {
    for (const attr of Array.from(element.attributes)) {
      if (!attr.name.startsWith('data-enc-')) {
        continue;
      }
      const actualAttr = attr.name.slice('data-enc-'.length);
      try {
        if (actualAttr === 'srcset') {
          const srcset = await resolveSrcset(attr.value, key);
          if (srcset) {
            element.setAttribute('srcset', srcset);
          }
        } else {
          element.setAttribute(actualAttr, await resolveEncryptedAsset(attr.value, key));
        }
      } catch (error) {
        console.error(`[archive-runtime] failed to hydrate ${actualAttr}`, error);
      }
      element.removeAttribute(attr.name);
    }
  }
}

async function replaceCssTokens(text, key) {
  if (!text || !text.includes('archive-enc:')) {
    return text;
  }
  const uniqueTokens = Array.from(new Set(text.match(cssTokenPattern) || []));
  let rewritten = text;
  for (const token of uniqueTokens) {
    rewritten = rewritten.split(token).join(await resolveEncryptedAsset(token.slice('archive-enc:'.length), key));
  }
  return rewritten;
}

async function hydrateEncodedStyles(key) {
  for (const element of Array.from(document.querySelectorAll('[style]'))) {
    const original = element.getAttribute('style') || '';
    const rewritten = await replaceCssTokens(original, key);
    if (rewritten !== original) {
      element.setAttribute('style', rewritten);
    }
  }
  for (const styleEl of Array.from(document.querySelectorAll('style'))) {
    const original = styleEl.textContent || '';
    const rewritten = await replaceCssTokens(original, key);
    if (rewritten != original) {
      styleEl.textContent = rewritten;
    }
  }
}

async function initShellDocument() {
  const form = document.getElementById('archive-form');
  const clearButton = document.getElementById('archive-clear');
  if (form) {
    form.addEventListener('submit', handleUnlock);
  }
  if (clearButton) {
    clearButton.addEventListener('click', handleClear);
  }
  setStatus('正在检查浏览器中是否已有可用密钥…');
  const autoUnlocked = await tryAutoUnlock();
  if (!autoUnlocked) {
    setStatus('请输入密码后解密当前页面。浏览器成功解密一次后，会自动记住这个归档的密钥。');
  }
}

async function initDecryptedDocument() {
  const storedKey = getStoredKeyBytes();
  if (!storedKey) {
    console.warn('[archive-runtime] no saved key found for decrypted document');
    return;
  }
  const key = await importArchiveKey(storedKey);
  await hydrateEncodedAttributes(key);
  await hydrateEncodedStyles(key);
}

if (isShellDocument()) {
  whenReady(initShellDocument, (error) => {
    console.error('[archive-runtime] shell bootstrap failed', error);
    setStatus(error.message || '当前页面解密初始化失败。', 'danger');
  });
} else if (isDecryptedDocument()) {
  whenReady(initDecryptedDocument, (error) => {
    console.error('[archive-runtime] decrypted page bootstrap failed', error);
  });
}
