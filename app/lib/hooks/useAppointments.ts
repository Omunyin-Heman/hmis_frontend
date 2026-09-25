"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import type { Appointment } from "@/app/appointments/types";

import {
  useAppointmentQueueWebSocket,
  type QueueUpdate,
} from "./useAppointmentQueueWebSocket";

import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  checkInAppointment,
  startConsultation as startConsultationApi,
  completeAppointment,
} from "@/app/lib/api";

export function useAppointments() {
  const [appointments, setAppointments] =
    useState<Appointment[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  /* ==========================================================
     LOAD APPOINTMENTS
  ========================================================== */

  const loadAppointments = useCallback(
    async (
      options: {
        silent?: boolean;
      } = {}
    ) => {
      try {
        /*
         * Normal load:
         * show loading state.
         *
         * WebSocket refresh:
         * use silent mode so the page does not flash.
         */

        if (!options.silent) {
          setLoading(true);
        }

        const data =
          await getAppointments();

        /*
         * DRF normally returns:
         *
         * {
         *   count: ...,
         *   next: ...,
         *   previous: ...,
         *   results: [...]
         * }
         *
         * But support a direct array too.
         */

        const results =
          data?.results ?? data ?? [];

        setAppointments(results);

        setError(null);
      } catch (err) {
        console.error(
          "Failed to load appointments:",
          err
        );

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load appointments."
        );
      } finally {
        if (!options.silent) {
          setLoading(false);
        }
      }
    },
    []
  );

  /* ==========================================================
     INITIAL LOAD
  ========================================================== */

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  /* ==========================================================
     REAL-TIME APPOINTMENT QUEUE
  ========================================================== */

  useAppointmentQueueWebSocket({
    onUpdate: useCallback(
      (update: QueueUpdate) =>  {
        console.log(
          "🔄 Appointment queue changed:",
          update
        );

        /*
         * The backend is the source of truth.
         *
         * Whenever Django broadcasts a queue event,
         * reload the appointment list silently.
         */

        loadAppointments({
          silent: true,
        });
      },
      [loadAppointments]
    ),
  });

  /* ==========================================================
     CREATE APPOINTMENT
  ========================================================== */

  const create = async (
    payload: any
  ) => {
    const result =
      await createAppointment(payload);

    /*
     * Backend also sends a WebSocket event,
     * but refresh immediately as well.
     */

    await loadAppointments({
      silent: true,
    });

    return result;
  };

  /* ==========================================================
     UPDATE APPOINTMENT
  ========================================================== */

  const update = async (
    id: number,
    payload: any
  ) => {
    const result =
      await updateAppointment(
        id,
        payload
      );

    await loadAppointments({
      silent: true,
    });

    return result;
  };

  /* ==========================================================
     DELETE APPOINTMENT
  ========================================================== */

  const remove = async (
    id: number
  ) => {
    const result =
      await deleteAppointment(id);

    await loadAppointments({
      silent: true,
    });

    return result;
  };

  /* ==========================================================
     CHECK IN
  ========================================================== */

  const checkIn = async (
    id: number
  ) => {
    const result =
      await checkInAppointment(id);

    await loadAppointments({
      silent: true,
    });

    return result;
  };

  /* ==========================================================
     START CONSULTATION
  ========================================================== */

  const startConsultation =
    async (id: number) => {
      const result =
        await startConsultationApi(id);

      /*
       * The backend:
       *
       * 1. Creates/reuses the Encounter
       * 2. Changes appointment status
       * 3. Broadcasts WebSocket event
       *
       * We refresh the appointment list here as well.
       */

      await loadAppointments({
        silent: true,
      });

      return result;
    };

  /* ==========================================================
     COMPLETE APPOINTMENT
  ========================================================== */

  const complete = async (
    id: number
  ) => {
    const result =
      await completeAppointment(id);

    await loadAppointments({
      silent: true,
    });

    return result;
  };

  /* ==========================================================
     RETURN
  ========================================================== */

  return {
    appointments,

    loading,

    error,

    refreshAppointments:
      loadAppointments,

    create,

    update,

    remove,

    checkIn,

    startConsultation,

    complete,
  };
}