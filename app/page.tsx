'use client';
import { useEffect, useState } from 'react';

type Masterclass = {
  id: string;
  title: string;
  host: string;
  host_location: string | null;
  link: string;
  description: string;
  whats_covered: string | null;
  ideal_audience: string | null;
  enagic_topics: string[] | null;
  call_to_action: string | null;
  duration: string | null;
  created_at: string;
};

const ENAGIC_OPTIONS = [
  "Doesn't touch on Enagic",
  'Explains Enagic products',
  'Explains Enagic business',
  'Goes over quad strategy',
];

const CTA_OPTIONS = [
  'Join Ignite Legacy',
  'Book in a call',
  'Reach out to whoever invited you',
  'Send a message below',
  'No CTA',
];

export default function Home() {
  const [items, setItems] = useState<Masterclass[]>([]);
  const [query, setQuery] = useState('');
  const [ctaFilter, setCtaFilter] = useState('');
  const [enagicFilter, setEnagicFilter] = useState('');
  const [submitOpen, setSubmitOpen] = useState(false);
  const [detail, setDetail] = useState<Masterclass | null>(null);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedEnagic, setSelectedEnagic] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/masterclasses').then(r => r.json()).then(d => { setItems(d.items || []); setLoading(false); });
  }, []);

  const filtered = items.filter(m => {
    const q = query.toLowerCase();
    const matchesSearch = !q ||
      m.title.toLowerCase().includes(q) ||
      m.host.toLowerCase().includes(q) ||
      (m.host_location || '').toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q) ||
      (m.whats_covered || '').toLowerCase().includes(q) ||
      (m.ideal_audience || '').toLowerCase().includes(q) ||
      (m.call_to_action || '').toLowerCase().includes(q);
    const matchesCta = !ctaFilter || m.call_to_action === ctaFilter;
    const matchesEnagic = !enagicFilter || (m.enagic_topics || []).includes(enagicFilter);
    return matchesSearch && matchesCta && matchesEnagic;
  });

  function toggleEnagicOption(opt: string) {
    setSelectedEnagic(prev => prev.includes(opt) ? prev.filter(o => o !== opt) : [...prev, opt]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get('title'),
      host: form.get('host'),
      host_location: form.get('host_location'),
      link: form.get('link'),
      description: form.get('description'),
      whats_covered: form.get('whats_covered'),
      ideal_audience: form.get('ideal_audience'),
      enagic_topics: selectedEnagic,
      call_to_action: form.get('call_to_action'),
      duration: form.get('duration'),
    };
    const res = await fetch('/api/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setToast('Submitted! Awaiting approval.');
      setSubmitOpen(false);
      setSelectedEnagic([]);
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
          <p className="subtitle">Browse a curated library of masterclasses from our leaders and community, or share one that you filmed.</p>
        </div>
        <button className="btn" onClick={() => setSubmitOpen(true)}>+ Share a Masterclass</button>
      </div>

      <div className="search-box">
        <span style={{ color: 'var(--muted)', fontSize: 18 }}>⌕</span>
        <input placeholder="Search masterclasses..." value={query} onChange={e => setQuery(e.target.value)} />
      </div>

      <div className="filters-bar">
        <div className="filter-select">
          <label>Call to Action</label>
          <select value={ctaFilter} onChange={e => setCtaFilter(e.target.value)}>
            <option value="">All</option>
            {CTA_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        </div>
        <div className="filter-select">
          <label>Enagic Topics</label>
          <select value={enagicFilter} onChange={e => setEnagicFilter(e.target.value)}>
            <option value="">All</option>
            {ENAGIC_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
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
              <div className="card-title">{m.title}</div>
              <div className="card-desc">"{m.description}"</div>
              {m.duration && (
                <div className="card-meta"><strong>Duration:</strong> {m.duration}</div>
              )}
              {m.ideal_audience && (
                <div className="card-meta"><strong>Audience:</strong> {m.ideal_audience}</div>
              )}
              {m.call_to_action && (
                <div className="card-meta"><strong>CTA:</strong> {m.call_to_action}</div>
              )}
              {m.enagic_topics && m.enagic_topics.length > 0 && (
                <div className="card-badges">
                  {m.enagic_topics.map(t => <span key={t} className="badge badge-enagic">{t}</span>)}
                </div>
              )}
              <div className="card-footer">
                <div className="avatar">{m.host.charAt(0).toUpperCase()}</div>
                <div className="card-host">
                  <div>{m.host}</div>
                  {m.host_location && <div className="card-host-loc">{m.host_location}</div>}
                </div>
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
            <p className="sub">by {detail.host}{detail.host_location ? ` · ${detail.host_location}` : ''}</p>

            <div className="detail-section italic">
              <div className="label">Description</div>
              <div className="value">"{detail.description}"</div>
            </div>

            {detail.duration && (
              <div className="detail-section">
                <div className="label">Duration</div>
                <div className="value">{detail.duration}</div>
              </div>
            )}

            {detail.whats_covered && (
              <div className="detail-section">
                <div className="label">What's Covered</div>
                <div className="value">{detail.whats_covered}</div>
              </div>
            )}

            {detail.ideal_audience && (
              <div className="detail-section">
                <div className="label">Audience</div>
                <div className="value">{detail.ideal_audience}</div>
              </div>
            )}

            {detail.enagic_topics && detail.enagic_topics.length > 0 && (
              <div className="detail-section">
                <div className="label">Enagic Topics</div>
                <div className="value">{detail.enagic_topics.join(' · ')}</div>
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
              <a className="btn" href={detail.link} target="_blank" rel="noopener noreferrer">Open Link</a>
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
              <div className="field">
                <label>Host Location</label>
                <input name="host_location" placeholder="e.g. Austin, TX or Bali, Indonesia" />
              </div>
              <div className="field"><label>Link</label><input name="link" type="url" required placeholder="https://..." /></div>
              <div className="field">
                <label>Duration</label>
                <input name="duration" placeholder="e.g. 45 minutes, 1 hour 20 min" />
              </div>
              <div className="field">
                <label>Short Description</label>
                <textarea name="description" required />
                <div className="hint">A quick hook — what's the one-liner?</div>
              </div>
              <div className="field">
                <label>What's Covered</label>
                <textarea name="whats_covered" placeholder="e.g. The 3 pillars are: mindset, strategy, action" />
              </div>
              <div className="field">
                <label>Ideal Audience</label>
                <input name="ideal_audience" placeholder="e.g. moms, travelers, general" />
              </div>
              <div className="field">
                <label>Enagic Topics (select all that apply)</label>
                <div className="chip-row" style={{ marginTop: 6 }}>
                  {ENAGIC_OPTIONS.map(opt => (
                    <button
                      type="button"
                      key={opt}
                      className={`chip ${selectedEnagic.includes(opt) ? 'active' : ''}`}
                      onClick={() => toggleEnagicOption(opt)}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field">
                <label>Call to Action</label>
                <select name="call_to_action" defaultValue="">
                  <option value="">— Select —</option>
                  {CTA_OPTIONS.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                </select>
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
