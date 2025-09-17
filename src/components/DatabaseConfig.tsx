import React, { useState, useEffect } from 'react';
import { X, Database, Check, AlertCircle, Settings } from 'lucide-react';

interface DatabaseConfigProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigUpdate: (config: DatabaseConfig) => void;
  currentConfig: DatabaseConfig;
  connectionStatus: 'connected' | 'disconnected' | 'testing';
}

export interface DatabaseConfig {
  url: string;
  database: string;
  username: string;
  password: string;
}

export const DatabaseConfig: React.FC<DatabaseConfigProps> = ({
  isOpen,
  onClose,
  onConfigUpdate,
  currentConfig,
  connectionStatus
}) => {
  const [config, setConfig] = useState<DatabaseConfig>(currentConfig);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);
  const [testMessage, setTestMessage] = useState('');

  useEffect(() => {
    setConfig(currentConfig);
  }, [currentConfig]);

  const handleSave = () => {
    onConfigUpdate(config);
    onClose();
  };

  const handleTestConnection = async () => {
    setIsTestingConnection(true);
    setTestResult(null);
    setTestMessage('');

    try {
      // Create a temporary service to test the connection
      const testUrl = `${config.url}/${config.database}`;
      const auth = btoa(`${config.username}:${config.password}`);
      
      const response = await fetch(testUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
      });

      if (response.ok) {
        const dbInfo = await response.json();
        setTestResult('success');
        setTestMessage(`Connected successfully to database "${dbInfo.db_name}" with ${dbInfo.doc_count} documents`);
      } else {
        setTestResult('error');
        setTestMessage(`Connection failed: ${response.status} ${response.statusText}`);
      }
    } catch (error) {
      setTestResult('error');
      setTestMessage(`Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const resetToEnvDefaults = () => {
    // Get environment configuration from runtime (Docker) or build time
    const windowEnv = (window as any).ENV;
    setConfig({
      url: windowEnv?.VITE_COUCHDB_URL || import.meta.env.VITE_COUCHDB_URL || '',
      database: windowEnv?.VITE_COUCHDB_DATABASE || import.meta.env.VITE_COUCHDB_DATABASE || '',
      username: windowEnv?.VITE_COUCHDB_USERNAME || import.meta.env.VITE_COUCHDB_USERNAME || '',
      password: windowEnv?.VITE_COUCHDB_PASSWORD || import.meta.env.VITE_COUCHDB_PASSWORD || ''
    });
    setTestResult(null);
    setTestMessage('');
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content database-config">
        <div className="modal-header">
          <h2>
            <Database size={20} />
            Database Configuration
          </h2>
          <button onClick={onClose} className="btn-icon">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="config-section">
            <div className="connection-status">
              <span className="status-label">Current Status:</span>
              <span className={`status-indicator ${connectionStatus}`}>
                {connectionStatus === 'connected' && <><Check size={16} /> Connected</>}
                {connectionStatus === 'disconnected' && <><AlertCircle size={16} /> Disconnected</>}
                {connectionStatus === 'testing' && <>Testing...</>}
              </span>
            </div>
          </div>

          <div className="config-form">
            <div className="form-group">
              <label htmlFor="db-url">Database URL</label>
              <input
                id="db-url"
                type="text"
                placeholder="https://your-couchdb-instance.com"
                value={config.url}
                onChange={(e) => setConfig(prev => ({ ...prev, url: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="db-name">Database Name</label>
              <input
                id="db-name"
                type="text"
                placeholder="playout_db"
                value={config.database}
                onChange={(e) => setConfig(prev => ({ ...prev, database: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="db-username">Username</label>
              <input
                id="db-username"
                type="text"
                placeholder="admin"
                value={config.username}
                onChange={(e) => setConfig(prev => ({ ...prev, username: e.target.value }))}
              />
            </div>

            <div className="form-group">
              <label htmlFor="db-password">Password</label>
              <input
                id="db-password"
                type="password"
                placeholder="••••••••"
                value={config.password}
                onChange={(e) => setConfig(prev => ({ ...prev, password: e.target.value }))}
              />
            </div>

            <div className="test-connection">
              <button
                onClick={handleTestConnection}
                disabled={isTestingConnection || !config.url || !config.database || !config.username || !config.password}
                className="btn-secondary"
              >
                {isTestingConnection ? 'Testing...' : 'Test Connection'}
              </button>

              {testResult && (
                <div className={`test-result ${testResult}`}>
                  {testResult === 'success' ? (
                    <Check size={16} />
                  ) : (
                    <AlertCircle size={16} />
                  )}
                  <span>{testMessage}</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button onClick={resetToEnvDefaults} className="btn-tertiary">
            <Settings size={16} />
            Reset to Environment Defaults
          </button>
          
          <div className="modal-actions">
            <button onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="btn-primary"
              disabled={!config.url || !config.database || !config.username || !config.password}
            >
              Save Configuration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};