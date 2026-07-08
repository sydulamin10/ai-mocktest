import { useEffect, useMemo, useState } from 'react';

export default function useWebSocket(roomName) {
  const [socket, setSocket] = useState(null);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(`ws://${window.location.hostname}:8000/ws/realtime/${roomName}/`);
    ws.onopen = () => {
      console.log('WebSocket connected');
    };
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
    };
    ws.onclose = () => {
      console.log('WebSocket disconnected');
    };
    setSocket(ws);
    return () => ws.close();
  }, [roomName]);

  const sendMessage = useMemo(() => {
    return (payload) => {
      if (socket && socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify(payload));
      }
    };
  }, [socket]);

  return { socket, sendMessage, messages };
}
