// Shared helper for the Supabase REST API (used by index.html and statistics.html)
let _config = null;

async function getConfig() {
  if (!_config) {
    const res = await fetch('config.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('Cannot load config.json');
    _config = await res.json();
  }
  return _config;
}

async function api(path, options = {}) {
  const cfg = await getConfig();
  const key = cfg.supabaseAnonKey;
  const headers = {
    apikey: key,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
    ...(options.headers || {})
  };
  // Legacy anon keys are JWTs (start with "eyJ"); new publishable keys are not.
  if (key.startsWith('eyJ')) headers.Authorization = 'Bearer ' + key;

  const res = await fetch(`${cfg.supabaseUrl}/rest/v1/${path}`, { ...options, headers });
  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`HTTP ${res.status}: ${detail}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
