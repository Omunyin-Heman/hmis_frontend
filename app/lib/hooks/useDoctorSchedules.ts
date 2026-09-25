
"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getDoctorSchedules,
  createDoctorSchedule,
  updateDoctorSchedule,
  deleteDoctorSchedule,
} from "@/app/lib/api";

import { DoctorSchedule } from "@/app/appointments/types";

export function useDoctorSchedules() {
  const [schedules, setSchedules] = useState<DoctorSchedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSchedules = useCallback(async () => {
    try {
      setLoading(true);

      const data = await getDoctorSchedules();

      setSchedules(data.results ?? data);

      setError(null);
    } catch (err: any) {
      console.error(err);

      setError(
        err.message ?? "Unable to load doctor schedules."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSchedules();
  }, [loadSchedules]);

  return {
    schedules,
    loading,
    error,

    refresh: loadSchedules,

    create: createDoctorSchedule,

    update: updateDoctorSchedule,

    remove: deleteDoctorSchedule,
  };
}