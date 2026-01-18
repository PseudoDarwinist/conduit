import { useState } from 'react';
import { useUIStore } from '../../store/uiStore';
import { useServerStore } from '../../store/serverStore';
import type { AIInsight } from '../../types';
import styles from './AIPanel.module.css';

interface AIPanelProps {
  isOpen: boolean;
}

export function AIPanel({ isOpen }: AIPanelProps) {
  const { setAIPanelOpen } = useUIStore();
  const { servers, files } = useServerStore();
  const [inputValue, setInputValue] = useState('');

  // Generate insights based on current file state
  const generateInsights = (): AIInsight[] => {
    const insights: AIInsight[] = [];

    // Find empty files across all servers
    const emptyFiles: string[] = [];
    Object.entries(files).forEach(([serverId, serverFiles]) => {
      const server = servers.find((s) => s.id === serverId);
      serverFiles.forEach((file) => {
        if (file.issues?.some((i) => i.type === 'empty')) {
          emptyFiles.push(`${server?.name}:${file.name}`);
        }
      });
    });

    if (emptyFiles.length > 0) {
      insights.push({
        id: 'empty-files',
        type: 'critical',
        title: `${emptyFiles.length} empty file${emptyFiles.length > 1 ? 's' : ''} detected`,
        description: 'Empty files may indicate failed uploads or data pipeline issues.',
        files: emptyFiles,
        actionLabel: 'Investigate',
      });
    }

    // Add some default insights
    const connectedServers = servers.filter((s) => s.status === 'connected').length;
    if (connectedServers > 0) {
      insights.push({
        id: 'connected-servers',
        type: 'info',
        title: `${connectedServers} server${connectedServers > 1 ? 's' : ''} connected`,
        description: 'All connections are healthy and ready for file operations.',
      });
    }

    if (insights.length === 0) {
      insights.push({
        id: 'no-issues',
        type: 'suggestion',
        title: 'All systems operational',
        description: 'No issues detected. Add servers to get started with file monitoring.',
      });
    }

    return insights;
  };

  const insights = generateInsights();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Integrate with Claude API for AI chat
    console.log('AI Query:', inputValue);
    setInputValue('');
  };

  return (
    <aside className={`${styles.panel} ${isOpen ? styles.panelOpen : ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.title}>
          <div className={styles.icon}>✨</div>
          <span>AI Insights</span>
        </div>
        <button
          className={styles.closeBtn}
          onClick={() => setAIPanelOpen(false)}
          title="Close"
        >
          ✕
        </button>
      </div>

      {/* Content - Insight cards */}
      <div className={styles.content}>
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`${styles.insight} ${styles[`insight${capitalize(insight.type)}`]}`}
          >
            <div className={styles.insightTitle}>
              {getInsightIcon(insight.type)} {insight.title}
            </div>
            <div className={styles.insightDescription}>{insight.description}</div>

            {insight.files && insight.files.length > 0 && (
              <div className={styles.insightFiles}>
                {insight.files.slice(0, 5).map((file) => (
                  <span key={file} className={styles.fileChip}>
                    {file.split(':').pop()}
                  </span>
                ))}
                {insight.files.length > 5 && (
                  <span className={styles.moreFiles}>
                    +{insight.files.length - 5} more
                  </span>
                )}
              </div>
            )}

            {insight.actionLabel && (
              <button className={styles.actionBtn}>
                {insight.actionLabel}
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Input area */}
      <form className={styles.inputArea} onSubmit={handleSubmit}>
        <div className={styles.inputWrapper}>
          <input
            type="text"
            className={styles.input}
            placeholder="Ask about your files..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button type="submit" className={styles.sendBtn} disabled={!inputValue.trim()}>
            ↑
          </button>
        </div>
      </form>
    </aside>
  );
}

// Helper functions
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function getInsightIcon(type: AIInsight['type']): string {
  switch (type) {
    case 'critical':
      return '🚨';
    case 'warning':
      return '⚠️';
    case 'suggestion':
      return '💡';
    case 'info':
    default:
      return '📊';
  }
}
