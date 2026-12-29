// Guarda los datos en este dispositivo (localStorage), sin servidor ni cuentas.
{
  window.ENTRENO_SOLO = true;
  const key = c => 'entreno.db.' + c, subs = [];
  const read = c => JSON.parse(localStorage.getItem(key(c)) || '{}');
  const snap = c => ({ docs: Object.entries(read(c)).map(([id, v]) => ({ id, data: () => v })), metadata: { fromCache: false } });
  const write = (c, change) => { const all = read(c); change(all); localStorage.setItem(key(c), JSON.stringify(all)); subs.forEach(([k, f]) => k === c && f(snap(c))); };
  const query = c => ({
    orderBy: () => query(c), limit: () => query(c),
    onSnapshot(next, error) { subs.push([c, next]); setTimeout(() => { try { next(snap(c)); } catch (e) { error?.(e); } }); },
  });
  const db = {
    collection: query,
    doc(path) { const [c, id] = path.split('/'); return { set: async v => write(c, a => { a[id] = v; }), delete: async () => write(c, a => { delete a[id]; }) }; },
  };
  window.claude = { use: async name => name === 'db' ? db : null };
  // Si está abierta en dos pestañas, se mantienen iguales
  addEventListener('storage', e => subs.forEach(([c, f]) => e.key === key(c) && f(snap(c))));
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js');
}
