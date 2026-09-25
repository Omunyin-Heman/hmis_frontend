"use client";

import { useEffect, useRef } from "react";

const WS_BASE =
  process.env.NEXT_PUBLIC_WS_URL ||
  "ws://127.0.0.1:8000";

export default function useDashboardSocket(
  onMessage: (data: any) => void
) {
  const callbackRef = useRef(onMessage);
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  /*
   * Always keep the latest callback.
   */
  useEffect(() => {
    callbackRef.current = onMessage;
  }, [onMessage]);

  useEffect(() => {
    let mounted = true;

    const connect = () => {
      if (!mounted) {
        return;
      }

      /*
       * Prevent duplicate connections.
       */
      if (
        socketRef.current &&
        (
          socketRef.current.readyState ===
            WebSocket.CONNECTING ||
          socketRef.current.readyState ===
            WebSocket.OPEN
        )
      ) {
        return;
      }

      const wsUrl =
        `${WS_BASE}/ws/dashboard/`;

      console.log(
        "🚀 Connecting WebSocket:",
        wsUrl
      );

      const socket =
        new WebSocket(wsUrl);

      socketRef.current = socket;

      socket.onopen = () => {
        if (!mounted) {
          socket.close();
          return;
        }

        console.log(
          "✅ Dashboard WebSocket connected"
        );
      };

      socket.onmessage = (event) => {
        if (!mounted) {
          return;
        }

        try {
          const data =
            JSON.parse(event.data);

          console.log(
            "📡 Dashboard WebSocket message:",
            data
          );

          callbackRef.current(data);
        } catch (error) {
          console.error(
            "Invalid Dashboard WebSocket message:",
            event.data,
            error
          );
        }
      };

      socket.onerror = () => {
        /*
         * Browser WebSocket errors normally provide
         * very little useful information. The close
         * handler contains the useful diagnostics.
         */
        console.warn(
          "⚠️ Dashboard WebSocket transport error"
        );
      };

      socket.onclose = (event) => {
        console.log(
          "🔌 Dashboard WebSocket closed:",
          event.code,
          event.reason || "(no reason)"
        );

        if (
          socketRef.current === socket
        ) {
          socketRef.current = null;
        }

        /*
         * Do not reconnect after component cleanup.
         */
        if (!mounted) {
          return;
        }

        /*
         * Reconnect after 5 seconds.
         */
        reconnectTimerRef.current =
          setTimeout(() => {
            connect();
          }, 5000);
      };
    };

    connect();

    return () => {
      mounted = false;

      if (
        reconnectTimerRef.current
      ) {
        clearTimeout(
          reconnectTimerRef.current
        );

        reconnectTimerRef.current = null;
      }

      const socket =
        socketRef.current;

      socketRef.current = null;

      if (
        socket &&
        (
          socket.readyState ===
            WebSocket.CONNECTING ||
          socket.readyState ===
            WebSocket.OPEN
        )
      ) {
        socket.close();
      }
    };
  }, []);
}