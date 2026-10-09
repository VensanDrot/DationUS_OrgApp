export type ExceptionType = "OFF" | "CUSTOM_HOURS";
export type ExceptionRecurrence = "NONE" | "YEARLY";

export interface ScheduleBlock {
  id: string;
  branch_id: string;
  day_of_week: number; // 0=Sunday … 6=Saturday
  start: string; // "HH:MM"
  end: string;
  effective_from: string | null;
  effective_to: string | null;
}

export interface ScheduleException {
  id: string;
  branch_id: string | null;
  start_date: string; // ISO date
  end_date: string;
  type: ExceptionType;
  recurrence: ExceptionRecurrence;
  reason: string | null;
  start: string | null;
  end: string | null;
}

export interface WorkerSchedule {
  blocks: ScheduleBlock[];
  exceptions: ScheduleException[];
}

// Payload for PUT /branches/:id/schedule — full week replacement
export interface SaveWeekPayload {
  week: Record<
    "0" | "1" | "2" | "3" | "4" | "5" | "6",
    { start: string; end: string }[]
  >;
  effective_from?: string | null;
  effective_to?: string | null;
}

export interface CreateExceptionPayload {
  branch_id?: string | null;
  start_date: string;
  end_date: string;
  type: ExceptionType;
  recurrence?: ExceptionRecurrence;
  reason?: string | null;
  start_time?: string | null;
  end_time?: string | null;
}
