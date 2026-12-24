import React, {useEffect, useState} from 'react';
import Link from '@docusaurus/Link';
import {Reveal, CountUp} from '../Motion';
import {ghGet, timeAgo, REPO} from './github';
import styles from './styles.module.css';

const GH = `https://github.com/${REPO}`;
const CTF_API = 'https://onlysecurity-ctf-backend.vercel.app/api/scoreboard';

const WAYS = [
  {icon: '✍️', title: 'Publish a write-up', body: 'Add a post to the blog with the template. Credit stays with you.', href: `${GH}/new/main/blog`, cta: 'Start a post'},
  {icon: '📚', title: 'Improve a lesson', body: 'Spot a gap, a typo or a weak explanation? Edit the doc right on GitHub.', href: `${GH}/tree/main/docs`, cta: 'Browse the docs'},
  {icon: '💥', title: 'Add an exploit', body: 'Nominate a landmark CVE for the Hall of Exploits with sources.', href: `${GH}/edit/main/src/components/ExploitHall/data.js`, cta: 'Edit the list'},
  {icon: '🐛', title: 'Report or suggest', body: 'Broken link, wrong fact or a tool you want built. Open an issue.', href: `${GH}/issues/new`, cta: 'Open an issue'},
];

export function useRepoData() {
  const [d, setD] = useState({repo: null, people: [], commits: [], ok: false});
  useEffect(() => {
    let live = true;
    Promise.allSettled([
      ghGet(''),
      ghGet('/contributors?per_page=100'),
      ghGet('/commits?per_page=6'),
    ]).then(([r, p, c]) => {
      if (!live) return;
      setD({
        repo: r.status === 'fulfilled' ? r.value : null,
        people: p.status === 'fulfilled' && Array.isArray(p.value) ? p.value.filter((x) => x.type === 'User') : [],
        commits: c.status === 'fulfilled' && Array.isArray(c.value) ? c.value : [],
        ok: r.status === 'fulfilled',
      });
    });
    return () => { live = false; };
  }, []);
  return d;
}

/** Small avatar row for the hero. Renders nothing until contributors load. */
export function ContributorStack({people}) {
  if (!people.length) return null;
  return (
    <a className={styles.stack} href={`${GH}/graphs/contributors`} target="_blank" rel="noopener noreferrer">
      <span className={styles.stackAvatars}>
        {people.slice(0, 5).map((p) => (
          <img key={p.id} src={`${p.avatar_url}&s=64`} alt="" width="28" height="28" loading="lazy" />
        ))}
      </span>
      <span>Built by {people.length} {people.length === 1 ? 'contributor' : 'contributors'}. Join them →</span>
    </a>
  );
}

function Scoreboard() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    let live = true;
    fetch(CTF_API)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((j) => live && setRows(Array.isArray(j.scoreboard) ? j.scoreboard.slice(0, 5) : []))
      .catch(() => live && setRows([]));
    return () => { live = false; };
  }, []);
  return (
    <div className={styles.panel}>
      <div className={styles.panelHead}><span>🏁 CTF scoreboard</span><span className={styles.live}>top players</span></div>
      {rows && rows.length > 0 ? (
        <ol className={styles.board}>
          {rows.map((r, i) => (
            <li key={r.username}><span className={styles.rank}>{i + 1}</span><span className={styles.who}>{r.username}</span><span className={styles.pts}>{r.points} pts</span></li>
          ))}
        </ol>
      ) : (
        <p className={styles.muted}>{rows === null ? 'Loading…' : 'The board is open. Solve a challenge and claim the first spot.'}</p>
      )}
      <Link className={styles.panelLink} to="/ctf">Play the CTF →</Link>
    </div>
  );
}

export default function Community({data}) {
  const {repo, people, commits} = data;
  const stats = repo ? [
    {label: 'stars', value: repo.stargazers_count, href: GH},
    {label: 'forks', value: repo.forks_count, href: `${GH}/fork`},
    {label: 'contributors', value: people.length, href: `${GH}/graphs/contributors`},
    {label: 'open issues', value: repo.open_issues_count, href: `${GH}/issues`},
  ] : [];

  return (
    <section className={styles.section}>
      <div className="container">
        <Reveal className={styles.head}>
          <span className={styles.eyebrow}>Community</span>
          <h2 className={styles.title}>Learn alongside people, not just pages</h2>
          <p className={styles.sub}>
            OnlySecurity is written, fixed and extended in public. Everything below is pulled live from the repository and the CTF, so you can see who is here and what changed this week.
          </p>
        </Reveal>

        {stats.length > 0 && (
          <Reveal className={styles.stats} delay={80}>
            {stats.map((s) => (
              <a key={s.label} className={styles.stat} href={s.href} target="_blank" rel="noopener noreferrer">
                <strong><CountUp value={s.value} /></strong>
                <span>{s.label}</span>
              </a>
            ))}
          </Reveal>
        )}

        <div className={styles.cols}>
          <Reveal className={styles.panel} delay={60}>
            <div className={styles.panelHead}><span>👥 Contributors</span><span className={styles.live}>live</span></div>
            {people.length ? (
              <div className={styles.wall}>
                {people.slice(0, 30).map((p, i) => (
                  <a key={p.id} href={p.html_url} target="_blank" rel="noopener noreferrer"
                    title={`${p.login} · ${p.contributions} commits`} className={styles.face}
                    style={{animationDelay: `${i * 35}ms`}}>
                    <img src={`${p.avatar_url}&s=96`} alt={p.login} width="44" height="44" loading="lazy" />
                  </a>
                ))}
              </div>
            ) : <p className={styles.muted}>Contributor list unavailable right now. See it on GitHub.</p>}
            <a className={styles.panelLink} href={`${GH}/graphs/contributors`} target="_blank" rel="noopener noreferrer">Everyone who helped →</a>
          </Reveal>

          <Reveal className={styles.panel} delay={140}>
            <div className={styles.panelHead}><span>⚡ Recent activity</span><span className={styles.live}><i /> live</span></div>
            {commits.length ? (
              <ul className={styles.feed}>
                {commits.map((c) => (
                  <li key={c.sha}>
                    {c.author ? <img src={`${c.author.avatar_url}&s=48`} alt="" width="24" height="24" loading="lazy" /> : <span className={styles.noAvatar} />}
                    <a href={c.html_url} target="_blank" rel="noopener noreferrer">
                      {c.commit.message.split('\n')[0].slice(0, 80)}
                    </a>
                    <time>{timeAgo(c.commit.author.date)}</time>
                  </li>
                ))}
              </ul>
            ) : <p className={styles.muted}>Activity unavailable right now. See the commit history on GitHub.</p>}
            <a className={styles.panelLink} href={`${GH}/commits`} target="_blank" rel="noopener noreferrer">Full history →</a>
          </Reveal>

          <Reveal delay={220}><Scoreboard /></Reveal>
        </div>

        <Reveal className={styles.waysHead}><h3>Ways to join in</h3><span>No application, no gatekeeping.</span></Reveal>
        <div className={styles.ways}>
          {WAYS.map((w, i) => (
            <Reveal key={w.title} delay={i * 80}>
              <a className={styles.way} href={w.href} target="_blank" rel="noopener noreferrer">
                <span className={styles.wayIcon} aria-hidden="true">{w.icon}</span>
                <strong>{w.title}</strong>
                <span>{w.body}</span>
                <em>{w.cta} →</em>
              </a>
            </Reveal>
          ))}
        </div>

        <Reveal className={styles.picks} delay={80}>
          <span>Looking for reading from the wider security community?</span>
          <Link to="/blog">See Community picks →</Link>
        </Reveal>
      </div>
    </section>
  );
}
