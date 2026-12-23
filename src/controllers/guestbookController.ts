import { Request, Response } from 'express';
import guestbookService from '../services/guestbookService';
import { hashPassword, isNonEmptyString } from '../functions/functions';
import mailService from '../services/mailService';

const fetchMessages = async (req: Request, res: Response) => {
	const result = await guestbookService.fetchMessages();
	res.status(200).json({ data: result });
};

const createMessage = async (req: Request, res: Response) => {
	// In Express 5, req.body is undefined when the request has no JSON body
	const { name, password, message } = req.body ?? {};
	if (!isNonEmptyString(name) || !isNonEmptyString(password) || !isNonEmptyString(message)) {
		res.status(400).json({ message: 'INVALID INPUT' });
		return;
	}

	const hashedPassword = await hashPassword(password);
	const queryResult = await guestbookService.createMessage(name, hashedPassword, message);
	if ('id' in queryResult) {
		mailService.notifyMessageCreation(name, message);
		res.status(201).json({ message: 'MESSAGE CREATED', id: queryResult.id, created_at: queryResult.created_at });
	} else {
		res.status(400).json({ message: 'QUERY FAILED' });
	}
};

const deleteMessage = async (req: Request, res: Response) => {
	const { messageId, password } = req.body ?? {};

	// req.body is untrusted JSON: messageId could be an object, array, boolean, etc.
	// Accept only a positive integer (or a string of digits) and turn it into a plain number.
	const id = typeof messageId === 'string' && /^\d+$/.test(messageId) ? Number(messageId) : messageId;
	if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
		res.status(400).json({ message: 'INVALID INPUT' });
		return;
	}
	if (typeof password !== 'string' || password === '') {
		res.status(400).json({ message: 'INVALID INPUT' });
		return;
	}

	const queryResult = await guestbookService.deleteMessage(id, password);
	if (queryResult?.affectedRows) {
		res.status(204).json({ message: 'MESSAGE DELETED' });
	} else {
		res.status(400).json({ message: 'QUERY FAILED' });
	}
};

export default { createMessage, fetchMessages, deleteMessage };
