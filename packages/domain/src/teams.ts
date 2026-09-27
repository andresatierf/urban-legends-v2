// The Team and JoinRequest limits the backend enforces and the clients mirror.

// A pending JoinRequest expires seven days after it is created.
export const JOIN_REQUEST_TTL_MS = 7 * 24 * 60 * 60 * 1000;

// A Team name, once trimmed.
export const TEAM_NAME_MAX = 40;

// The optional message on a JoinRequest.
export const JOIN_MESSAGE_MAX = 280;
