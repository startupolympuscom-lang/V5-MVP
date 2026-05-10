import * as Ably from 'ably';
import { useEffect, useState } from 'react';
import { api } from '../services/api';

let globalAblyInstance: Ably.Realtime | null = null;
let globalAblyPromise: Promise<Ably.Realtime | null> | null = null;

const getAblyInstance = async (): Promise<Ably.Realtime | null> => {
  if (globalAblyInstance) return globalAblyInstance;
  if (globalAblyPromise) return globalAblyPromise;

  globalAblyPromise = (async () => {
    try {
      const data = await api.get('/api/ably-token');
      const key = data?.key;
      
      if (!key || key === 'mock-key' || !key.includes(':')) return null;

      globalAblyInstance = new Ably.Realtime({ key });
      return globalAblyInstance;
    } catch (e: any) {
      if (e?.message === 'SERVER_RESTARTING') return null;
      console.error("Failed to init Ably:", e);
      return null;
    }
  })();

  return globalAblyPromise;
};

export function useAbly(channelName: string) {
  const [channel, setChannel] = useState<Ably.RealtimeChannel | null>(null);
  const [messages, setMessages] = useState<any[]>([]);

  useEffect(() => {
    // Reset messages when channel changes
    setMessages([]);
    
    const fetchMessages = async () => {
      try {
        const data = await api.get(`/api/messages/${channelName}`);
        if (Array.isArray(data)) {
          // Map DB messages to Ably message format
          const formattedMessages = data.map((m: any) => {
            let timestamp = Date.now();
            if (m.createdAt) {
              const parsed = new Date(m.createdAt).getTime();
              if (!isNaN(parsed)) {
                timestamp = parsed;
              } else if (typeof m.createdAt === 'string') {
                // Try parsing PostgreSQL timestamp string
                const isoString = m.createdAt.replace(' ', 'T') + 'Z';
                const parsedIso = new Date(isoString).getTime();
                if (!isNaN(parsedIso)) timestamp = parsedIso;
              }
            }
            const senderName = m.senderName || m.sendername || 'Unknown';
            return {
              data: { text: m.content, clientId: senderName, timestamp },
              clientId: senderName,
              timestamp
            };
          });
          setMessages(formattedMessages);
        }
      } catch (err: any) {
        if (err?.message === 'SERVER_RESTARTING') return;
        console.error('Failed to fetch messages', err);
      }
    };
    fetchMessages();

    let isMounted = true;
    let newChannel: Ably.RealtimeChannel | null = null;

    const initAbly = async () => {
      const ably = await getAblyInstance();
      if (!ably || !isMounted) return;

      newChannel = ably.channels.get(channelName);
      setChannel(newChannel);

      newChannel.subscribe((message) => {
        let msgData = message.data;
        if (typeof msgData === 'string') {
          try {
            msgData = JSON.parse(msgData);
          } catch (e) {
            msgData = { text: msgData, clientId: message.clientId || 'Unknown', timestamp: message.timestamp };
          }
        }
        const formattedMessage = {
          ...message,
          data: msgData,
          clientId: msgData.clientId || message.clientId || 'Unknown',
          timestamp: msgData.timestamp || message.timestamp || Date.now()
        };
        setMessages((prev) => [...prev, formattedMessage]);
      });
    };

    initAbly();
    
    return () => {
      isMounted = false;
      if (newChannel) {
        try {
          newChannel.unsubscribe();
          if (newChannel.state === 'attached') {
            newChannel.detach().catch((err: any) => {
              console.debug('Ably detach error:', err);
            });
          } else if (newChannel.state === 'attaching') {
            newChannel.once('attached', () => {
              newChannel?.detach().catch((err: any) => {
                console.debug('Ably deferred detach error:', err);
              });
            });
          }
        } catch (e) {
          console.debug('Ably cleanup error:', e);
        }
      }
    };
  }, [channelName]);

  const sendMessage = async (text: string, clientId: string) => {
    // Save to DB
    try {
      await api.post(`/api/messages/${channelName}`, { content: text });
    } catch (err: any) {
      if (err?.message !== 'SERVER_RESTARTING') {
        console.error('Failed to save message', err);
      }
    }

    if (channel) {
      channel.publish('message', { text, clientId, timestamp: Date.now() });
    } else {
      const now = Date.now();
      setMessages((prev) => [...prev, { data: { text, clientId, timestamp: now }, clientId, timestamp: now }]);
    }
  };

  const publish = (name: string, data: any) => {
    if (channel) {
      channel.publish(name, data);
    }
  };

  const subscribe = (callback: (message: Ably.InboundMessage) => void) => {
    if (channel) {
      channel.subscribe(callback);
      return () => channel.unsubscribe(callback);
    }
  };

  return { messages, sendMessage, publish, subscribe, channel };
}
