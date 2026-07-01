# 💬 ChatApp — Application de Messagerie Temps Réel

Application de messagerie complète, production-ready, inspirée de WhatsApp Web / Discord.

---

## Vue d'ensemble

| Couche | Technologie |
|--------|-------------|
| Frontend | React 18 + Vite + MUI + Socket.io-client |
| Backend | Spring Boot 3 + Java 21 + Spring Security + JWT |
| BDD | PostgreSQL 16 |
| Temps réel | Spring WebSocket + STOMP |
| Auth | JWT (Access + Refresh Token) |
| Infra | Docker + docker-compose |

---

## Architecture Globale

```
chatapp/
├── backend/                   # Spring Boot 3 Maven project
│   ├── src/main/java/com/chatapp/
│   │   ├── config/            # Security, WebSocket, CORS, Swagger
│   │   ├── controller/        # REST Controllers
│   │   ├── dto/               # Request/Response DTOs
│   │   ├── entity/            # JPA Entities
│   │   ├── exception/         # Global Exception Handler
│   │   ├── mapper/            # MapStruct Mappers
│   │   ├── repository/        # Spring Data JPA Repositories
│   │   ├── security/          # JWT Filter, UserDetailsService
│   │   ├── service/           # Business Logic Services
│   │   └── utils/             # Helpers, Constants
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── Dockerfile
│   └── pom.xml
│
├── frontend/                  # React + Vite
│   ├── src/
│   │   ├── assets/
│   │   ├── components/        # Reusable UI Components
│   │   ├── contexts/          # AuthContext, ThemeContext, SocketContext
│   │   ├── hooks/             # Custom hooks
│   │   ├── layouts/           # AppLayout, AuthLayout
│   │   ├── pages/             # Login, Register, Chat
│   │   ├── routes/            # PrivateRoute, PublicRoute
│   │   ├── services/          # Axios API services
│   │   ├── store/             # Redux Toolkit
│   │   ├── styles/            # Global CSS
│   │   ├── types/             # TypeScript-like JSDoc types
│   │   └── utils/             # Helpers, formatters
│   ├── Dockerfile
│   └── package.json
│
├── docker-compose.yml
├── README.md
└── .env.example
```

---

## Proposed Changes

### Backend — Spring Boot 3

#### [NEW] pom.xml
Dependencies: spring-boot-starter-web, spring-boot-starter-security, spring-boot-starter-data-jpa, spring-boot-starter-websocket, spring-boot-starter-validation, postgresql, jjwt (0.12.x), lombok, mapstruct, jackson

#### [NEW] Entity Layer
- `User.java` — id, name, username, email, password, online, lastSeen, createdAt, avatar
- `Message.java` — id, sender, receiver, content, status (SENT/DELIVERED/READ), timestamp
- `Conversation.java` — id, user1, user2, createdAt, lastMessage

#### [NEW] Repository Layer
- `UserRepository.java`
- `MessageRepository.java`
- `ConversationRepository.java`

#### [NEW] DTO Layer
- `RegisterRequest.java`, `LoginRequest.java`, `AuthResponse.java`
- `UserDto.java`, `MessageDto.java`, `ConversationDto.java`
- `SendMessageRequest.java`, `TypingNotification.java`

#### [NEW] Service Layer
- `AuthService.java` — register, login, logout, refresh
- `UserService.java` — getAll, getOnline, updateStatus, search
- `MessageService.java` — send, getHistory, markAsRead, paginate
- `ConversationService.java` — getOrCreate, getUserConversations

#### [NEW] Controller Layer
- `AuthController.java` — /api/auth/**
- `UserController.java` — /api/users/**
- `MessageController.java` — /api/messages/**
- `ProfileController.java` — /api/profile/**
- `ChatController.java` — WebSocket @MessageMapping

#### [NEW] Security Layer
- `JwtService.java` — generate, validate, extract claims
- `JwtAuthFilter.java` — OncePerRequestFilter
- `SecurityConfig.java` — SecurityFilterChain, CORS, CSRF
- `CustomUserDetailsService.java`

#### [NEW] WebSocket Config
- `WebSocketConfig.java` — configureMessageBroker, registerStompEndpoints
- Endpoints: /ws (SockJS), /topic/messages, /topic/online, /topic/typing

#### [NEW] Exception Handler
- `GlobalExceptionHandler.java` — @ControllerAdvice
- Custom exceptions: `UserNotFoundException`, `ConversationNotFoundException`, `InvalidTokenException`

---

### Frontend — React + Vite

#### [NEW] Core Setup
- `package.json` — React 18, Vite, MUI, Redux Toolkit, Axios, socket.io-client, @stomp/stompjs, react-router-dom, dayjs, react-hot-toast

#### [NEW] Contexts
- `AuthContext.jsx` — user state, login/logout actions
- `SocketContext.jsx` — STOMP connection, subscribe to topics
- `ThemeContext.jsx` — dark/light mode toggle

#### [NEW] Redux Store
- `authSlice.js` — user, token, isAuthenticated
- `chatSlice.js` — conversations, messages, activeConversation
- `usersSlice.js` — users list, online users

#### [NEW] Pages
- `LoginPage.jsx` — MUI form, JWT login, validation
- `RegisterPage.jsx` — MUI form, password strength, validation
- `ChatPage.jsx` — main layout (sidebar + chat area)

#### [NEW] Components
- `Sidebar/` — UserList, SearchBar, UserItem, OnlineIndicator
- `Chat/` — ChatHeader, MessageList, MessageBubble, MessageInput, TypingIndicator
- `Common/` — Avatar, Toast, LoadingSkeleton, EmptyState
- `Profile/` — ProfileModal, AvatarUpload

#### [NEW] Services
- `authService.js` — login, register, logout, refreshToken
- `userService.js` — getUsers, getOnline, searchUsers, updateProfile
- `messageService.js` — getHistory, sendMessage, markRead
- `socketService.js` — STOMP connect/disconnect, subscribe, send

#### [NEW] Hooks
- `useAuth.js`, `useSocket.js`, `useMessages.js`, `useUsers.js`
- `useTyping.js`, `useIntersectionObserver.js` (read receipts)

---

## Fonctionnalités Implémentées

| Feature | Statut |
|---------|--------|
| Inscription (nom, email, username, password BCrypt) | ✅ |
| Authentification JWT (access + refresh) | ✅ |
| Liste utilisateurs connectés temps réel | ✅ |
| Démarrer une conversation | ✅ |
| Historique messages (tri chronologique) | ✅ |
| Chat temps réel WebSocket/STOMP | ✅ |
| Déconnexion → status Offline | ✅ |
| Avatar utilisateur | ✅ |
| Barre de recherche | ✅ |
| Typing indicator | ✅ |
| Message lu (Seen/Delivered) | ✅ |
| Horodatage | ✅ |
| Dark Mode | ✅ |
| Responsive Design | ✅ |
| Toast Notifications | ✅ |
| Loading Skeleton | ✅ |
| Empty State | ✅ |
| Gestion erreurs | ✅ |
| Validation formulaire | ✅ |
| Password Strength | ✅ |
| Pagination historique | ✅ |
| Optimistic UI | ✅ |
| Déconnexion auto JWT expiré | ✅ |
| Docker + docker-compose | ✅ |
| README complet | ✅ |

---

## Plan d'exécution

1. **Backend** — pom.xml → entities → repos → DTOs → mappers → services → controllers → security → WebSocket → config
2. **Frontend** — setup Vite → store → contexts → services → pages → components → polish
3. **Docker** — Dockerfiles + docker-compose
4. **Docs** — README, .env.example, diagrammes UML en Mermaid
