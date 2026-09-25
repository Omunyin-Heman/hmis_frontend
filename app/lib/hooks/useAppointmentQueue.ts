"use client";

import { useEffect, useState } from "react";

export function useAppointmentQueue() {
  const [queue, setQueue] = useState<any[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const socket = new WebSocket(
      "ws://127.0.0.1:8000/ws/appointments/queue/"
    );

    socket.onopen = () => {
      console.log("✅ Appointment Queue Connected");
      setConnected(true);
    };

    socket.onclose = () => {
      console.log("❌ Appointment Queue Closed");
      setConnected(false);
    };

    socket.onerror = (error) => {
      console.error(error);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      setQueue((previous) => [...previous, data]);
    };

    return () => {
      socket.close();
    };
  }, []);

  return {
    queue,
    connected,
  };
}