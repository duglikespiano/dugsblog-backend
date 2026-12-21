import { database } from '../db/database';
import mysql from 'mysql2/promise';

interface Message extends RowDataPacket {
	id: number;
	name: string;
	password: string;
	message: string;
	created_at: Date;
	updated_at: Date;
}

import { RowDataPacket, ResultSetHeader } from 'mysql2';

const fetchMessages = async () => {
	const [result] = await database.query<RowDataPacket[]>(
		'SELECT id, name, message, created_at FROM messages ORDER BY created_at DESC',
	);
	return [...result];
};

const createMessage = async (name: string, hashedPassword: string, message: string) => {
	const connection = await database.getConnection();

	try {
		await connection.beginTransaction();
		// Insert message
		const [insertResult] = await connection.execute<mysql.ResultSetHeader>(
			`INSERT INTO messages (name, password, message) VALUES (?, ?, ?)`,
			[name, hashedPassword, message],
		);

		const insertId = insertResult.insertId;

		// Select the inserted row
		const [rows] = await connection.execute<Message[]>(`SELECT * FROM messages WHERE id = ?`, [insertId]);

		// Commit transaction
		await connection.commit();

		// Return inserted row data
		return rows[0];
	} catch (error) {
		// Rollback on error
		await connection.rollback();
		throw error;
	} finally {
		// Always give the connection back to the pool, on success or failure
		connection.release();
	}
};

export const getPasswordFromDB = async (messageId: number) => {
	// execute() = real prepared statement: the value is sent separately from the SQL,
	// so it can never change the shape of the query.
	const [rows] = await database.execute(`SELECT password FROM messages WHERE id = ?`, [messageId]);
	return (rows as { password: string }[])[0]?.password;
};

const deleteMessage = async (messageId: number): Promise<ResultSetHeader> => {
	const [result] = await database.execute<ResultSetHeader>(`DELETE FROM messages WHERE id = ?`, [messageId]);
	return result;
};

export default { fetchMessages, createMessage, getPasswordFromDB, deleteMessage };
