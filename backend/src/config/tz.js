// Appointment dates and times are stored as plain 'YYYY-MM-DD' / 'HH:mm' strings in clinic time,
// and the server turns them into real moments with its own local zone. Pin that zone here so a
// UTC container or cloud host cannot shift every call window. Import this file first.
process.env.TZ ||= 'Asia/Dhaka';

export const CLINIC_TZ = process.env.TZ;
