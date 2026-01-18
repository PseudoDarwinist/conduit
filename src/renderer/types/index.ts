// Server types for future extensibility (SFMC now, FileZilla-like support later)
export type ServerType = 'sfmc' | 'sftp' | 'ftps' | 'ftp';

export type ServerStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

export type ServerColorClass = 
  | 'sfmc-parent' 
  | 'sfmc-iberia' 
  | 'sfmc-crm' 
  | 'sas-irr' 
  | 'local' 
  | 'production' 
  | 'backup';

export interface Server {
  id: string;
  name: string;
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  serverType: ServerType;
  colorClass: ServerColorClass;
  status: ServerStatus;
  dataSize?: number; // Total bytes on server for data scale visualization
  lastConnectedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileItem {
  name: string;
  type: 'd' | '-' | 'l'; // directory, file, symlink
  size: number;
  modifyTime: number;
  accessTime: number;
  rights: {
    user: string;
    group: string;
    other: string;
  };
  owner: number;
  group: number;
  // AI-enhanced fields
  issues?: FileIssue[];
  aiSummary?: string;
}

export interface FileIssue {
  type: 'empty' | 'schema' | 'encoding' | 'format';
  severity: 'critical' | 'warning' | 'info';
  message: string;
}

export interface AIInsight {
  id: string;
  type: 'critical' | 'warning' | 'suggestion' | 'info';
  title: string;
  description: string;
  files?: string[];
  actionLabel?: string;
  actionHandler?: () => void;
}

export interface CreateServerInput {
  name: string;
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  serverType?: ServerType;
  colorClass?: ServerColorClass;
}
