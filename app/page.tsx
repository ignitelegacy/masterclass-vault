'use client';
import { useEffect, useState } from 'react';

type Masterclass = {
  id: string;
  title: string;
  host: string;
  link: string;
  description: string;
  whats_covered: string | null;
  ideal_audience: string | null;
  enagic_depth: string | null;
  call_to_action: string | null;
  created_at: string;
};

const ENAGIC_LEVELS = [
  "Doesn't touch Enagic",
  'Mentions briefly',
  'Explains products',
  'Explains comp plan',
  'Full Enagic pitch',
];

export default function Home() {
  const [items, setItems] = useState<Masterclass[]>([]);
  const [query, setQuery] = useState('');
  const [audienceFilter, setAudienceFilter] = useState('');
  const [enagicFilter, setEnagicFilter] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [detail, setDetail] = useState<Masterclass | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/masterclasses').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); });
  }, []);

  // Build audience filter options from existing data
  const audienceOptions = Array.from(new Set(
    items.map(i => (i.ideal_audience || '').toLowerCase().trim()).filter(Boolean)
  )).sort();

  const filtered = items.filter(m => {
    const q = query.toLowerCase();
    const matchesSearch = !q ||
      m.title.toLowerCase().includes(q) ||
      m.host.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      (m.whats_covered || '').toLowerCase().includes(q) ||
      (m.ideal_audience || '').toLowerCase().includes(q) ||
      (m.call_to_action || '').toLowerCase().includes(q);
    const matchesAudience = !audienceFilter ||
      (m.ideal_audience || '').toLowerCase().trim() === audienceFilter;
    const matchesEnagic = !enagicFilter || m.enagic_depth === enagicFilter;
    return matchesSearch && matchesAudience && matchesEnagic;
  });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get('title'),
      host: form.get('host'),
      link: form.get('link'),
      description: form.get('description'),
      whats_covered: form.get('whats_covered'),
      ideal_audience: form.get('ideal_audience'),
      enagic_depth: form.get('enagic_depth'),
      call_to_action: form.get('call_to_action'),
    };
    const res = await fetch('/api/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setToast('Submitted! Awaiting approval.');
      setSubmitOpen(false);
      setTimeout(() => setToast(''), 3500);
    } else {
      setToast('Something went wrong.');
      setTimeout(() => setToast(''), 3500);
    }
  }

  async function copyLink(link: string) {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setToast('Copy failed');
      setTimeout(() => setToast(''), 2000);
    }
  }

  return (
    <div className="container">
      <div className="header-row">
        <div>
          <div className="eyebrow">The Masterclass Vault</div>
          <h1 className="display">Real Wisdom,<br/>Real Transformation</h1>
          <p className="subtitle">Browse a curated library of masterclasses from our community, or share one that changed you.</p>
        </div>
        <button className="btn" onClick={() => setSubmitOpen(true)}>+ Share a Masterclass</button>
      </div>

      <div className="search-box">
        <span style={{ color: 'var(--muted)', fontSize: 18 }}>⌕</span>
        <input placeholder="Search masterclasses..." value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      {audienceOptions.length > 0 && (
        <div className="filter-group">
          <div className="filter-label">Ideal Audience</div>
          <div className="chip-row">
            <button className={`chip ${!audienceFilter ? 'active' : ''}`} onClick={() => setAudienceFilter('')}>All</button>
            {audienceOptions.map(opt => (
              <button key={opt} className={`chip ${audienceFilter === opt ? 'active' : ''}`} onClick={() => setAudienceFilter(opt)}>
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="filter-group">
        <div className="filter-label">Enagic Depth</div>
        <div className="chip-row">
          <button className={`chip ${!enagicFilter ? 'active' : ''}`} onClick={() => setEnagicFilter('')}>All</button>
          {ENAGIC_LEVELS.map(lvl => (
            <button key={lvl} className={`chip ${enagicFilter === lvl ? 'active' : ''}`} onClick={() => setEnagicFilter(lvl)}>
              {lvl}
            </button>
          ))}
        </div>
      </div>

      <div className="count">
        {loading ? 'Loading…' : `${filtered.length} ${filtered.length === 1 ? 'masterclass' : 'masterclasses'} found`}
      </div>

      {!loading && filtered.length === 0 && (
        <div className="empty">No masterclasses match your filters.</div>
      )}

      <div className="grid">
        {filtered.map(m => (
          <div key={m.id} className="card" onClick={() => setDetail(m)}>
            <div className="card-body">
              <div className="card-badges">
                {m.ideal_audience && <span className="badge badge-audience">{m.ideal_audience}</span>}
                {m.enagic_depth && <span className="badge badge-enagic">{m.enagic_depth}</span>}
              </div>
              <div className="card-title">{m.title}</div>
              <div className="card-desc">"{m.description}"</div>
              <div className="card-footer">
                <div className="avatar">{m.host.charAt(0).toUpperCase()}</div>
                <span>{m.host}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detail modal */}
      {detail && (
        <div className="modal-overlay" onClick={() => setDetail(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>{detail.title}</h2>
            <p className="sub">by {detail.host}</p>

            <div className="detail-section italic">
              <div className="label">Description</div>
              <div className="value">"{detail.description}"</div>
            </div>

            {detail.whats_covered && (
              <div className="detail-section">
                <div className="label">What's Covered</div>
                <div className="value">{detail.whats_covered}</div>
              </div>
            )}

            {detail.ideal_audience && (
              <div className="detail-section">
                <div className="label">Ideal Audience</div>
                <div className="value">{detail.ideal_audience}</div>
              </div>
            )}

            {detail.enagic_depth && (
              <div className="detail-section">
                <div className="label">Enagic Depth</div>
                <div className="value">{detail.enagic_depth}</div>
              </div>
            )}

            {detail.call_to_action && (
              <div className="detail-section">
                <div className="label">Call to Action</div>
                <div className="value">{detail.call_to_action}</div>
              </div>
            )}

            <div className="detail-section">
              <div className="label">Link</div>
              <div className="link-box">
                <code>{detail.link}</code>
                <button className={`copy-btn ${copied ? 'copied' : ''}`} onClick={() => copyLink(detail.link)}>
                  {copied ? '✓ Copied' : 'Copy'}
                </button>
              </div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setDetail(null)}>Close</button>
              <a className="btn" href={detail.link} target="_blank" rel="noopener noreferrer">Open Link ↗</a>
            </div>
          </div>
        </div>
      )}

      {/* Submit modal */}
      {submitOpen && (
        <div className="modal-overlay" onClick={() => setSubmitOpen(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h2>Share a Masterclass</h2>
            <p className="sub">Submissions are reviewed before appearing in the vault.</p>
            <form onSubmit={handleSubmit}>
              <div className="field"><label>Title</label><input name="title" required /></div>
              <div className="field"><label>Host Name</label><input name="host" required /></div>
              <div className="field"><label>Link</label><input name="link" type="url" required placeholder="https://..." /></div>
              <div className="field">
                <label>Short Description</label>
                <textarea name="description" required />
                <div className="hint">A quick hook — what's the one-liner?</div>
              </div>
              <div className="field">
                <label>What's Covered</label>
                <textarea name="whats_covered" placeholder="e.g. The 3 pillars are: mindset, strategy, action" />
                <div className="hint">The main points, pillars, or takeaways.</div>
              </div>
              <div className="field">
                <label>Ideal Audience</label>
                <input name="ideal_audience" placeholder="e.g. moms, travelers, general, couples" />
              </div>
              <div className="field">
                <label>Enagic Depth</label>
                <select name="enagic_depth" defaultValue="">
                  <option value="">— Select —</option>
                  {ENAGIC_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="field">
                <label>Call to Action</label>
                <input name="call_to_action" placeholder="e.g. Join Ignite Legacy, Book a call" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setSubmitOpen(false)}>Cancel</button>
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
