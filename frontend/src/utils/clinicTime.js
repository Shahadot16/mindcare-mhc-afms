// Appointment dates/times are clinic time ('YYYY-MM-DD' + 'HH:mm'), not the visitor's device time.
// These helpers read and show them in the clinic's zone, so a patient abroad sees the same windows
// the server enforces. Defaults match the backend's TZ (Asia/Dhaka, UTC+06:00, no daylight saving).
const OFFSET = import.meta.env.VITE_CLINIC_UTC_OFFSET || '+06:00';
const TZ = import.meta.env.VITE_CLINIC_TZ || 'Asia/Dhaka';

/** Clinic date + time -> the real moment (Date). */
export const clinicMoment = (date, hhmm) => new Date(`${date}T${hhmm}:00${OFFSET}`);

const hm = new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** A moment (Date or ms) -> 'HH:mm' on the clinic's clock. */
export const clinicHHmm = (when) => hm.format(when);
