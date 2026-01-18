import Client from 'ssh2-sftp-client';

// ============================================================================
// SFTP Manager - Production-grade secure SFTP client
// SECURITY NOTES:
// - Passwords are NEVER logged
// - Errors are sanitized before logging
// - Connection credentials are only stored in memory during active sessions
// - Uses SSH2 under the hood which provides encrypted connections
// ============================================================================

interface ConnectionConfig {
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
}

export interface FileInfo {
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
}

export interface FolderStats {
  path: string;
  fileCount: number;
  folderCount: number;
  totalSize: number;
  health: {
    healthy: number;
    warnings: number;
    errors: number;
  };
  lastModified: number;
}

/**
 * Sanitize error messages to prevent credential leakage in logs
 */
function sanitizeError(error: unknown): string {
  if (error instanceof Error) {
    // Remove any potential password/key data from error messages
    let message = error.message;
    // Common patterns that might leak credentials
    message = message.replace(/password[=:][^\s,;]*/gi, 'password=[REDACTED]');
    message = message.replace(/privateKey[=:][^\s,;]*/gi, 'privateKey=[REDACTED]');
    message = message.replace(/key[=:][^\s,;]*/gi, 'key=[REDACTED]');
    return message;
  }
  return 'Unknown error';
}

export class SFTPManager {
  private connections: Map<string, Client> = new Map();

  async connect(serverId: string, config: ConnectionConfig): Promise<void> {
    // Disconnect existing connection if any
    if (this.connections.has(serverId)) {
      await this.disconnect(serverId);
    }

    const client = new Client();

    try {
      // SECURITY: ssh2-sftp-client uses SSH2 which provides:
      // - Encrypted communication (AES, ChaCha20, etc.)
      // - Host key verification
      // - Secure authentication (password or key-based)
      await client.connect({
        host: config.host,
        port: config.port || 22,
        username: config.username,
        // Password is passed securely to SSH2, never logged
        password: config.password,
        privateKey: config.privateKey,
        readyTimeout: 30000,
        retries: 3,
        retry_minTimeout: 2000,
        // Keepalive to maintain stable connections
        keepaliveInterval: 10000,
        keepaliveCountMax: 3,
        // SFMC FTP servers may require specific SSH algorithms
        algorithms: {
          kex: [
            'ecdh-sha2-nistp256',
            'ecdh-sha2-nistp384',
            'ecdh-sha2-nistp521',
            'diffie-hellman-group-exchange-sha256',
            'diffie-hellman-group14-sha256',
            'diffie-hellman-group14-sha1',
            'diffie-hellman-group1-sha1',
          ],
          cipher: [
            'aes128-ctr',
            'aes192-ctr',
            'aes256-ctr',
            'aes128-gcm@openssh.com',
            'aes256-gcm@openssh.com',
            'aes256-cbc',
            'aes128-cbc',
            '3des-cbc',
          ],
          serverHostKey: [
            'ssh-rsa',
            'ecdsa-sha2-nistp256',
            'ecdsa-sha2-nistp384',
            'ecdsa-sha2-nistp521',
            'ssh-ed25519',
            'rsa-sha2-256',
            'rsa-sha2-512',
          ],
          hmac: [
            'hmac-sha2-256',
            'hmac-sha2-512',
            'hmac-sha1',
          ],
        },
      });

      this.connections.set(serverId, client);
      // SECURITY: Only log connection success, never credentials
      console.log(`[SFTP] Connected to ${config.host}:${config.port} as ${config.username}`);
    } catch (error) {
      // SECURITY: Sanitize error before logging to prevent credential leakage
      const safeErrorMsg = sanitizeError(error);
      console.error(`[SFTP] Connection failed for server ${serverId}: ${safeErrorMsg}`);
      
      // Rethrow with a user-friendly message
      throw new Error(`Failed to connect to ${config.host}: ${safeErrorMsg}`);
    }
  }

  async disconnect(serverId: string): Promise<void> {
    const client = this.connections.get(serverId);
    if (client) {
      try {
        await client.end();
        console.log(`[SFTP] Disconnected from server ${serverId}`);
      } catch (error) {
        // SECURITY: Sanitize error before logging
        console.error(`[SFTP] Error disconnecting from ${serverId}: ${sanitizeError(error)}`);
      }
      this.connections.delete(serverId);
    }
  }

  async list(serverId: string, remotePath: string): Promise<FileInfo[]> {
    const client = this.getClient(serverId);
    const files = await client.list(remotePath);

    return files.map((file) => ({
      name: file.name,
      type: file.type as 'd' | '-' | 'l',
      size: file.size,
      modifyTime: file.modifyTime,
      accessTime: file.accessTime,
      rights: file.rights,
      owner: file.owner,
      group: file.group,
    }));
  }

  async stat(serverId: string, remotePath: string) {
    const client = this.getClient(serverId);
    return await client.stat(remotePath);
  }

  async readFile(serverId: string, remotePath: string, maxBytes: number = 50000): Promise<string> {
    const client = this.getClient(serverId);

    // Get file size first
    const stat = await client.stat(remotePath);

    if (stat.size === 0) {
      return '';
    }

    // Read file to buffer
    const buffer = await client.get(remotePath);

    if (Buffer.isBuffer(buffer)) {
      // Limit to maxBytes
      const truncated = buffer.subarray(0, Math.min(buffer.length, maxBytes));
      return truncated.toString('utf-8');
    }

    return '';
  }

  async exists(serverId: string, remotePath: string): Promise<boolean | string> {
    const client = this.getClient(serverId);
    return await client.exists(remotePath);
  }

  isConnected(serverId: string): boolean {
    return this.connections.has(serverId);
  }

  private getClient(serverId: string): Client {
    const client = this.connections.get(serverId);
    if (!client) {
      throw new Error(`No connection for server: ${serverId}`);
    }
    return client;
  }

  async disconnectAll(): Promise<void> {
    const serverIds = Array.from(this.connections.keys());
    for (const serverId of serverIds) {
      await this.disconnect(serverId);
    }
  }

  /**
   * Scan a folder and return real statistics
   * This lists files in the folder and analyzes them for issues
   */
  async scanFolder(serverId: string, remotePath: string): Promise<FolderStats> {
    const client = this.getClient(serverId);
    const files = await client.list(remotePath);

    let fileCount = 0;
    let folderCount = 0;
    let totalSize = 0;
    let healthy = 0;
    let warnings = 0;
    let errors = 0;
    let lastModified = 0;

    for (const file of files) {
      // Track last modified time
      if (file.modifyTime > lastModified) {
        lastModified = file.modifyTime;
      }

      if (file.type === 'd') {
        // It's a directory
        folderCount++;
      } else if (file.type === '-') {
        // It's a file
        fileCount++;
        totalSize += file.size || 0;

        // Analyze file health
        if (file.size === 0) {
          // Empty file = error
          errors++;
        } else if (file.size < 100) {
          // Very small file = warning (might be incomplete)
          warnings++;
        } else {
          healthy++;
        }
      }
    }

    return {
      path: remotePath,
      fileCount,
      folderCount,
      totalSize,
      health: { healthy, warnings, errors },
      lastModified,
    };
  }

  /**
   * Scan multiple folders in parallel for efficiency
   */
  async scanFolders(serverId: string, basePath: string, folderNames: string[]): Promise<Record<string, FolderStats>> {
    const results: Record<string, FolderStats> = {};

    // Scan all folders in parallel
    const scanPromises = folderNames.map(async (folderName) => {
      const folderPath = basePath === '/' ? `/${folderName}` : `${basePath}/${folderName}`;
      try {
        const stats = await this.scanFolder(serverId, folderPath);
        results[folderName] = stats;
      } catch (error) {
        // If scan fails, return empty stats
        console.error(`[SFTP] Failed to scan folder ${folderPath}: ${sanitizeError(error)}`);
        results[folderName] = {
          path: folderPath,
          fileCount: 0,
          folderCount: 0,
          totalSize: 0,
          health: { healthy: 0, warnings: 0, errors: 0 },
          lastModified: 0,
        };
      }
    });

    await Promise.all(scanPromises);
    return results;
  }
}
