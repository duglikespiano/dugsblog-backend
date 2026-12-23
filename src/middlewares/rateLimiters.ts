import { rateLimit } from 'express-rate-limit';

const MINUTE = 60 * 1000;

// Shared settings: count per client IP, send the standard RateLimit-* headers,
// and answer in the same JSON style as the rest of the API.
const baseOptions = {
	standardHeaders: 'draft-8' as const,
	legacyHeaders: false,
	message: { message: 'TOO MANY REQUESTS' },
};

// Every route: a loose cap so one client can't hammer the server (e.g. GET /guestbook in a loop).
export const generalLimiter = rateLimit({
	...baseOptions,
	windowMs: 15 * MINUTE,
	limit: 300,
});

// POST /contact sends an email to you, so keep it tight.
export const contactLimiter = rateLimit({
	...baseOptions,
	windowMs: 60 * MINUTE,
	limit: 5,
});

// POST /guestbook writes to the DB, runs bcrypt (CPU-heavy) and sends an email.
export const createMessageLimiter = rateLimit({
	...baseOptions,
	windowMs: 60 * MINUTE,
	limit: 10,
});

// DELETE /guestbook checks a password, so limit guessing.
// Only failed attempts count: a successful delete (status < 400) doesn't use up the limit.
export const deleteMessageLimiter = rateLimit({
	...baseOptions,
	windowMs: 15 * MINUTE,
	limit: 10,
	skipSuccessfulRequests: true,
});
