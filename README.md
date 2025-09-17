# Playout UI - Playlist Management System

A modern web application for managing timed playlists (schedules) with live time display and real-time playlist position tracking. Supports both traditional deployment and Docker containerization with runtime environment configuration.

![Playout UI Screenshot](playout-ui-screenshot.png)

*Screenshot showing the Playout UI interface with live clock, database connection status, and playlist management features.*

## Features

### 🕒 Live Time Display
- Real-time clock display in the header
- Supports both 12-hour and 24-hour formats
- Optional seconds display

### 📋 Playlist Management
- Create, edit, and delete playlists
- Add/remove items from playlists
- Set playlist as active
- Support for different content types (video, audio, image, text, break)
- Drag and drop reordering (planned)

### ▶️ Live Playback Control
- Start/stop playlist playback
- Real-time progress tracking
- Current and next item display
- Automatic progression through playlist items
- Loop playlist option
- Manual skip to next item

### 📊 Real-time Status
- Current item information and remaining time
- Overall playlist progress bar
- Total elapsed time tracking
- Next item preview

## Technology Stack

- **Frontend**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: CSS3 with CSS Grid and Flexbox
- **Icons**: Lucide React
- **Date/Time**: Day.js with plugins
- **State Management**: React Hooks (useState, useEffect, useCallback)

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn
- (Optional) CouchDB database for persistent storage

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd playout-ui
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (optional):
```bash
cp .env.example .env
```
Edit `.env` with your database credentials:
```env
VITE_COUCHDB_URL=your_couchdb_url_here
VITE_COUCHDB_DATABASE=playout_db
VITE_COUCHDB_USERNAME=your_username_here
VITE_COUCHDB_PASSWORD=your_secure_password_here
```

4. Start the development server:
```bash
npm run dev
```

5. Open your browser and navigate to `http://localhost:3000`

### Database Setup

The application supports multiple persistence options:

#### Option 1: CouchDB Database (Recommended)
- **Advantages**: Persistent storage, multi-device sync, backup capabilities
- **Setup**: Configure environment variables as shown above
- **CORS Configuration**: Enable CORS in CouchDB for browser access (see below)
- **Status**: Green dot in header shows "Database Connected"

##### CouchDB CORS Configuration

For the application to connect to CouchDB from the browser, CORS must be enabled:

**🚀 Automatic Configuration (Recommended)**

When running in Docker, the container automatically configures CORS if:
- CouchDB credentials are provided (`VITE_COUCHDB_URL`, `VITE_COUCHDB_USERNAME`, `VITE_COUCHDB_PASSWORD`)
- `AUTO_CONFIGURE_CORS=true` (default)

The container will configure:
- Enable CORS on CouchDB
- Set allowed origins (configurable via `CORS_ORIGINS`)
- Enable credentials and required headers
- Retry logic with visual feedback

To disable auto-configuration: `AUTO_CONFIGURE_CORS=false`

**Manual Configuration Options**

If auto-configuration fails or is disabled:

**Option A: Using Fauxton (CouchDB Admin Interface)**
1. Access Fauxton at `http://your-couchdb-server:5984/_utils`
2. Go to Configuration → CORS
3. Enable CORS and set:
   - **Origins**: `*` (or specific domains for production)
   - **Credentials**: `true`
   - **Methods**: `GET, PUT, POST, HEAD, DELETE`
   - **Headers**: `accept, authorization, content-type, origin, referer, x-requested-with`

**Option B: Using curl commands**
```bash
# Enable CORS
curl -X PUT http://admin:password@your-server:5984/_node/_local/_config/httpd/enable_cors -d '"true"'
curl -X PUT http://admin:password@your-server:5984/_node/_local/_config/cors/origins -d '"*"'
curl -X PUT http://admin:password@your-server:5984/_node/_local/_config/cors/credentials -d '"true"'
curl -X PUT http://admin:password@your-server:5984/_node/_local/_config/cors/methods -d '"GET, PUT, POST, HEAD, DELETE"'
curl -X PUT http://admin:password@your-server:5984/_node/_local/_config/cors/headers -d '"accept, authorization, content-type, origin, referer, x-requested-with"'
```

**Security Note**: For production deployments, set `CORS_ORIGINS` to specific domain(s) instead of `*`.

#### Option 2: Local Storage (Fallback)
- **Advantages**: No configuration needed, works offline
- **Limitations**: Data only stored locally, lost on browser data clear
- **Status**: Orange dot in header shows "Local Storage"

#### Option 3: No Persistence
- **Limitations**: Data lost on page refresh
- **Status**: Red dot in header shows "No Persistence"

The application automatically detects the best available option and falls back gracefully.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run typecheck` - Run TypeScript type checking
- `npm run lint` - Run ESLint

## Docker Deployment

### Quick Start

**Using Docker Compose (Recommended)**:
```bash
docker-compose up -d
```

**Using Docker directly**:
```bash
docker build -t playout-ui .
docker run -p 3000:80 playout-ui
```

### Environment Variables

Configure the application using environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_COUCHDB_URL` | CouchDB server URL | - |
| `VITE_COUCHDB_DATABASE` | Database name | `playout_db` |
| `VITE_COUCHDB_USERNAME` | Database username | `admin` |
| `VITE_COUCHDB_PASSWORD` | Database password | - |
| `PORT` | Internal nginx listen port | `80` |
| `HOST_PORT` | External host port mapping | `3000` |
| `AUTO_CONFIGURE_CORS` | Auto-configure CouchDB CORS | `true` |
| `CORS_ORIGINS` | CORS allowed origins | `*` |

### Docker Compose Examples

**Basic deployment**:
```yaml
version: '3.8'
services:
  playout-ui:
    build: .
    ports:
      - "3000:80"
    environment:
      - VITE_COUCHDB_URL=https://your-couchdb-server.com
      - VITE_COUCHDB_DATABASE=playout_db
      - VITE_COUCHDB_USERNAME=your_username
      - VITE_COUCHDB_PASSWORD=your_secure_password
```

**Custom port deployment**:
```yaml
version: '3.8'
services:
  playout-ui:
    build: .
    ports:
      - "8080:9090"
    environment:
      - PORT=9090
      - VITE_COUCHDB_URL=https://your-couchdb-server.com
      - VITE_COUCHDB_DATABASE=playout_db
      - VITE_COUCHDB_USERNAME=your_username
      - VITE_COUCHDB_PASSWORD=your_secure_password
```

**With local CouchDB**:
```bash
docker-compose --profile with-db up -d
```

### Environment File

Create a `.env` file for Docker Compose:

```env
VITE_COUCHDB_URL=https://your-couchdb-server.com
VITE_COUCHDB_DATABASE=playout_db
VITE_COUCHDB_USERNAME=your_username
VITE_COUCHDB_PASSWORD=your_secure_password
PORT=80
HOST_PORT=3000
```

### Health Check

The Docker container includes a health check endpoint:
```
GET /health
```

### Runtime Configuration

The application supports runtime environment configuration through Docker, which takes precedence over build-time variables. This allows for flexible deployment without rebuilding the image.

## Application Structure

```
src/
├── components/          # React components
│   ├── LiveClock.tsx   # Real-time clock display
│   ├── PlaylistDisplay.tsx  # Live playback control
│   └── PlaylistManager.tsx  # Playlist CRUD operations
├── hooks/              # Custom React hooks
│   ├── usePlaylistManager.ts  # Playlist management logic
│   └── usePlaylistPlayer.ts   # Playback control logic
├── types/              # TypeScript type definitions
│   └── playlist.ts     # Playlist-related types
├── utils/              # Utility functions
│   └── timeUtils.ts    # Time calculation utilities
├── data/               # Sample data
│   └── sampleData.ts   # Demo playlist data
├── App.tsx             # Main application component
├── App.css             # Application styles
└── main.tsx            # Application entry point
```

## Usage

### Creating a Playlist

1. Click "Create Playlist" in the Playlist Manager section
2. Enter a name and optional description
3. Click "Create" to save

### Adding Items to a Playlist

1. Click "Add Item" on any playlist card
2. Enter item details:
   - **Title**: Display name for the item
   - **Duration**: Length in minutes
   - **Description**: Optional content description
3. Click "Add" to save

### Starting Playback

1. Set a playlist as active by clicking the play icon in the playlist header
2. Use the playback controls in the Live section:
   - **Start**: Begin playlist playback
   - **Stop**: Stop current playback
   - **Next**: Skip to next item

### Monitoring Progress

The Live section displays:
- Current item title and remaining time
- Next upcoming item
- Overall playlist progress bar
- Total elapsed time

## Data Models

### Playlist
- `id`: Unique identifier
- `name`: Display name
- `description`: Optional description
- `items`: Array of playlist items
- `isActive`: Whether this playlist is currently active
- `startDate`: Creation/start date
- `loop`: Whether to repeat the playlist
- `createdAt`/`updatedAt`: Timestamps

### PlaylistItem
- `id`: Unique identifier
- `title`: Display name
- `duration`: Length in seconds
- `content`: Optional description
- `type`: Content type (video, audio, image, text, break)

### PlaylistStatus
- `currentItemIndex`: Index of current item
- `currentItem`: Current playlist item
- `nextItem`: Next playlist item
- `isPlaying`: Playback state
- `timeRemaining`: Seconds left in current item
- `totalElapsed`: Total seconds elapsed
- `playlistProgress`: Completion percentage

## Development

The application uses modern React patterns:

- **Functional Components**: All components use React function syntax
- **Hooks**: Custom hooks for state management and side effects
- **TypeScript**: Full type safety throughout the application
- **CSS Grid/Flexbox**: Modern layout techniques
- **Real-time Updates**: 1-second interval updates for time tracking
- **Database Integration**: CouchDB with automatic localStorage fallback

### Key Features

1. **Live Time Tracking**: Updates every second using `setInterval`
2. **Automatic Progression**: Items automatically advance when duration expires
3. **Real-time Progress**: Visual progress indicators update continuously
4. **Responsive Design**: Works on desktop and mobile devices
5. **Type Safety**: Full TypeScript coverage for better development experience
6. **Persistent Storage**: Automatic database persistence with graceful fallbacks

### Database Architecture

The application implements a hybrid persistence strategy:

```
┌─────────────────┐
│ Application     │
│ (React Hooks)   │
└─────────┬───────┘
          │
┌─────────▼───────┐
│ Playlist Service│
│ (Hybrid Layer)  │
└─────────┬───────┘
          │
    ┌─────▼─────┐
    │ Try       │
    │ CouchDB   │
    └─────┬─────┘
          │
    ┌─────▼─────┐
    │ Fallback  │
    │ localStorage│
    └───────────┘
```

**Service Layer Components:**
- `database.ts`: CouchDB client with nano library
- `localStorage.ts`: Browser localStorage implementation  
- `playlistService.ts`: Hybrid service that automatically selects best option

**Connection Status:**
- Visual indicator in header shows current persistence method
- Automatic failover ensures data is never lost
- All operations work regardless of persistence layer

## Future Enhancements

- Drag and drop playlist reordering
- Scheduled playlist automation
- Multiple playlist support
- Import/export playlists
- User authentication
- Playlist templates
- Advanced scheduling (daily/weekly repeats)
- Integration with external media sources
- Real-time collaboration
- Analytics and reporting

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

Copyright (c) 2025 Jonas Birmé