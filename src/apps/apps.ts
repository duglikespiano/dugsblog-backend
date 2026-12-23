import express, { ErrorRequestHandler } from 'express';
import router from '../routes/router';
import cors from 'cors';
import { generalLimiter } from '../middlewares/rateLimiters';
const app = express();

// Railway puts one proxy in front of the app, so the TCP connection comes from the proxy, not the visitor.
// Trusting exactly 1 hop makes req.ip the real visitor IP (taken from X-Forwarded-For),
// which the rate limiters need. Don't raise this number: clients could then fake their IP.
app.set('trust proxy', 1);
const corsOption = {
	origin: '*',
	optionsSuccessStatus: 200,
};

app.use(cors(corsOption));
app.use(generalLimiter);
app.use(express.json());
app.use(router);

// Catches every error thrown in a route (Express 5 forwards rejected async handlers here)
// so clients get a short JSON message instead of Express's default HTML page with a stack trace.
const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
	if (res.headersSent) {
		next(error);
		return;
	}

	// Errors caused by the request itself, e.g. malformed JSON (400) or a body that is too large (413)
	const status = error?.status ?? error?.statusCode;
	if (typeof status === 'number' && status >= 400 && status < 500) {
		res.status(status).json({ message: 'INVALID INPUT' });
		return;
	}

	// Anything else is our fault: log the details on the server, tell the client nothing about them
	console.error(error);
	res.status(500).json({ message: 'SERVER ERROR' });
};

app.use(errorHandler);

export default app;
