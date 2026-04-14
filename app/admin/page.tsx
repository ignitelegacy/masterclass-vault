'use client';
import { useEffect, useState } from 'react';

type Item = {
  id: string; title: string; host: string; host_location: string | null;
  link: string; description: string;
  whats_covered: string | null; ideal_audience: string | null;
  enagic_topics: string[] | null; call_to_action: string | null;
  duration: string | null; created_at: string;
};

export default function AdminPage() {
  const [pending, setPending] = useState<Item[]>([]);
  const [approved, setApproved] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const r = await fetch('/api/admin');
    const d = await r.json();
    setPending(d.pending || []);
    setApproved(d.approved || []);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function act(id: string, action: 'approve' | 'reject' | 'delete') {
    if (action === 'delete' && !confirm('Permanently delete this masterclass?')) return;
    await fetch('/api/admin', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, action }),
    });
    load();
  }

  function renderCard(m: Item, isApproved: boolean) {
    return (
      <div key={m.id} className="admin-card">
        <h3>{m.title}</h3>
        <div className="admin-meta">by {m.host}{m.host_location ? ` · ${m.host_location}` : ''} · {new Date(m.created_at).toLocaleString()}</div>
        {m.duration && <div className="admin-section"><strong>Duration</strong>{m.duration}</div>}
        <div className="admin-section"><strong>Description</strong>{m.description}</div>
        {m.whats_covered && <div className="admin-section"><strong>What's Covered</strong>{m.whats_covered}</div>}
        {m.ideal_audience && <div className="admin-section"><strong>Audience</strong>{m.ideal_audience}</div>}
        {m.enagic_topics && m.enagic_topics.length > 0 && (
          <div className="admin-section"><strong>Enagic Topics</strong>{m.enagic_topics.join(' · ')}</div>
        )}
        {m.call_to_action && <div className="admin-section"><strong>Call to Action</strong>{m.call_to_action}</div>}
        <div className="admin-section"><strong>Link</strong>
          <a href={m.link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--burgundy)', wordBreak: 'break-all' }}>{m.link}</a>
        </div>
        <div className="admin-actions">
          {!isApproved && <button className="btn btn-sm btn-approve" onClick={() => act(m.id, 'approve')}>Approve</button>}
          {!isApproved && <button className="btn btn-sm btn-reject" onClick={() => act(m.id, 'reject')}>Reject</button>}
          {isApproved && <button className="btn btn-sm btn-delete" onClick={() => act(m.id, 'delete')}>Delete</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="eyebrow">Admin · Review Queue</div>
      <h1 className="display" style={{ fontSize: 48, marginBottom: 30 }}>Masterclass Vault Admin</h1>
      {loading && <p style={{ color: 'var(--muted)' }}>Loading…</p>}
      {!loading && (
        <>
          <h2 className="admin-section-title">Pending ({pending.length})</h2>
          {pending.length === 0 && <p style={{ color: 'var(--muted)', fontStyle: 'italic' }}>No pending submissions. ✨</p>}
          {pending.map(m => renderCard(m, false))}

          <h2 className="admin-section-title">Approved ({approved.length})</h2>
          {approved.length === 0 && <p style={{ color: 'var(--muted)', fontStyle: 'italic' }}>None yet.</p>}
          {approved.map(m => renderCard(m, true))}
        </>
      )}
    </div>
  );
}
