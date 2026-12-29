"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import AppointmentHeader from "./components/AppointmentHeader";
import AppointmentDashboardCards from "./components/AppointmentDashboardCards";
import AppointmentQuickActions from "./components/AppointmentQuickActions";
import TodaySchedule from "./components/TodaySchedule";
import AppointmentFilters from "./components/AppointmentFilters";
import AppointmentTable from "./components/AppointmentTable";
import AppointmentDetails from "./components/AppointmentDetails";
import QueueManagement from "./components/QueueManagement";
import ProviderSchedule from "./components/ProviderSchedule";
import AppointmentAnalytics from "./components/AppointmentAnalytics";
import ConsultationActions from "./components/ConsultationActions";

import { useAppointments } from "@/app/lib/hooks/useAppointments";
import { getCurrentUser } from "@/app/lib/api";

import {
  Appointment,
  AppointmentPriority,
  AppointmentStatus,
} from "./types";

export default function AppointmentsPage() {
  const router = useRouter();

  /* ==========================================================
     PAGE STATE
  ========================================================== */

  const [searchTerm, setSearchTerm] = useState("");

  const [statusFilter, setStatusFilter] =
    useState<AppointmentStatus | "All">("All");

  const [priorityFilter, setPriorityFilter] =
    useState<AppointmentPriority | "All">("All");

  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<number | null>(null);

  /* ==========================================================
     API
  ========================================================== */

  const {
    appointments,
    loading,
    error,
    refreshAppointments,
    checkIn,
    startConsultation,
    complete,
  } = useAppointments();

  /* ==========================================================
     TODAY
  ========================================================== */

  const today = useMemo(() => {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }, []);

  /* ==========================================================
     TODAY'S APPOINTMENTS
  ========================================================== */

  const todaysAppointments = useMemo(() => {
    return appointments.filter(
      (appointment: Appointment) =>
        appointment.appointment_date === today
    );
  }, [appointments, today]);

  /* ==========================================================
     FILTER APPOINTMENTS
  ========================================================== */

  const filteredAppointments = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return todaysAppointments.filter(
      (appointment: Appointment) => {
        const matchesSearch =
          !search ||
          appointment.patient_name
            ?.toLowerCase()
            .includes(search) ||
          appointment.provider_name
            ?.toLowerCase()
            .includes(search) ||
          appointment.department_name
            ?.toLowerCase()
            .includes(search) ||
          appointment.reason
            ?.toLowerCase()
            .includes(search);

        const matchesStatus =
          statusFilter === "All" ||
          appointment.status === statusFilter;

        const matchesPriority =
          priorityFilter === "All" ||
          appointment.priority === priorityFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesPriority
        );
      }
    );
  }, [
    todaysAppointments,
    searchTerm,
    statusFilter,
    priorityFilter,
  ]);

  /* ==========================================================
     SELECTED APPOINTMENT
  ========================================================== */

  const selectedAppointment = useMemo(() => {
    return (
      todaysAppointments.find(
        (appointment: Appointment) =>
          appointment.id === selectedAppointmentId
      ) ?? null
    );
  }, [
    todaysAppointments,
    selectedAppointmentId,
  ]);

  /* ==========================================================
     DASHBOARD STATISTICS
  ========================================================== */

  const statistics = useMemo(() => {
    const total = todaysAppointments.length;

    const scheduled = todaysAppointments.filter(
      (a) => a.status === "scheduled"
    ).length;

    const confirmed = todaysAppointments.filter(
      (a) => a.status === "confirmed"
    ).length;

    const checkedIn = todaysAppointments.filter(
      (a) =>
        a.status === "checked_in"
    ).length;

    const waiting = todaysAppointments.filter(
      (a) =>
        a.status === "checked_in"
    ).length;

    const consulting = todaysAppointments.filter(
      (a) =>
        a.status === "consulting"
    ).length;

    const completed = todaysAppointments.filter(
      (a) =>
        a.status === "completed"
    ).length;

    const cancelled = todaysAppointments.filter(
      (a) =>
        a.status === "cancelled"
    ).length;

    const noShow = todaysAppointments.filter(
      (a) =>
        a.status === "no_show"
    ).length;

    const rescheduled = todaysAppointments.filter(
      (a) =>
        a.status === "rescheduled"
    ).length;

    const routine = todaysAppointments.filter(
      (a) =>
        a.priority === "routine"
    ).length;

    const urgent = todaysAppointments.filter(
      (a) =>
        a.priority === "urgent"
    ).length;

    const emergency = todaysAppointments.filter(
      (a) =>
        a.priority === "emergency"
    ).length;

    return {
      total,
      scheduled,
      confirmed,
      checkedIn,
      waiting,
      consulting,
      completed,
      cancelled,
      noShow,
      rescheduled,
      routine,
      urgent,
      emergency,
    };
  }, [todaysAppointments]);

  /* ==========================================================
     AVERAGE WAITING TIME
     
     Waiting time =
     consultation_started_at - checked_in_at

     Only completed/consulting appointments with both
     timestamps are included.
  ========================================================== */

  const averageWaitingTime = useMemo(() => {
    const waitingTimes = todaysAppointments
      .filter(
        (appointment) =>
          appointment.checked_in_at &&
          appointment.consultation_started_at
      )
      .map((appointment) => {
        const checkedIn =
          new Date(
            appointment.checked_in_at as string
          ).getTime();

        const consultationStarted =
          new Date(
            appointment.consultation_started_at as string
          ).getTime();

        const difference =
          consultationStarted - checkedIn;

        return difference > 0
          ? difference / 60000
          : 0;
      })
      .filter((minutes) => minutes >= 0);

    if (waitingTimes.length === 0) {
      return 0;
    }

    const totalWait =
      waitingTimes.reduce(
        (sum, minutes) =>
          sum + minutes,
        0
      );

    return Math.round(
      totalWait / waitingTimes.length
    );
  }, [todaysAppointments]);

  /* ==========================================================
     CLINIC UTILIZATION
     
     Utilization is based on provider appointment time
     actually used versus scheduled appointment time.

     Completed appointments:
       duration = scheduled minutes

     Consulting appointments:
       elapsed consultation time is used where available.

     If no valid provider appointment duration exists,
     utilization is 0.
  ========================================================== */

  const utilization = useMemo(() => {
    const providerAppointments =
      todaysAppointments.filter(
        (appointment) =>
          appointment.provider !== null &&
          appointment.provider !== undefined
      );

    if (
      providerAppointments.length === 0
    ) {
      return 0;
    }

    let scheduledMinutes = 0;
    let usedMinutes = 0;

    providerAppointments.forEach(
      (appointment) => {
        const duration =
          Number(appointment.duration) || 0;

        scheduledMinutes += duration;

        if (
          appointment.status ===
            "completed" &&
          appointment.consultation_started_at &&
          appointment.completed_at
        ) {
          const start =
            new Date(
              appointment.consultation_started_at
            ).getTime();

          const end =
            new Date(
              appointment.completed_at
            ).getTime();

          const actualMinutes =
            Math.max(
              0,
              (end - start) / 60000
            );

          usedMinutes +=
            actualMinutes;
        } else if (
          appointment.status ===
            "consulting" &&
          appointment.consultation_started_at
        ) {
          const start =
            new Date(
              appointment.consultation_started_at
            ).getTime();

          const now =
            new Date().getTime();

          const elapsedMinutes =
            Math.max(
              0,
              (now - start) / 60000
            );

          usedMinutes +=
            Math.min(
              elapsedMinutes,
              duration
            );
        }
      }
    );

    if (scheduledMinutes <= 0) {
      return 0;
    }

    return Math.min(
      100,
      Math.round(
        (usedMinutes /
          scheduledMinutes) *
          100
      )
    );
  }, [todaysAppointments]);

  /* ==========================================================
     ANALYTICS
  ========================================================== */

  const analytics = useMemo(
    () => ({
      totalAppointments:
        statistics.total,

      completedAppointments:
        statistics.completed,

      waitingAppointments:
        statistics.waiting,

      noShows:
        statistics.noShow,

      averageWaitingTime,

      utilization,
    }),
    [
      statistics,
      averageWaitingTime,
      utilization,
    ]
  );

  /* ==========================================================
     FILTER HELPERS
  ========================================================== */

  function clearFilters() {
    setSearchTerm("");
    setStatusFilter("All");
    setPriorityFilter("All");
  }

  function selectAppointment(id: number) {
    setSelectedAppointmentId(id);
  }

  function clearSelection() {
    setSelectedAppointmentId(null);
  }

 /* ==========================================================
   CHECK IN
  ========================================================== */

  const handleCheckIn = async (
    id: number
  ) => {
    try {
      await checkIn(id);

      setSelectedAppointmentId(id);
    } catch (error) {
      console.error(
        "Failed to check in appointment:",
        error
      );
    }
  };
  /* ==========================================================
     START CONSULTATION
  ========================================================== */

  const handleStartConsultation = async (
    id: number
  ) => {
    try {
      const response = await startConsultation(id);

      if (response?.encounter_id) {
        let role = "";

        try {
          const currentUser = await getCurrentUser();
          role = currentUser?.role ?? currentUser?.user?.role ?? "";
        } catch (userError) {
          console.error("Unable to determine user role:", userError);
        }

        const appointment = appointments.find(
          (item) => item.id === id
        );

        if (
          appointment &&
          (role === "nurse" || role === "admin")
        ) {
          router.push(
            `/patients/${appointment.patient}/triage?encounter=${response.encounter_id}`
          );
        } else {
          router.push(
            `/clinical/encounter/${response.encounter_id}`
          );
        }

        return;
      }

      await refreshAppointments();
    } catch (error) {
      console.error(
        "Failed to start consultation:",
        error
      );
    }
  };

  /* ==========================================================
     COMPLETE APPOINTMENT
    ========================================================== */

  const handleCompleteAppointment =
    async (id: number) => {
      try {
        await complete(id);

        setSelectedAppointmentId(null);
      } catch (error) {
        console.error(
          "Failed to complete appointment:",
          error
        );
      }
    };

  /* ==========================================================
     LOADING
  ========================================================== */

  if (loading) {
    return (
      <div className="p-6">
        Loading appointments...
      </div>
    );
  }

  /* ==========================================================
     ERROR
  ========================================================== */

  if (error) {
    return (
      <div className="p-6 text-red-600">
        {error}
      </div>
    );
  }

  /* ==========================================================
     PAGE
  ========================================================== */

  return (
    <div className="space-y-8">

      {/* HEADER */}

      <AppointmentHeader />

      {/* DASHBOARD CARDS */}

      <AppointmentDashboardCards
        totalAppointments={
          statistics.total
        }
        waitingAppointments={
          statistics.waiting
        }
        completedAppointments={
          statistics.completed
        }
        checkedInAppointments={
          statistics.checkedIn
        }
      />

      {/* QUICK ACTIONS */}

      <AppointmentQuickActions
        selectedAppointment={selectedAppointment}
      />

      {/* TODAY'S SCHEDULE */}

      <TodaySchedule
        appointments={
          todaysAppointments
        }
        onCheckIn={
          handleCheckIn
        }
      />

      {/* FILTERS */}

      <AppointmentFilters
        searchTerm={searchTerm}
        onSearchChange={
          setSearchTerm
        }
        statusFilter={statusFilter}
        onStatusChange={
          setStatusFilter
        }
        priorityFilter={
          priorityFilter
        }
        onPriorityChange={
          setPriorityFilter
        }
        onClearFilters={
          clearFilters
        }
      />

      {/* WORKLIST */}

      <AppointmentTable
        appointments={
          filteredAppointments
        }
        selectedAppointmentId={
          selectedAppointmentId
        }
        onSelectAppointment={
          selectAppointment
        }
        onCheckIn={
          handleCheckIn
        }
        onStartConsultation={
          handleStartConsultation
        }
        onComplete={
          handleCompleteAppointment
        }
      />

      {/* DETAILS */}

      <AppointmentDetails
        appointment={
          selectedAppointment
        }
      />

      {/* CONSULTATION ACTIONS */}

      {selectedAppointment?.status ===
        "consulting" && (
        <ConsultationActions
          appointmentId={
            selectedAppointment.id
          }

          onLab={() =>
            window.location.assign(
              `/laboratory/orders/new?appointment=${selectedAppointment.id}`
            )
          }

          onRadiology={() =>
            window.location.assign(
              `/radiology/orders/new?appointment=${selectedAppointment.id}`
            )
          }

          onPharmacy={() =>
            window.location.assign(
              `/pharmacy/prescriptions/new?appointment=${selectedAppointment.id}`
            )
          }

          onAdmission={() =>
            window.location.assign(
              `/clinical/admissions/new?appointment=${selectedAppointment.id}`
            )
          }

          onReferral={() =>
            window.location.assign(
              `/clinical/referrals/new?appointment=${selectedAppointment.id}`
            )
          }

          onComplete={() =>
            handleCompleteAppointment(
              selectedAppointment.id
            )
          }
        />
      )}

      {/* QUEUE MANAGEMENT */}

      <QueueManagement
        appointments={
          todaysAppointments
        }
      />

      {/* PROVIDER SCHEDULE */}

      <ProviderSchedule />

      {/* ANALYTICS */}

      <AppointmentAnalytics
        totalAppointments={
          analytics.totalAppointments
        }
        completedAppointments={
          analytics.completedAppointments
        }
        waitingAppointments={
          analytics.waitingAppointments
        }
        noShows={
          analytics.noShows
        }
        averageWaitingTime={
          analytics.averageWaitingTime
        }
        utilization={
          analytics.utilization
        }
      />

    </div>
  );
}
