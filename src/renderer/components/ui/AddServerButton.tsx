import { useUIStore } from '../../store/uiStore';
import styles from './AddServerButton.module.css';

export function AddServerButton() {
  const { setAddServerModalOpen } = useUIStore();

  return (
    <button
      className={styles.button}
      onClick={() => setAddServerModalOpen(true)}
      title="Add Server"
    >
      +
    </button>
  );
}
