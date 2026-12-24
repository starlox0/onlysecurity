import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {useEffect, useState} from 'react';
import LearningPath, {steps as learningSteps} from '@site/src/components/HomepageFeatures';
import {EXPLOITS} from '@site/src/components/ExploitHall/data';
import mediumPosts from '@site/src/components/MediumPosts/posts';
import styles from './index.module.css';
import CursorGlow from '@site/src/components/CursorGlow';
import {Reveal, CountUp, NetworkBackdrop, Ticker} from '@site/src/components/Motion';
import Community, {useRepoData, ContributorStack} from '@site/src/components/Community';

const TOPICS = ['SQL injection', 'XSS', 'SSRF', 'IDOR', 'JWT attacks', 'OAuth flaws', 'request smuggling',
  'race conditions', 'GraphQL abuse', 'XXE', 'deserialization', 'cache poisoning', 'subdomain takeover',
  'CVE-2021-44228', 'EternalBlue', 'attack chains', 'bug bounty recon', 'CISA KEV'];

// The terminal "narrates" a single real bypass end to end: a command gets
// typed, the system answers, a one-line comment explains why, then the
// working version gets typed. Only the two commands are animated — output
// and comments appear as a block right after, the way a real shell works,
// rather than crawling every line in char by char.
const TERMINAL_SEGMENTS = [
  {type: 'type', text: 'curl -s "http://target/fetch?url=http://127.0.0.1/admin"'},
  {type: 'out', text: '{"error":"blocked: private range"}'},
  {type: 'comment', text: '# decimal-encoded IP — same host, different filter path'},
  {type: 'type', text: 'curl -s "http://target/fetch?url=http://2130706433/admin"'},
  {type: 'ok', text: '{"status":"200 OK"}'},
];

const TYPE_SPEED_MS = 26;
const SEGMENT_PAUSE_MS = 480;

function TerminalDemo() {
  const [revealed, setRevealed] = useState(0); // fully-shown segments
  const [typedChars, setTypedChars] = useState(0); // chars typed of the current 'type' segment

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setRevealed(TERMINAL_SEGMENTS.length);
      return undefined;
    }

    let cancelled = false;
    const timers = [];
    const wait = (ms) =>
      new Promise((resolve) => {
        const id = setTimeout(resolve, ms);
        timers.push(id);
      });

    async function play() {
      for (let i = 0; i < TERMINAL_SEGMENTS.length; i++) {
        if (cancelled) return;
        const segment = TERMINAL_SEGMENTS[i];
        if (segment.type === 'type') {
          for (let c = 1; c <= segment.text.length; c++) {
            if (cancelled) return;
            setTypedChars(c);
            // eslint-disable-next-line no-await-in-loop
            await wait(TYPE_SPEED_MS);
          }
        }
        if (cancelled) return;
        setRevealed(i + 1);
        setTypedChars(0);
        // eslint-disable-next-line no-await-in-loop
        await wait(SEGMENT_PAUSE_MS);
      }
    }

    play();
    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  const currentTyping =
    revealed < TERMINAL_SEGMENTS.length && TERMINAL_SEGMENTS[revealed].type === 'type'
      ? TERMINAL_SEGMENTS[revealed].text.slice(0, typedChars)
      : null;
  const isDone = revealed >= TERMINAL_SEGMENTS.length;

  return (
    <pre className={styles.demoBody}>
      <code>
        {TERMINAL_SEGMENTS.slice(0, revealed).map((segment, i) => (
          <span key={i}>
            {segment.type === 'type' && (
              <>
                <span className={styles.demoPrompt}>$</span> {segment.text}
                {'\n'}
              </>
            )}
            {segment.type === 'out' && (
              <>
                <span className={styles.demoOut}>{segment.text}</span>
                {'\n\n'}
              </>
            )}
            {segment.type === 'comment' && (
              <>
                <span className={styles.demoComment}>{segment.text}</span>
                {'\n'}
              </>
            )}
            {segment.type === 'ok' && <span className={styles.demoOk}>{segment.text}</span>}
          </span>
        ))}
        {currentTyping !== null && (
          <>
            <span className={styles.demoPrompt}>$</span> {currentTyping}
          </>
        )}
        <span className={styles.cursor} aria-hidden="true" data-done={isDone} />
      </code>
    </pre>
  );
}

function HomepageHeader({people}) {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={styles.heroBanner}>
      <NetworkBackdrop />
      <div className={clsx('container', styles.heroInner)}>
        <div className={styles.heroGrid}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>Learn · Track · Practice — open source</span>
            <Heading as="h1" className={styles.heroTitle}>
              {siteConfig.title}
            </Heading>
            <p className={styles.heroTagline}>
              <span className={styles.heroTaglinePrompt} aria-hidden="true">&gt;</span>
              {siteConfig.tagline}
            </p>
            <p className={styles.heroBody}>
              A free security lab in three parts: structured paths from
              fundamentals to bug bounty, live vulnerability intelligence from
              NVD and CISA, and hands-on practice. Start at the beginning or
              jump to what you need — nothing is paywalled.
            </p>

            <div className={styles.buttons}>
              <Link className={clsx('button', styles.primaryButton)} to="/docs/intro">
                Start Learning →
              </Link>
              <Link className={clsx('button', styles.secondaryButton)} to="/blog">
                Read the write-ups
              </Link>
            </div>

            <ContributorStack people={people} />

            <dl className={styles.trustBar}>
              <div className={styles.trustItem}>
                <dt><CountUp value={learningSteps.length} /></dt>
                <dd>learning modules</dd>
              </div>
              <div className={styles.trustDivider} />
              <div className={styles.trustItem}>
                <dt><CountUp value={EXPLOITS.length} /></dt>
                <dd>landmark CVEs explained</dd>
              </div>
              <div className={styles.trustDivider} />
              <div className={styles.trustItem}>
                <dt>100%</dt>
                <dd>free, always</dd>
              </div>
              <div className={styles.trustDivider} />
              <div className={styles.trustItem}>
                <dt><CountUp value={LIVE_TOOLS.length} /></dt>
                <dd>intel tools</dd>
              </div>
            </dl>
          </div>

          <div className={styles.heroDemo}>
            <div className={styles.demoWindow}>
              <div className={styles.demoBar}>
                <span className={styles.dot} data-color="red" />
                <span className={styles.dot} data-color="amber" />
                <span className={styles.dot} data-color="green" />
                <span className={styles.demoPath}>ssrf-bypass.sh</span>
              </div>
              <TerminalDemo />
            </div>
            <p className={styles.demoCaption}>
              One of dozens of real bypass techniques covered in{' '}
              <Link to="/docs/category/web-security">Web Security</Link>.
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}

const LIVE_TOOLS = [
  {
    icon: '📡',
    path: '~/live/cve-radar',
    title: 'CVE Radar',
    body: 'Search live National Vulnerability Database records by CVE ID, affected product, or researcher — with public GitHub proof-of-concepts surfaced automatically.',
    href: '/cve-radar?tool=cve',
    cta: 'Open CVE Radar',
  },
  {
    icon: '☣',
    path: '~/live/kev-tracker',
    title: 'CISA KEV Tracker',
    body: "Vulnerabilities with confirmed, active exploitation — not just a theoretical score. Filter by ransomware association or remediation deadline.",
    href: '/cve-radar?tool=kev',
    cta: 'Open KEV Tracker',
  },
  {
    icon: '🗞️',
    path: '~/live/threat-wire',
    title: 'Threat Wire',
    body: 'Real-time security news pulled from The Hacker News, auto-tagged by category and cross-linked to any CVE a story mentions.',
    href: '/news',
    cta: 'Open Threat Wire',
  },
  {
    icon: '💥',
    path: '~/curated/hall-of-exploits',
    title: 'Hall of Exploits',
    body: 'From EternalBlue to 2026: the landmark exploitable CVEs, each with what broke, why it mattered and links to the NVD record.',
    href: '/cve-radar?tool=hall',
    cta: 'Open Hall of Exploits',
    curated: true,
  },
];

function LiveIntel() {
  return (
    <section className={styles.liveIntel}>
      <div className="container">
        <div className={styles.sectionHead}>
          <Heading as="h2" className={styles.sectionTitle}>
            Security intelligence, not static pages
          </Heading>
          <p className={styles.liveIntelSubtitle}>
            Live feeds from primary sources — NVD, CISA and The Hacker News — plus a
            curated history of the exploits that shaped the field. No login required.
            Turn on the 🔔 in the navbar to get notified the moment new incidents land.
          </p>
        </div>
        <div className={styles.liveGrid}>
          {LIVE_TOOLS.map((tool, i) => (
            <Reveal key={tool.href} delay={i * 90}>
              <Link to={tool.href} className={styles.liveCard}>
                <div className={styles.liveCardBar}>
                  <span className={styles.dot} data-color="red" />
                  <span className={styles.dot} data-color="amber" />
                  <span className={styles.dot} data-color="green" />
                  <span className={styles.liveCardPath}>{tool.path}</span>
                  <span className={styles.liveIndicator}>
                    <span className={styles.liveDot} aria-hidden="true" />
                    {tool.curated ? 'curated' : 'live'}
                  </span>
                </div>
                <div className={styles.liveCardBody}>
                  <span className={styles.liveCardIcon} aria-hidden="true">{tool.icon}</span>
                  <h3 className={styles.liveCardTitle}>{tool.title}</h3>
                  <p className={styles.liveCardText}>{tool.body}</p>
                  <span className={styles.liveCardLink}>{tool.cta} →</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function BlogPreview() {
  const posts = mediumPosts.slice(0, 3);
  return (
    <section className={styles.blogPreview}>
      <div className="container">
        <div className={styles.sectionHead}>
          <Heading as="h2" className={styles.sectionTitle}>
            Write-ups from the field
          </Heading>
        </div>
        <div className={styles.blogGrid}>
          {posts.map((post, i) => (
            <Reveal key={post.url} delay={i * 90}>
              <a
                href={post.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.blogCard}>
                <div className={styles.blogImageWrap}>
                  <img src={post.image} alt="" loading="lazy" className={styles.blogImage} />
                </div>
                <div className={styles.blogCardBody}>
                  <h3 className={styles.blogCardTitle}>{post.title}</h3>
                  <p className={styles.blogCardExcerpt}>{post.excerpt}</p>
                  <span className={styles.blogCardLink}>Read on Medium →</span>
                </div>
              </a>
            </Reveal>
          ))}
        </div>
        <div className={styles.blogPreviewFooter}>
          <Link to="/blog" className={styles.textLink}>
            See all write-ups →
          </Link>
        </div>
      </div>
    </section>
  );
}

function CommunityBand() {
  return (
    <section className={styles.community}>
      <div className="container">
        <div className={styles.communityInner}>
          <div>
            <Heading as="h2" className={styles.communityTitle}>
              Your turn to add to it
            </Heading>
            <p className={styles.communityBody}>
              Every doc, every write-up, every line of this site is a public
              commit. Found a gap, a bug, or have a write-up worth sharing?
              Fork it and open a PR — no application, no gatekeeping.
            </p>
          </div>
          <div className={styles.communityButtons}>
            <Link
              className={clsx('button', styles.primaryButton)}
              to="https://github.com/starlox0/onlysecurity">
              View Source
            </Link>
            <Link
              className={clsx('button', styles.secondaryButton)}
              to="https://github.com/starlox0/onlysecurity/blob/main/CONTRIBUTING.md">
              How to Contribute
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const {siteConfig} = useDocusaurusContext();
  const repoData = useRepoData();
  return (
    <Layout
      title={siteConfig.title}
      description="A free, community-built security lab: learning paths, live CVE and KEV intelligence, a CTF and a curated history of landmark exploits.">
      <CursorGlow />
      <div className={styles.pageContent}>
        <HomepageHeader people={repoData.people} />
        <Ticker items={TOPICS} />
        <main>
          <Reveal><LearningPath /></Reveal>
          <LiveIntel />
          <BlogPreview />
          <Community data={repoData} />
          <CommunityBand />
        </main>
      </div>
    </Layout>
  );
}
