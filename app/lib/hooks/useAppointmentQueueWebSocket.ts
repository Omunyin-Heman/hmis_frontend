"use client";

import { useEffect, useRef } from "react";

export interface QueueUpdate {
  event: string;
  appointment_id: number;
  patient: string;
  provider: string | null;
  status: string;
  queue_number: number | null;
  appointment_date: string;
  appointment_time: string;
}

interface UseAppointmentQueueWebSocketProps {
  onUpdate?: (update: QueueUpdate) => void;
}

export function useAppointmentQueueWebSocket({
  onUpdate,
}: UseAppointmentQueueWebSocketProps) {
  const socketRef = useRef<WebSocket | null>(null);

  const onUpdateRef = useRef(onUpdate);

  const reconnectTimeoutRef =
    useRef<ReturnType<typeof setTimeout> | null>(null);

  const reconnectAttemptsRef = useRef(0);

  const isMountedRef = useRef(true);

  /*
   * Always keep the latest callback.
   */
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  useEffect(() => {
    isMountedRef.current = true;

    const connect = () => {
      if (!isMountedRef.current) {
        return;
      }

      /*
       * Prevent duplicate connections.
       */
      if (
        socketRef.current &&
        (
          socketRef.current.readyState === WebSocket.OPEN ||
          socketRef.current.readyState === WebSocket.CONNECTING
        )
      ) {
        console.log(
          "ℹ️ Appointment WebSocket already connected/connecting"
        );

        return;
      }

      const protocol =
        window.location.protocol === "https:"
          ? "wss:"
          : "ws:";

      /*
       * Local development:
       * 127.0.0.1:8000
       *
       * Production:
       * NEXT_PUBLIC_WS_HOST should contain
       * your Django WebSocket host.
       */
      const hostname =
        process.env.NEXT_PUBLIC_WS_HOST ||
        "127.0.0.1";

      const socketUrl =
        `${protocol}//${hostname}:8000/ws/appointments/`;

      console.log(
        "🔌 Connecting appointment WebSocket:",
        socketUrl
      );

      const socket = new WebSocket(socketUrl);

      socketRef.current = socket;

      /*
       * --------------------------------------------------
       * OPEN
       * --------------------------------------------------
       */
      socket.onopen = () => {
        if (!isMountedRef.current) {
          return;
        }

        console.log(
          "✅ Appointment WebSocket connected"
        );

        /*
         * Connection succeeded.
         * Reset exponential backoff.
         */
        reconnectAttemptsRef.current = 0;
      };

      /*
       * --------------------------------------------------
       * MESSAGE
       * --------------------------------------------------
       */
      socket.onmessage = (event) => {
        try {
          const update: QueueUpdate =
            JSON.parse(event.data);

          console.log(
            "📡 Queue update:",
            update
          );

          /*
           * Only process messages that look like
           * appointment queue updates.
           */
          if (
            update &&
            typeof update === "object" &&
            "event" in update
          ) {
            onUpdateRef.current?.(update);
          } else {
            console.warn(
              "⚠️ Ignoring unknown WebSocket message:",
              update
            );
          }
        } catch (error) {
          console.error(
            "❌ Invalid WebSocket message:",
            error,
            event.data
          );
        }
      };

      /*
       * --------------------------------------------------
       * ERROR
       * --------------------------------------------------
       *
       * Browser WebSocket error events often contain
       * very little information and may appear as {}.
       *
       * The important diagnostic information is the
       * socket URL and readyState.
       */
      socket.onerror = () => {
        console.error(
          "❌ Appointment WebSocket error",
          {
            url: socket.url,
            readyState: socket.readyState,
            readyStateText:
              socket.readyState === WebSocket.CONNECTING
                ? "CONNECTING"
                : socket.readyState === WebSocket.OPEN
                ? "OPEN"
                : socket.readyState === WebSocket.CLOSING
                ? "CLOSING"
                : "CLOSED",
          }
        );
      };

      /*
       * --------------------------------------------------
       * CLOSE
       * --------------------------------------------------
       */
      socket.onclose = (event) => {
        console.warn(
          "⚠️ Appointment WebSocket disconnected:",
          {
            code: event.code,
            reason: event.reason,
            wasClean: event.wasClean,
            url: socket.url,
          }
        );

        /*
         * Only clear the ref if this is still
         * the active socket.
         */
        if (socketRef.current === socket) {
          socketRef.current = null;
        }

        if (!isMountedRef.current) {
          return;
        }

        /*
         * Exponential reconnect:
         *
         * 1 sec
         * 2 sec
         * 4 sec
         * 8 sec
         * 10 sec max
         */
        const attempt =
          reconnectAttemptsRef.current;

        const delay = Math.min(
          1000 * Math.pow(2, attempt),
          10000
        );

        reconnectAttemptsRef.current =
          attempt + 1;

        console.log(
          `🔄 Reconnecting appointment WebSocket in ${delay}ms...`
        );

        reconnectTimeoutRef.current =
          setTimeout(() => {
            connect();
          }, delay);
      };
    };

    /*
     * Initial connection.
     */
    connect();

    /*
     * --------------------------------------------------
     * CLEANUP
     * --------------------------------------------------
     */
    return () => {
      isMountedRef.current = false;

      if (reconnectTimeoutRef.current) {
        clearTimeout(
          reconnectTimeoutRef.current
        );

        reconnectTimeoutRef.current = null;
      }

      const socket = socketRef.current;

      if (socket) {
        /*
         * Remove handlers before closing so that
         * cleanup doesn't trigger reconnect logic.
         */
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;

        if (
          socket.readyState === WebSocket.OPEN ||
          socket.readyState === WebSocket.CONNECTING
        ) {
          socket.close();
        }

        socketRef.current = null;
      }
    };
  }, []);

  return {
    socketRef,
  };
}