import React from 'react';
import styles from './styles.module.css';

// Fixed-format header shown at the top of every Research Lab article.
// Every article passes the same props so the lab stays consistent.
const FIELDS = [
  ['cve', 'CVE / ID'],
  ['product', 'Affected'],
  ['vulnClass', 'Bug class'],
  ['cvss', 'CVSS'],
  ['discovered', 'Reported by'],
  ['fixed', 'Fixed in'],
  ['difficulty', 'Reading level'],
  ['status', 'Status'],
];

export default function ResearchMeta(props) {
  const {severity = 'HIGH'} = props;
  return (
    <div className={styles.meta} data-severity={severity}>
      <div className={styles.metaHead}>
        <span className={styles.badge}>Vulnerability Analysis</span>
        <span className={styles.severity}>{severity}</span>
      </div>
      <dl className={styles.grid}>
        {FIELDS.map(([key, label]) =>
          props[key] ? (
            <div key={key} className={styles.item}>
              <dt>{label}</dt>
              <dd>{props[key]}</dd>
            </div>
          ) : null
        )}
      </dl>
    </div>
  );
}
