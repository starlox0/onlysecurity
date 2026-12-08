import React from 'react';
import Layout from '@theme/Layout';
import AttackChains from '@site/src/components/AttackChains';
import styles from './cve-radar.module.css';

export default function AttackChainsPage() {
  return (
    <Layout
      title="Attack Chain Library"
      description="How real attackers chain small bugs into big breaches. Real incidents and bug bounty patterns, drawn link by link, with the best place to break each chain.">
      <div className={styles.wrapper}>
        <div className="container">
          <div className={styles.header}>
            <span className={styles.eyebrow}>OS-ADV · Curated · Attack Chains</span>
            <h1 className={styles.title}>Attack Chain Library</h1>
            <p className={styles.subtitle}>
              Real breaches are rarely one bug. They are <strong>chains</strong>: a small entry
              point, a pivot, an escalation, an impact. Every chain here is drawn link by link, with
              the one link where a defender gets the most leverage marked <strong>✂</strong>.
            </p>
          </div>
          <AttackChains />
        </div>
      </div>
    </Layout>
  );
}
