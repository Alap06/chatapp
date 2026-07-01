# 💬 ChatApp — Application de Messagerie Instantanée

> Application de messagerie temps réel, production-ready, inspirée de WhatsApp Web et Discord.
> Développée avec **Spring Boot 3** + **React 18** + **WebSocket STOMP** + **JWT**.

![Version](https://img.shields.io/badge/version-1.0.0-6C63FF)
![Java](https://img.shields.io/badge/Java-21-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.5-green)
![React](https://img.shields.io/badge/React-18.3-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED)

---

## 📋 Table des Matières

1. [Présentation](#présentation)
2. [Architecture](#architecture)
3. [Fonctionnalités](#fonctionnalités)
4. [Stack Technique](#stack-technique)
5. [Installation](#installation)
6. [Configuration](#configuration)
7. [Lancement](#lancement)
8. [API REST](#api-rest)
9. [WebSocket](#websocket)
10. [JWT](#jwt)
11. [Architecture DB](#base-de-données)
12. [Choix Techniques](#choix-techniques)
13. [Sécurité](#sécurité)

---

## 🎯 Présentation

ChatApp est une application de messagerie instantanée complète permettant à des utilisateurs de discuter en temps réel. Elle implémente toutes les fonctionnalités d'une vraie application de messagerie moderne :

- Authentification sécurisée (JWT avec refresh tokens)
- Messagerie temps réel (WebSocket STOMP)
- Indicateur de frappe (typing indicator)
- Statut de lecture (Sent / Delivered / Read)
- Statut en ligne / hors ligne en temps réel
- Thème dynamique (Dark / Light Mode)
- Design Glassmorphism inspiré de Discord/WhatsApp

---

## 🏗️ Architecture

```
chatapp/
├── backend/                    # Spring Boot 3 (Java 21)
│   └── src/main/java/com/chatapp/
│       ├── config/             # SecurityConfig, WebSocketConfig
│       ├── controller/         # AuthController, UserController, ChatController...
│       ├── dto/                # Request/Response/WebSocket DTOs
│       ├── entity/             # User, Message, Conversation, MessageStatus
│       ├── exception/          # GlobalExceptionHandler, Custom exceptions
│       ├── mapper/             # MapStruct mappers
│       ├── repository/         # JPA Repositories
│       ├── security/           # JwtService, JwtAuthFilter, CustomUserDetailsService
│       └── service/            # AuthService, UserService, MessageService...
│
├── frontend/                   # React 18 + Vite
│   └── src/
│       ├── components/
│       │   ├── Chat/           # ChatArea, MessageList, MessageBubble, MessageInput, TypingIndicator
│       │   ├── Sidebar/        # Sidebar, UserSearchModal
│       │   └── Profile/        # ProfileModal
│       ├── contexts/           # ThemeContext
│       ├── hooks/              # useAuth, useSocket, useTyping
│       ├── pages/              # LoginPage, RegisterPage, ChatPage
│       ├── services/           # api.js, authService, userService, messageService, socketService
│       ├── store/              # Redux: authSlice, chatSlice, usersSlice
│       └── utils/              # helpers.js
│
├── scripts/                    # init.sql
├── docs/                       # Postman collection
├── docker-compose.yml
└── .env.example
```

### Flux de données

```
Client React
  ↓ HTTP (Axios + JWT)
Spring Boot REST Controllers
  ↓
Services (Business Logic)
  ↓
Repositories (Spring Data JPA)
  ↓
PostgreSQL

Client React ←→ WebSocket (STOMP/SockJS) ←→ ChatController ←→ SimpMessagingTemplate
```

---

## 🌟 Fonctionnalités

### Obligatoires
| Feature | Implémentation |
|---------|---------------|
| Création de compte | `POST /api/auth/register` + BCrypt |
| Authentification JWT | Access Token (24h) + Refresh Token (7j) |
| Liste utilisateurs connectés | WebSocket `/topic/online-status` |
| Démarrer une conversation | `POST /api/conversations/start/{id}` (idempotent) |
| Historique messages | `GET /api/messages/{conversationId}?page=0&size=50` |
| Chat Temps Réel | WebSocket `/app/chat.send` → `/topic/conversation/{id}` |
| Déconnexion → Offline | `POST /api/auth/logout` + status WebSocket broadcast |

### Bonus
| Feature | Implémentation |
|---------|---------------|
| Avatar utilisateur | URL avatar stockée en DB + affichage MUI Avatar |
| Barre de recherche | `GET /api/users?search=query` + filtre côté client |
| Typing indicator | WebSocket `/app/chat.typing` + debounce 1.5s |
| Message lu (Seen/Read) | Status enum SENT→DELIVERED→READ + icônes DoneAll |
| Horodatage | dayjs formatage FR + groupes par date |
| Dark Mode | CSS variables + ThemeContext + localStorage |
| Responsive Design | MUI breakpoints + sidebar mobile |
| Toast Notifications | react-hot-toast |
| Loading Skeleton | MUI Skeleton |
| Empty State | Illustrations SVG + textes |
| Gestion erreurs | GlobalExceptionHandler + Axios interceptors |
| Validation formulaire | Bean Validation (Jakarta) + client-side |
| Password Strength | LinearProgress coloré |
| Pagination historique | Page/Size params |
| Optimistic UI | addOptimisticMessage → Redux → WebSocket confirm |
| Déconnexion auto JWT | Axios 401 interceptor → refresh → logout |

---

## 🛠️ Stack Technique

### Backend
| Technologie | Version | Rôle |
|-------------|---------|------|
| Java | 21 | Langage (LTS) |
| Spring Boot | 3.2.5 | Framework |
| Spring Security | 6.x | Auth & CORS |
| Spring Data JPA | 3.x | ORM |
| Spring WebSocket | 3.x | STOMP WebSocket |
| PostgreSQL | 16 | Base de données |
| jjwt | 0.12.5 | JWT tokens |
| Lombok | 1.18.32 | Réduction boilerplate |
| MapStruct | 1.5.5 | Mapping DTO/Entity |
| Bean Validation | 3.x | Validation |

### Frontend
| Technologie | Version | Rôle |
|-------------|---------|------|
| React | 18.3 | UI Framework |
| Vite | 5.x | Build tool (HMR ultra-rapide) |
| React Router | 6.x | Routing |
| Redux Toolkit | 2.x | State management |
| MUI (Material UI) | 5.x | Design system |
| Axios | 1.7 | HTTP client |
| @stomp/stompjs | 7.x | WebSocket client |
| SockJS | 1.6 | WebSocket fallback |
| dayjs | 1.11 | Date formatting |
| react-hot-toast | 2.4 | Notifications |

---

## 🚀 Installation

### Prérequis
- Java 21+
- Maven 3.9+
- Node.js 20+
- PostgreSQL 16 (ou Docker)
- Docker + Docker Compose (optionnel)

### Option 1 — Docker (Recommandée)

```bash
# Cloner le projet
git clone <repo-url>
cd chatapp

# Lancer tout l'environnement
docker-compose up --build

# L'application sera disponible sur :
# Frontend: http://localhost:80
# Backend:  http://localhost:8081

### Comptes de Test Inclus
La base de données est automatiquement remplie avec ces comptes de test. Le mot de passe pour tous les comptes est **Password1!**
- `alice`
- `bob`
- `charlie`
```

### Option 2 — Développement local

#### 1. PostgreSQL
```sql
CREATE DATABASE chatapp;
CREATE USER chatapp_user WITH PASSWORD 'chatapp_pass';
GRANT ALL PRIVILEGES ON DATABASE chatapp TO chatapp_user;
```

#### 2. Backend
```bash
cd backend

# Copier et configurer les variables
cp ../.env.example .env

# Lancer
./mvnw spring-boot:run

# Backend disponible sur http://localhost:8080
```

#### 3. Frontend
```bash
cd frontend

# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Frontend disponible sur http://localhost:5173
```

---

## ⚙️ Configuration

### Variables d'environnement Backend

| Variable | Défaut | Description |
|----------|--------|-------------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/chatapp` | URL PostgreSQL |
| `DB_USERNAME` | `chatapp_user` | Utilisateur DB |
| `DB_PASSWORD` | `chatapp_pass` | Mot de passe DB |
| `JWT_SECRET` | (voir .env.example) | Clé HMAC-SHA256 (64 hex chars) |
| `JWT_EXPIRATION` | `86400000` | Durée access token (ms) = 24h |
| `JWT_REFRESH_EXP` | `604800000` | Durée refresh token (ms) = 7j |
| `CORS_ORIGINS` | `http://localhost:5173` | Origins autorisées |

### Variables Frontend

| Variable | Défaut | Description |
|----------|--------|-------------|
| `VITE_API_URL` | `/api` | URL de l'API REST |
| `VITE_WS_URL` | `/ws` | URL WebSocket |

---

## 🌐 API REST

### Authentification
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `POST` | `/api/auth/register` | Créer un compte | Non |
| `POST` | `/api/auth/login` | Se connecter | Non |
| `POST` | `/api/auth/logout` | Se déconnecter | Oui |
| `POST` | `/api/auth/refresh` | Rafraîchir le token | Non |

### Utilisateurs
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/users` | Liste tous les users (+ ?search=) | Oui |
| `GET` | `/api/users/online` | Users en ligne | Oui |
| `GET` | `/api/users/{id}` | User par ID | Oui |
| `GET` | `/api/users/profile` | Profil actuel | Oui |
| `PUT` | `/api/users/profile` | Modifier profil | Oui |

### Conversations
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/conversations` | Mes conversations | Oui |
| `POST` | `/api/conversations/start/{userId}` | Démarrer/récupérer conv | Oui |
| `GET` | `/api/conversations/{id}` | Conv par ID | Oui |

### Messages
| Méthode | Endpoint | Description | Auth |
|---------|----------|-------------|------|
| `GET` | `/api/messages/{convId}` | Historique paginé | Oui |
| `POST` | `/api/messages` | Envoyer (REST fallback) | Oui |
| `PUT` | `/api/messages/{convId}/read` | Marquer comme lu | Oui |

---

## 🔌 WebSocket

### Connexion
```javascript
const client = new Client({
  webSocketFactory: () => new SockJS('/ws'),
  connectHeaders: { Authorization: `Bearer ${token}` }
});
client.activate();
```

### Topics

| Topic | Description |
|-------|-------------|
| `/topic/conversation/{id}` | Messages d'une conversation |
| `/topic/conversation/{id}/typing` | Indicateur de frappe |
| `/topic/conversation/{id}/read` | Accusés de lecture |
| `/topic/online-status` | Changements de statut |
| `/user/{username}/queue/messages` | Messages personnels |

### Destinations (App → Serveur)

| Destination | Payload | Description |
|------------|---------|-------------|
| `/app/chat.send` | `SendMessageRequest` | Envoyer un message |
| `/app/chat.typing` | `TypingNotification` | Indicateur frappe |

---

## 🔐 JWT

### Implémentation

```
1. Client → POST /api/auth/login { username, password }
2. Serveur → { accessToken (24h), refreshToken (7j), user }
3. Client stocke les tokens dans localStorage
4. Chaque requête → Authorization: Bearer {accessToken}
5. Si 401 → Client envoie le refreshToken pour obtenir un nouveau accessToken
6. Si refresh échoue → logout automatique
```

### Sécurité JWT
- Algorithme : **HMAC-SHA256** (HS256)
- Secret : clé 256-bit (32 bytes minimum)
- Access Token : **24 heures**
- Refresh Token : **7 jours**
- Rotation des tokens à chaque refresh

---

## 🗄️ Base de Données

### Schéma

```sql
users
  id BIGSERIAL PK
  name VARCHAR(100)
  username VARCHAR(50) UNIQUE
  email VARCHAR(150) UNIQUE
  password VARCHAR(255)        -- BCrypt hash
  avatar VARCHAR(500)
  online BOOLEAN DEFAULT FALSE
  last_seen TIMESTAMP
  created_at TIMESTAMP

conversations
  id BIGSERIAL PK
  user1_id BIGINT FK → users
  user2_id BIGINT FK → users
  last_message_id BIGINT FK → messages
  created_at TIMESTAMP
  updated_at TIMESTAMP
  UNIQUE(user1_id, user2_id)   -- Un seul canal par paire

messages
  id BIGSERIAL PK
  sender_id BIGINT FK → users
  receiver_id BIGINT FK → users
  conversation_id BIGINT FK → conversations
  content TEXT
  status VARCHAR(20)           -- SENT | DELIVERED | READ
  timestamp TIMESTAMP
```

---

## 🎨 Choix Techniques

### Pourquoi WebSocket STOMP ?
STOMP (Simple Text Oriented Messaging Protocol) offre un niveau d'abstraction au-dessus du WebSocket brut : abonnements nommés, headers, destinations. Spring Boot supporte nativement STOMP avec un broker en mémoire, ce qui évite un message broker externe (Redis, RabbitMQ) pour ce scale.

### Pourquoi Redux Toolkit ?
Le state management d'une application de chat est complexe : conversations, messages par conversation, statut en ligne, typing par conversation... Redux Toolkit simplifie ce state avec un minimum de boilerplate via `createSlice`.

### Pourquoi MapStruct ?
MapStruct génère le code de mapping DTO/Entity à la compilation, offrant des performances comparables au mapping manuel sans le code répétitif. Compatible avec Lombok via la configuration `annotationProcessorPaths`.

### Pourquoi Optimistic UI ?
Pour une UX fluide, les messages sont affichés immédiatement côté client avant confirmation serveur. L'ID optimiste est réconcilié avec l'ID réel reçu via WebSocket.

### Pourquoi BCrypt strength 12 ?
Coût 12 = ~300ms par hash, équilibre sécurité/performance adapté aux applications web.

---

## 🔒 Sécurité

- **HTTPS** : Configurez un reverse proxy (Nginx) avec certificat TLS en production
- **JWT Secret** : Minimum 256 bits, stocké en variable d'environnement
- **BCrypt** : Strength 12 pour résistance aux brute-force
- **CORS** : Liste blanche d'origines configurables
- **CSRF** : Désactivé (stateless JWT, pas de sessions)
- **Input Validation** : Bean Validation côté serveur + validation JS côté client
- **SQL Injection** : Paramètres JPA PreparedStatement
- **XSS** : Aucun innerHTML utilisé, React escaping automatique

---

## 📊 Diagrammes

### Séquence — Envoi d'un message

```
Client A     Frontend A    Backend    WebSocket    Frontend B    Client B
   |             |            |           |            |             |
   |--[type]---->|            |           |            |             |
   |             |--[STOMP/app/chat.typing]->|         |             |
   |             |            |<-broadcast->/topic/{id}/typing       |
   |             |            |           |----------->|             |
   |             |            |           |            |--[typing]-->|
   |             |            |           |            |             |
   |--[send]---->|            |           |            |             |
   |             |--[optimistic add]       |            |             |
   |             |--[STOMP/app/chat.send]->|            |             |
   |             |            |--[save DB]|            |             |
   |             |            |--[broadcast]->/topic/{id}            |
   |             |<-[confirm message]      |            |             |
   |             |            |           |----------->|             |
   |             |            |           |            |--[message]->|
```

---

## 🤝 Contribution

1. Fork le projet
2. Créer une branche (`git checkout -b feature/ma-feature`)
3. Committer (`git commit -m 'feat: ajout ma feature'`)
4. Pusher (`git push origin feature/ma-feature`)
5. Ouvrir une Pull Request

---

## 📄 Licence

MIT © ChatApp Team 2024
