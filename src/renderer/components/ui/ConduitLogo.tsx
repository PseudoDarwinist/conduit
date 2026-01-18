import styles from './ConduitLogo.module.css';

export function ConduitLogo() {
  return (
    <div className={styles.container}>
      <div className={styles.logoWrapper}>
        <div className={styles.gradientBg} />
      </div>
      <span className={styles.text}>Conduit</span>
    </div>
  );
}
