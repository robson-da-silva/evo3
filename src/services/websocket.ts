/**
 * WebSocket Service
 * Handles real-time communication with Evolution GO API via WebSocket
 */

import useAuthStore from '@/store/authStore';

export type WebSocketEventType =
  | 'connection.update'
  | 'messages.upsert'
  | 'messages.update'
  | 'messages.delete'
  | 'send.message'
  | 'chats.update'
  | 'presence.update'
  | 'contacts.update'
  | 'groups.update';

export interface WebSocketEvent {
  event: WebSocketEventType;
  instance: string;
  data: unknown;
  timestamp: number;
}

type EventCallback = (event: WebSocketEvent) => void;

class WebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 3000;
  private listeners: Map<WebSocketEventType, Set<EventCallback>> = new Map();
  private isConnecting = false;

  /**
   * Connect to WebSocket server
   */
  connect(instanceToken?: string, instanceId?: string): void {
    if (this.ws?.readyState === WebSocket.OPEN || this.isConnecting) {
      return;
    }

    this.isConnecting = true;
    const authStore = useAuthStore.getState();
    const { apiUrl, apiKey } = authStore;

    if (!apiUrl || !apiKey) {
      console.error('API URL or API Key not found');
      this.isConnecting = false;
      return;
    }

    try {
      // Convert http:// to ws:// and https:// to wss://
      const wsUrl = apiUrl.replace(/^http/, 'ws');
      const token = instanceToken || apiKey;
      const url = `${wsUrl}/ws?token=${token}${instanceId ? `&instanceId=${instanceId}` : ''}`;

      this.ws = new WebSocket(url);

      this.ws.onopen = () => {
        console.log('WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.emit('connection.update', {
          event: 'connection.update',
          instance: instanceId || 'all',
          data: { status: 'connected' },
          timestamp: Date.now(),
        });
      };

      this.ws.onmessage = (message) => {
        try {
          const event: WebSocketEvent = JSON.parse(message.data);
          this.handleEvent(event);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

      this.ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        this.isConnecting = false;
      };

      this.ws.onclose = () => {
        console.log('WebSocket disconnected');
        this.isConnecting = false;
        this.attemptReconnect(instanceToken, instanceId);
      };
    } catch (error) {
      console.error('Error connecting to WebSocket:', error);
      this.isConnecting = false;
    }
  }

  /**
   * Attempt to reconnect to WebSocket
   */
  private attemptReconnect(instanceToken?: string, instanceId?: string): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    setTimeout(() => {
      this.connect(instanceToken, instanceId);
    }, this.reconnectDelay);
  }

  /**
   * Handle incoming WebSocket event
   */
  private handleEvent(event: WebSocketEvent): void {
    const callbacks = this.listeners.get(event.event);
    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(event);
        } catch (error) {
          console.error('Error in event callback:', error);
        }
      });
    }

    // Also notify all listeners for 'all' events
    const allCallbacks = this.listeners.get('all' as WebSocketEventType);
    if (allCallbacks) {
      allCallbacks.forEach((callback) => {
        try {
          callback(event);
        } catch (error) {
          console.error('Error in event callback:', error);
        }
      });
    }
  }

  /**
   * Subscribe to WebSocket events
   */
  on(eventType: WebSocketEventType | 'all', callback: EventCallback): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType)!.add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(eventType);
      if (callbacks) {
        callbacks.delete(callback);
      }
    };
  }

  /**
   * Emit event to listeners (for internal use)
   */
  private emit(eventType: WebSocketEventType, event: WebSocketEvent): void {
    this.handleEvent(event);
  }

  /**
   * Send message through WebSocket
   */
  send(data: unknown): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
      console.warn('WebSocket is not connected');
    }
  }

  /**
   * Disconnect from WebSocket
   */
  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.listeners.clear();
    this.reconnectAttempts = 0;
  }

  /**
   * Check if WebSocket is connected
   */
  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  /**
   * Get connection state
   */
  getState(): 'connecting' | 'connected' | 'disconnected' {
    if (this.isConnecting) return 'connecting';
    if (this.ws?.readyState === WebSocket.OPEN) return 'connected';
    return 'disconnected';
  }
}

// Export singleton instance
export const websocketService = new WebSocketService();
export default websocketService;
