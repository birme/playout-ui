import { useEffect, useState } from 'react';
import { LiveClock } from './components/LiveClock';
import { PlaylistDisplay } from './components/PlaylistDisplay';
import { PlaylistManager } from './components/PlaylistManager';
import { DatabaseConfig, type DatabaseConfig as DatabaseConfigType } from './components/DatabaseConfig';
import { usePlaylistManager } from './hooks/usePlaylistManager';
import { usePlaylistPlayer } from './hooks/usePlaylistPlayer';
import { createSamplePlaylist } from './data/sampleData';
import './App.css';

function App() {
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  
  // Get environment configuration from runtime (Docker) or build time
  const getEnvConfig = () => {
    const windowEnv = (window as any).ENV;
    return {
      url: windowEnv?.VITE_COUCHDB_URL || import.meta.env.VITE_COUCHDB_URL || '',
      database: windowEnv?.VITE_COUCHDB_DATABASE || import.meta.env.VITE_COUCHDB_DATABASE || '',
      username: windowEnv?.VITE_COUCHDB_USERNAME || import.meta.env.VITE_COUCHDB_USERNAME || '',
      password: windowEnv?.VITE_COUCHDB_PASSWORD || import.meta.env.VITE_COUCHDB_PASSWORD || ''
    };
  };
  
  const [dbConfig, setDbConfig] = useState<DatabaseConfigType>(getEnvConfig());

  const {
    playlists,
    isLoading,
    connectionType,
    createPlaylist,
    updatePlaylist,
    deletePlaylist,
    addPlaylistItem,
    deletePlaylistItem,
    getActivePlaylist,
    updateDatabaseConfig,
  } = usePlaylistManager();

  const activePlaylist = getActivePlaylist();
  const { status, startPlaylist, stopPlaylist, nextItem } = usePlaylistPlayer(activePlaylist);

  // Load sample data on first load
  useEffect(() => {
    const loadSampleData = async () => {
      if (!isLoading && playlists.length === 0) {
        const samplePlaylist = createSamplePlaylist();
        try {
          const createdPlaylist = await createPlaylist(samplePlaylist.name, samplePlaylist.description);
          // Add all sample items
          for (const item of samplePlaylist.items) {
            await addPlaylistItem(createdPlaylist.id, item);
          }
        } catch (error) {
          console.error('Error creating sample playlist:', error);
        }
      }
    };

    loadSampleData();
  }, [isLoading, playlists.length, createPlaylist, addPlaylistItem]);

  const handleSetActivePlaylist = (playlistId: string) => {
    playlists.forEach((playlist) => {
      updatePlaylist(playlist.id, { isActive: playlist.id === playlistId });
    });
  };

  const handleConfigUpdate = (newConfig: DatabaseConfigType) => {
    setDbConfig(newConfig);
    if (updateDatabaseConfig) {
      updateDatabaseConfig(newConfig);
    }
  };

  const getConnectionStatusColor = () => {
    switch (connectionType) {
      case 'database': return '#00ff88';
      case 'localStorage': return '#ffaa00';
      default: return '#ff6b6b';
    }
  };

  const getConnectionStatusText = () => {
    switch (connectionType) {
      case 'database': return 'Database Connected';
      case 'localStorage': return 'Local Storage';
      default: return 'No Persistence';
    }
  };

  const getConnectionStatus = (): 'connected' | 'disconnected' | 'testing' => {
    return connectionType === 'database' ? 'connected' : 'disconnected';
  };

  if (isLoading) {
    return (
      <div className="app loading">
        <div className="loading-spinner">Loading playlists...</div>
      </div>
    );
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-left">
          <h1>Playout UI</h1>
          <div className="connection-status" style={{ color: getConnectionStatusColor() }}>
            <span className="status-dot" style={{ backgroundColor: getConnectionStatusColor() }}></span>
            {getConnectionStatusText()}
            <button 
              onClick={() => setIsConfigOpen(true)}
              className="config-btn"
              title="Configure Database Connection"
            >
              ⚙️
            </button>
          </div>
        </div>
        <LiveClock className="header-clock" />
      </header>

      <main className="app-main">
        <div className="main-grid">
          <section className="live-section">
            <PlaylistDisplay
              status={status}
              onStart={startPlaylist}
              onStop={stopPlaylist}
              onNext={nextItem}
            />
          </section>

          <section className="management-section">
            <PlaylistManager
              playlists={playlists}
              activePlaylist={activePlaylist}
              onCreatePlaylist={createPlaylist}
              onUpdatePlaylist={updatePlaylist}
              onDeletePlaylist={deletePlaylist}
              onAddItem={addPlaylistItem}
              onDeleteItem={deletePlaylistItem}
              onSetActive={handleSetActivePlaylist}
            />
          </section>
        </div>
      </main>

      <DatabaseConfig
        isOpen={isConfigOpen}
        onClose={() => setIsConfigOpen(false)}
        onConfigUpdate={handleConfigUpdate}
        currentConfig={dbConfig}
        connectionStatus={getConnectionStatus()}
      />
    </div>
  );
}

export default App;