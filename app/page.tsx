'use client';
import { useEffect, useState } from 'react';

type Masterclass = { id: string; title: string; host: string; link: string; description: string; created_at: string };

export default function Home() {
  const [items, setItems] = useState<Masterclass[]>([]);
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/masterclasses').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); });
  }, []);

  const filtered = items.filter(m => {
    const q = query.toLowerCase();
    return !q || m.title.toLowerCase().includes(q) || m.host.toLowerCase().includes(q) || m.description.toLowerCase().includes(q);
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = { title: form.get('title'), host: form.get('host'), link: form.get('link'), description: form.get('description') };
    const res = await fetch('/api/submit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) { setToast('Submitted! Awaiting approval.'); setModalOpen(false); setTimeout(() => setToast(''), 3500); }
    else { setToast('Something went wrong.'); setTimeout(() => setToast(''), 3500); }
  }

  return (
    <div className="container">
      <div className="header-row">
        <div>
          <div className="eyebrow">The Masterclass Vault</div>
          <h1 className="display">Real Wisdom,<br/>Real Transformation</h1>
          <p className="subtitle">Browse a curated library of masterclasses from our community, or share one that changed you.</p>
        </div>
        <button className="btn" onClick={() => setModalOpen(true)}>+ Share a Masterclass</button>
      </div>
      <div className="search-box">
        <span style={{ color: 'var(--muted)', fontSize: 18 }}>⌕</span>
        <input placeholder="Search masterclasses..." value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      <div className="count">{loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'masterclass' : 'masterclasses'} found`}</div>
      {!loading && filtered.length === 0 && <div className="empty">No masterclasses yet. Be the first to share one.</div>}
      <div className="grid">
        {filtered.map(m => (
          <a key={m.id} href={m.link} target="_blank" rel="noopener noreferrer" className="card">
            <div className="card-body">
              <div className="card-title">{m.title}</div>
              <div className="card-desc">"{m.description}"</div>
              <div className="card-footer">
                <div className="avatar">{m.host.charAt(0).toUpperCase()}</div>
                <span>{m.host}</span>
              </div>
            </div>
          </a>
        ))}
      </div>
      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Share a Masterclass</h2>
            <p className="sub">Submissions are reviewed before appearing in the vault.</p>
            <form onSubmit={handleSubmit}>
              <div className="field"><label>Title</label><input name="title" required /></div>
              <div className="field"><label>Host Name</label><input name="host" required /></div>
              <div className="field"><label>Link</label><input name="link" type="url" required placeholder="https://..." /></div>
              <div className="field"><label>Description</label><textarea name="description" required /></div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn">Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
