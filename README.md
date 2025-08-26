# BracketBid

A comprehensive tournament management and silent auction platform built with Vue 3, TypeScript, and Node.js.

## 🏆 Features

- **Tournament Management**: Swiss, Round-Robin, and Single Elimination formats
- **Silent Auctions**: Real-time bidding with soft-close protection
- **Organization Management**: Multi-tenant architecture
- **Real-time Updates**: Socket.IO for live tournament and auction updates
- **Responsive Design**: Mobile-first approach with comprehensive theming
- **Kubernetes Ready**: Production-ready containerization

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- MySQL 8.0+ (for production)
- Redis (for caching and real-time features)

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd bracketbid
   ```

2. **Install dependencies**
   ```bash
   make install
   ```

3. **Start development servers**
   ```bash
   make dev
   ```

4. **Or use Docker Compose**
   ```bash
   make up
   ```

Visit:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3000
- API Health: http://localhost:3000/health

### Demo Credentials
- Email: `demo@bracketbid.com`
- Password: `password123`

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Vue 3 SPA     │    │   Node.js API   │    │     MySQL       │
│   (Frontend)    │◄───┤   (Backend)     │◄───┤   (Database)    │
│                 │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         └──────────────►│     Redis       │◄─────────────┘
                        │    (Cache)      │
                        └─────────────────┘
```

## 📁 Project Structure

```
bracketbid/
├── apps/
│   ├── web/                 # Vue 3 frontend application
│   │   ├── src/
│   │   │   ├── components/  # Reusable UI components
│   │   │   ├── views/       # Page components
│   │   │   ├── stores/      # Pinia state management
│   │   │   └── router/      # Vue Router configuration
│   │   ├── Dockerfile       # Frontend container
│   │   └── nginx.conf       # Nginx configuration
│   │
│   └── api/                 # Node.js backend API
│       ├── src/
│       │   ├── routes/      # API route handlers
│       │   ├── controllers/ # Business logic
│       │   ├── middleware/  # Express middleware
│       │   ├── config/      # Configuration files
│       │   └── utils/       # Utility functions
│       └── Dockerfile       # Backend container
│
├── k8s/                     # Kubernetes manifests
├── docker-compose.yml       # Local development setup
├── Makefile                # Development commands
└── README.md               # This file
```

## 🐳 Docker & Containers

### Build Images
```bash
make build-images
```

### Local Development with Docker
```bash
make up          # Start all services
make logs        # View logs
make down        # Stop services
make clean       # Clean up everything
```

### Individual Service Logs
```bash
make logs-api    # API logs
make logs-web    # Frontend logs
```

## ☸️ Kubernetes Deployment

### Deploy to Kubernetes
```bash
make k8s-apply
```

### Check Status
```bash
make k8s-status
```

### View Logs
```bash
make k8s-logs-api
make k8s-logs-web
```

### Remove from Kubernetes
```bash
make k8s-delete
```

## 🎨 Frontend Features

- **Modern Vue 3** with Composition API and TypeScript
- **Comprehensive UI Components** with shadcn/ui design system
- **Advanced Theming** with 6 color variants and dark/light modes
- **Responsive Design** optimized for mobile and desktop
- **State Management** with Pinia
- **Real-time Updates** via Socket.IO client

### Available Themes
- Default, Blue, Green, Rose, Orange, Violet
- Light, Dark, System preference modes
- CSS custom properties for easy customization

## 🔧 Backend Features

- **Express.js API** with TypeScript
- **Database ORM** using Drizzle ORM with MySQL
- **Authentication** with JWT tokens
- **Real-time Communication** via Socket.IO
- **Comprehensive Logging** with Winston
- **Rate Limiting** and security middleware
- **Health Checks** for container orchestration

## 🗄️ Database Schema

The application uses MySQL with the following main entities:
- **Users**: Authentication and profile information
- **Organizations**: Multi-tenant organization management
- **Events**: Container for tournaments and auctions
- **Tournaments**: Chess/game tournament management
- **Auctions**: Silent auction functionality
- **Lots**: Auction items
- **Bids**: Bidding system with real-time updates

## 🔐 Security

- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting on API endpoints
- CORS protection
- Helmet.js security headers
- Input validation with Zod
- SQL injection protection via ORM

## 📊 Monitoring & Health

All services include health check endpoints:
- Frontend: `/health`
- Backend: `/health` 
- Database: MySQL ping checks
- Redis: Redis ping checks

## 🧪 Testing

```bash
make test        # Run all tests
make lint        # Run linters
```

## 🚀 Deployment

### Environment Variables

**Backend (.env)**
```env
NODE_ENV=production
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=bracketbid
DB_PASSWORD=your-password
DB_NAME=bracketbid
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your-jwt-secret
CLIENT_URL=https://your-domain.com
```

**Frontend (.env)**
```env
VITE_API_URL=https://api.your-domain.com
```

### Production Considerations

- Use proper secrets management for JWT keys and database passwords
- Configure SSL/TLS certificates
- Set up database backups
- Configure monitoring and alerting
- Use a reverse proxy (nginx) for production
- Implement proper logging aggregation

## 📝 API Documentation

The API follows REST conventions with the following main endpoints:

- `POST /api/auth/login` - User authentication
- `GET /api/organizations` - List user organizations
- `GET /api/events` - List events
- `POST /api/tournaments` - Create tournament
- `POST /api/auctions` - Create auction
- `GET /health` - Health check

Real-time features use Socket.IO for:
- Tournament live updates
- Auction bidding
- Live scoring

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

---

**BracketBid** - Professional tournament management and silent auction platform