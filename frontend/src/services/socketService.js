import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

const SOCKET_URL = import.meta.env.VITE_WS_URL || '/ws';

class SocketService {
  constructor() {
    this.client = null;
    this.subscriptions = new Map();
    this.isConnected = false;
    this.onConnectCallbacks = [];
    this.onDisconnectCallbacks = [];
  }

  /**
   * Connect to WebSocket server
   */
  connect(token, onConnect, onDisconnect) {
    if (this.client?.connected) {
      onConnect?.();
      return;
    }

    this.client = new Client({
      webSocketFactory: () => new SockJS(SOCKET_URL),
      connectHeaders: {
        Authorization: `Bearer ${token}`,
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
      debug: import.meta.env.DEV ? (msg) => console.debug('[STOMP]', msg) : null,
      onConnect: () => {
        console.log('[WebSocket] Connected');
        this.isConnected = true;
        this.onConnectCallbacks.forEach((cb) => cb());
        onConnect?.();
      },
      onDisconnect: () => {
        console.log('[WebSocket] Disconnected');
        this.isConnected = false;
        this.onDisconnectCallbacks.forEach((cb) => cb());
        onDisconnect?.();
      },
      onStompError: (frame) => {
        console.error('[WebSocket] STOMP error:', frame);
      },
    });

    this.client.activate();
  }

  /**
   * Disconnect from WebSocket server
   */
  disconnect() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
    this.subscriptions.clear();
    this.client?.deactivate();
    this.isConnected = false;
  }

  /**
   * Subscribe to a STOMP destination
   */
  subscribe(destination, callback) {
    if (!this.client?.connected) {
      // Queue subscription for when connected
      this.onConnectCallbacks.push(() => this.subscribe(destination, callback));
      return;
    }

    if (this.subscriptions.has(destination)) {
      this.subscriptions.get(destination).unsubscribe();
    }

    const subscription = this.client.subscribe(destination, (message) => {
      try {
        const data = JSON.parse(message.body);
        callback(data);
      } catch (e) {
        callback(message.body);
      }
    });

    this.subscriptions.set(destination, subscription);
    return subscription;
  }

  /**
   * Unsubscribe from a destination
   */
  unsubscribe(destination) {
    const sub = this.subscriptions.get(destination);
    if (sub) {
      sub.unsubscribe();
      this.subscriptions.delete(destination);
    }
  }

  /**
   * Send a message via STOMP
   */
  send(destination, payload) {
    if (!this.client?.connected) {
      console.warn('[WebSocket] Not connected, message not sent');
      return;
    }
    this.client.publish({
      destination,
      body: JSON.stringify(payload),
    });
  }

  /**
   * Subscribe to conversation messages
   */
  subscribeToConversation(conversationId, onMessage) {
    this.subscribe(`/topic/conversation/${conversationId}`, onMessage);
  }

  /**
   * Subscribe to typing indicators
   */
  subscribeToTyping(conversationId, onTyping) {
    this.subscribe(`/topic/conversation/${conversationId}/typing`, onTyping);
  }

  /**
   * Subscribe to read receipts
   */
  subscribeToReadReceipts(conversationId, onRead) {
    this.subscribe(`/topic/conversation/${conversationId}/read`, onRead);
  }

  /**
   * Subscribe to online status changes
   */
  subscribeToOnlineStatus(onStatus) {
    this.subscribe('/topic/online-status', onStatus);
  }

  /**
   * Subscribe to personal message queue
   */
  subscribeToUserQueue(username, onMessage) {
    this.subscribe(`/user/${username}/queue/messages`, onMessage);
  }

  /**
   * Send a chat message via WebSocket
   */
  sendMessage(payload) {
    this.send('/app/chat.send', payload);
  }

  /**
   * Send typing indicator
   */
  sendTyping(conversationId, typing) {
    this.send('/app/chat.typing', { conversationId, typing });
  }
}

// Singleton instance
export const socketService = new SocketService();
export default socketService;
