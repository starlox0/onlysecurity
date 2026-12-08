import React, {useMemo, useState} from 'react';
import {CHAINS, CATEGORIES, IMPACTS, ROLE_LABEL} from './data';
import sharedStyles from '../CveRadar/styles.module.css';
import styles from './styles.module.css';

const CATEGORY_LABEL = CATEGORIES.reduce((acc, c) => {
  acc[c.key] = c.label;
  return acc;
}, {});

const KIND_TABS = [
  {key: 'ALL', label: 'All chains'},
  {key: 'incident', label: 'Real incidents'},
  {key: 'pattern', label: 'Bug bounty patterns'},
];

// The visual signature of the library: each chain is drawn as a row of
// linked nodes. The scissors marks the link where a defender gets the most
// leverage, so you can read "how it works" and "where to stop it" at a glance.
function ChainStrip({chain}) {
  return (
    <ol className={styles.strip} aria-label={`Attack chain with ${chain.steps.length} links`}>
      {chain.steps.map((step, i) => (
        <li key={i} className={styles.stripItem}>
          <span
            className={styles.node}
            data-role={step.role}
            data-cut={i === chain.cut}
            title={step.title}>
            <span className={styles.nodeIndex}>{i + 1}</span>
            <span className={styles.nodeBug}>{step.bug}</span>
            {i === chain.cut && (
              <span className={styles.cutMark} title="Best place to break the chain" aria-label="Best place to break the chain">
                ✂
              </span>
            )}
          </span>
          {i < chain.steps.length - 1 && (
            <span className={styles.arrow} aria-hidden="true">→</span>
          )}
        </li>
      ))}
    </ol>
  );
}

function ChainDetails({chain}) {
  return (
    <div className={styles.details}>
      <ol className={styles.timeline}>
        {chain.steps.map((step, i) => (
          <li key={i} className={styles.timelineItem} data-role={step.role}>
            <div className={styles.timelineHead}>
              <span className={styles.roleTag} data-role={step.role}>
                {ROLE_LABEL[step.role]}
              </span>
              <span className={styles.timelineTitle}>{step.title}</span>
              {step.cve && (
                <a
                  href={`https://nvd.nist.gov/vuln/detail/${step.cve}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.cveLink}>
                  {step.cve}
                </a>
              )}
            </div>
            <p className={styles.timelineBug}>{step.bug}</p>
            <p className={styles.timelineText}>{step.detail}</p>
          </li>
        ))}
      </ol>

      <div className={styles.breakBox}>
        <p className={styles.breakTitle}>✂ Break the chain</p>
        <p className={styles.breakCut}>
          <strong>Highest-leverage link (step {chain.cut + 1}):</strong> {chain.cutWhy}
        </p>
        <ul className={styles.breakList}>
          {chain.breaks.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </div>

      <p className={styles.takeaway}>
        <strong>Takeaway: </strong>
        {chain.takeaway}
      </p>

      <div className={styles.refs}>
        <span className={styles.refsLabel}>Sources</span>
        {chain.refs.map((r) => (
          <a key={r.url} href={r.url} target="_blank" rel="noopener noreferrer" className={styles.refLink}>
            ↗ {r.label}
          </a>
        ))}
      </div>
    </div>
  );
}

function ChainCard({chain, open, onToggle}) {
  return (
    <article className={styles.card} data-kind={chain.kind}>
      <div className={styles.cardTop}>
        <span className={styles.kindBadge} data-kind={chain.kind}>
          {chain.kind === 'incident' ? 'Real incident' : 'Pattern'}
        </span>
        {chain.year && <span className={styles.metaTag}>{chain.year}</span>}
        <span className={styles.metaTag}>{CATEGORY_LABEL[chain.category]}</span>
        <span className={styles.levelTag} data-level={chain.level}>{chain.level}</span>
      </div>

      <h3 className={styles.cardTitle}>{chain.title}</h3>
      <p className={styles.cardTagline}>{chain.tagline}</p>

      <ChainStrip chain={chain} />

      <div className={styles.cardFoot}>
        <span className={styles.impactPill}>
          <span className={styles.impactLabel}>Result</span>
          {chain.impact}
        </span>
        <span className={styles.linkCount}>{chain.steps.length} links</span>
        <button
          type="button"
          className={styles.expandBtn}
          aria-expanded={open}
          onClick={onToggle}>
          {open ? 'Hide chain ▲' : 'Walk the chain ▼'}
        </button>
      </div>

      {open && <ChainDetails chain={chain} />}
    </article>
  );
}

export default function AttackChains() {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [impact, setImpact] = useState('ALL');
  const [level, setLevel] = useState('ALL');
  const [openIds, setOpenIds] = useState(() => new Set());

  const stats = useMemo(() => {
    const total = CHAINS.length;
    const incidents = CHAINS.filter((c) => c.kind === 'incident').length;
    const links = CHAINS.reduce((n, c) => n + c.steps.length, 0);
    const cves = new Set(CHAINS.flatMap((c) => c.cves || [])).size;
    return {total, incidents, links, cves};
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CHAINS.filter((c) => {
      if (kind !== 'ALL' && c.kind !== kind) return false;
      if (category !== 'ALL' && c.category !== category) return false;
      if (impact !== 'ALL' && c.impact !== impact) return false;
      if (level !== 'ALL' && c.level !== level) return false;
      if (!q) return true;
      const hay = [
        c.title,
        c.tagline,
        c.impact,
        ...(c.cves || []),
        ...c.steps.map((s) => `${s.bug} ${s.title} ${s.detail}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [query, kind, category, impact, level]);

  const toggle = (id) =>
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const legend = ['entry', 'pivot', 'escalate', 'impact'];

  return (
    <div>
      <div className={styles.statsBar}>
        <div className={styles.statCard} data-tone="neutral">
          <span className={styles.statValue}>{stats.total}</span>
          <span className={styles.statLabel}>chains cataloged</span>
        </div>
        <div className={styles.statCard} data-tone="danger">
          <span className={styles.statValue}>{stats.incidents}</span>
          <span className={styles.statLabel}>real-world incidents</span>
        </div>
        <div className={styles.statCard} data-tone="amber">
          <span className={styles.statValue}>{stats.links}</span>
          <span className={styles.statLabel}>individual links analysed</span>
        </div>
        <div className={styles.statCard} data-tone="neutral">
          <span className={styles.statValue}>{stats.cves}</span>
          <span className={styles.statLabel}>CVEs referenced</span>
        </div>
      </div>

      <div className={styles.kindTabs} role="tablist" aria-label="Chain type">
        {KIND_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={kind === t.key}
            data-active={kind === t.key}
            className={styles.kindTab}
            onClick={() => setKind(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      <form className={sharedStyles.searchBar} onSubmit={(e) => e.preventDefault()}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="ProxyShell, SSRF, OAuth, CVE-2024-3400, web shell..."
          className={sharedStyles.searchInput}
          aria-label="Search attack chains"
        />
      </form>

      <div className={sharedStyles.filterRow}>
        <label className={sharedStyles.filterField}>
          <span className={sharedStyles.filterLabel}>Area</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className={sharedStyles.filterSelect} aria-label="Filter by area">
            <option value="ALL">All areas</option>
            {CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className={sharedStyles.filterField}>
          <span className={sharedStyles.filterLabel}>Result</span>
          <select value={impact} onChange={(e) => setImpact(e.target.value)} className={sharedStyles.filterSelect} aria-label="Filter by result">
            <option value="ALL">Any result</option>
            {IMPACTS.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </label>
        <label className={sharedStyles.filterField}>
          <span className={sharedStyles.filterLabel}>Level</span>
          <select value={level} onChange={(e) => setLevel(e.target.value)} className={sharedStyles.filterSelect} aria-label="Filter by level">
            <option value="ALL">Any level</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </label>
        <span className={styles.resultCount}>
          {results.length} of {CHAINS.length}
        </span>
      </div>

      <div className={styles.legend} aria-label="Link colours">
        {legend.map((r) => (
          <span key={r} className={styles.legendItem}>
            <span className={styles.legendDot} data-role={r} />
            {ROLE_LABEL[r]}
          </span>
        ))}
        <span className={styles.legendItem}>
          <span className={styles.legendCut}>✂</span> best place to break it
        </span>
      </div>

      {results.length === 0 ? (
        <div className={sharedStyles.emptyState}>
          <p className={sharedStyles.emptyStateTitle}>No chains match.</p>
          <p className={sharedStyles.emptyStateBody}>Try a bug class (SSRF, XSS), a product, or clear a filter.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {results.map((chain) => (
            <ChainCard
              key={chain.id}
              chain={chain}
              open={openIds.has(chain.id)}
              onToggle={() => toggle(chain.id)}
            />
          ))}
        </div>
      )}

      <p className={styles.footnote}>
        Incidents are summarised from vendor advisories and published analyses, linked under each chain.
        Patterns are generalised shapes seen in bug bounty and penetration tests, not single incidents.
        For individual CVEs see the <strong>Hall of Exploits</strong>; for step-by-step hunting see the
        Bug Bounty section.
      </p>
    </div>
  );
}
