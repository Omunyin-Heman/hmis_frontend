"use client";

import { useEffect, useRef } from "react";

const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL ||
  "ws://127.0.0.1:8000";

type DashboardMessage = Record<string, unknown>;

export default function useDashboardSocket(
  onMessage: (data: DashboardMessage) => void
) {
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    let mounted = true;

    const connect = () => {
      if (!mounted) return;

      const access = localStorage.getItem("access");

      // Do not connect if user is not authenticated
      if (!access) {
        console.log(
          "Dashboard WebSocket skipped: no access token."
        );
        return;
      }

      // Prevent duplicate sockets
      if (
        socketRef.current &&
        (socketRef.current.readyState === WebSocket.OPEN ||
          socketRef.current.readyState === WebSocket.CONNECTING)
      ) {
        return;
      }

      const socket = new WebSocket(
        `${WS_BASE}/ws/dashboard/`
      );

      socketRef.current = socket;

      socket.onopen = () => {
        console.log(
          "✅ Dashboard WebSocket Connected"
        );
      };

      socket.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          onMessage(data);
        } catch (err) {
          console.error(
            "Dashboard WebSocket JSON Error:",
            err
          );
        }
      };

      socket.onerror = (event) => {
        console.error("Dashboard WebSocket Error", {
          url: socket.url,
          readyState: socket.readyState,
          event,
        });
      };

      socket.onclose = (event) => {
        console.warn("Dashboard WebSocket Closed", {
          code: event.code,
          reason: event.reason,
          wasClean: event.wasClean,
        });

        socketRef.current = null;

        // Reconnect after 5 seconds
        if (mounted) {
          reconnectTimer.current = setTimeout(() => {
            connect();
          }, 5000);
        }
      };
    };

    connect();

    return () => {
      mounted = false;

      if (reconnectTimer.current) {
        clearTimeout(reconnectTimer.current);
      }

      if (socketRef.current) {
        socketRef.current.close();
      }
    };
  }, [onMessage]);
}