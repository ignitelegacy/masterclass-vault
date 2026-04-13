'use client';
import { useEffect, useState } from 'react';

type Item = { id: string; title: string; host: string; link: string; description: string; tag: string|null; created_at: string };

export default function AdminPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin');
    const d = await r.json();
    setItems(d.items || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function act(id: string, action: 'approve' | 'reject') {
    await fetch('/api/admin', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    load();
  }

  return (
    <div className="container">
      <div className="eyebrow">Admin · Review Queue</div>
      <h1 className="display" style={{ fontSize: 48, marginBottom: 40 }}>Pending Submissions</h1>
      {loading && <p style={{ color: 'var(--muted)' }}>Loading…</p>}
      {!loading && items.length === 0 && <p style={{ color: 'var(--muted)', fontStyle: 'italic' }}>The queue is empty. ✨</p>}
      {items.map(m => (
        <div key={m.id} className="admin-card">
          <h3>{m.title}</h3>
          <div className="admin-meta">
            by {m.host} · {new Date(m.created_at).toLocaleString()} {m.tag && `· ${m.tag}`}
          </div>
          <p style={{ fontSize: 14, marginBottom: 8 }}>{m.description}</p>
          <a href={m.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--burgundy)', fontSize: 13, wordBreak: 'break-all' }}>{m.link}</a>
          <div className="admin-actions">
            <button className="btn btn-approve" onClick={() => act(m.id, 'approve')}>Approve</button>
            <button className="btn btn-reject" onClick={() => act(m.id, 'reject')}>Reject</button>
          </div>
        </div>
      ))}
    </div>
  );
}
