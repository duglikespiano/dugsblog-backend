import { Request, Response } from 'express';
import mailService from '../services/mailService';
import { isNonEmptyString } from '../functions/functions';

const sendContactEmail = async (req: Request, res: Response) => {
	console.log('check');
	// In Express 5, req.body is undefined when the request has no JSON body
	const { name, email, message } = req.body ?? {};

	// Every field must be a non-empty string (a missing or non-string field used to crash on .trim())
	let areValuesValid = [name, email, message].every(isNonEmptyString);

	if (areValuesValid && !/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email)) {
		areValuesValid = false;
	}

	if (areValuesValid) {
		const result = await mailService.sendContactEmail(name, email, message);
		if (result?.statusCode === 202) {
			res.status(202).json({ message: 'MAIL SENT' });
		} else {
			res.status(result?.statusCode ?? 500).json({ message: 'SERVER ERROR' });
		}
	} else {
		res.status(400).json({ message: 'INVALID INPUT' });
	}
};
export default { sendContactEmail };
