import { useEffect, useState } from 'react';
import websocketService, { type WebSocketEvent, type WebSocketEventType } from '@/services/websocket';

interface UseWebSocketOptions {
  instanceToken?: string;
  instanceId?: string;
  autoConnect?: boolean;
  events?: WebSocketEventType[];
}

function useWebSocket(options: UseWebSocketOptions = {}) {
  const { instanceToken, instanceId, autoConnect = true, events = [] } = options;
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<WebSocketEvent | null>(null);
  const [events, setEvents] = useState<WebSocketEvent[]>([]);

  useEffect(() => {
    if (!autoConnect) return;

    // Connect to WebSocket
    websocketService.connect(instanceToken, instanceId);
    setIsConnected(websocketService.isConnected());

    // Subscribe to all events or specific events
    const unsubscribeCallbacks: (() => void)[] = [];

    if (events.length > 0) {
      events.forEach((eventType) => {
        const unsubscribe = websocketService.on(eventType, (event) => {
          setLastEvent(event);
          setEvents((prev) => [...prev.slice(-99), event]); // Keep last 100 events
        });
        unsubscribeCallbacks.push(unsubscribe);
      });
    } else {
      // Subscribe to all events
      const unsubscribe = websocketService.on('all', (event) => {
        setLastEvent(event);
        setEvents((prev) => [...prev.slice(-99), event]);
      });
      unsubscribeCallbacks.push(unsubscribe);
    }

    // Check connection status periodically
    const interval = setInterval(() => {
      setIsConnected(websocketService.isConnected());
    }, 1000);

    return () => {
      unsubscribeCallbacks.forEach((unsubscribe) => unsubscribe());
      clearInterval(interval);
    };
  }, [autoConnect, instanceToken, instanceId, events]);

  const connect = () => {
    websocketService.connect(instanceToken, instanceId);
    setIsConnected(websocketService.isConnected());
  };

  const disconnect = () => {
    websocketService.disconnect();
    setIsConnected(false);
  };

  const send = (data: unknown) => {
    websocketService.send(data);
  };

  return {
    isConnected,
    lastEvent,
    events,
    connect,
    disconnect,
    send,
    connectionState: websocketService.getState(),
  };
}

export default useWebSocket;
