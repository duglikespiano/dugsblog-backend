import bcrypt from 'bcrypt';
import { bcryptSaltRound } from '../apps/dotenv';
import guestbookDao from '../models/guestbookDao';

export const hashPassword = async (plainPassword: string) => {
	const salt = await bcrypt.genSalt(parseInt(bcryptSaltRound as string));
	return await bcrypt.hash(plainPassword, salt);
};

export const checkPasswordsMatch = async (messageId: number, plainPassword: string) => {
	const hashedPasswordInDB = await guestbookDao.getPasswordFromDB(messageId);
	// No row with this id: there is no hash to compare against, so it can't match.
	// (bcrypt.compare throws if the hash is undefined.)
	if (typeof hashedPasswordInDB !== 'string') {
		return false;
	}
	return await bcrypt.compare(plainPassword, hashedPasswordInDB);
};

// req.body is untrusted JSON, so a field can be a number, object, array, null or missing.
// This narrows it to a string that is not empty or only spaces.
export const isNonEmptyString = (value: unknown): value is string => {
	return typeof value === 'string' && value.trim() !== '';
};
