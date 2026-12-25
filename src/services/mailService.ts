import { resend } from '../mailer/mailer';
import { mailServiceAddress } from '../apps/dotenv';

// User input must never be put into email HTML as-is: "<a href=...>" or "<img ...>" would be rendered
// as real HTML in your inbox. Escaping turns these characters into text that displays literally.
const escapeHtml = (value: string) =>
	value
		.replace(/&/g, '&amp;') // must be first, or it would re-escape the entities below
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;');

// Escape, then keep the visitor's line breaks visible in the email
const toSafeHtml = (value: string) => escapeHtml(value).replace(/\r?\n/g, '<br>');

// The subject is plain text, not HTML, so it doesn't need escaping;
// line breaks are removed so the subject stays one clean line.
const toSafeSubjectText = (value: string) => value.replace(/[\r\n]+/g, ' ');

const sendContactEmail = async (name: string, email: string, message: string) => {
	console.log('check in service');
	try {
		const { error } = await resend.emails.send({
			from: 'Dug Blog <onboarding@resend.dev>',
			to: mailServiceAddress as string,
			subject: `You've got a contact from ${toSafeSubjectText(name)}.`,
			html: `<p>${toSafeHtml(name)} wants to contact you.</p>
			       <p>You can contact to ${toSafeHtml(email)}.</p>
             <p>Below is the message.</p>
             <p>${toSafeHtml(message)}</p>
       `,
		});

		console.log('check in service, result');
		if (error) {
			console.error('Resend error:', error);
			return { statusCode: 400 };
		}
		return { statusCode: 202 };
	} catch (error) {
		console.error('Mail send error:', error);
		return { statusCode: 500 };
	}
};

const notifyMessageCreation = async (name: string, message: string) => {
	const { error } = await resend.emails.send({
		from: 'Dug Blog <onboarding@resend.dev>',
		to: mailServiceAddress as string,
		subject: `You've got a message from ${toSafeSubjectText(name)}.`,
		html: `<p>${toSafeHtml(name)} has left a message.</p>
           <p>Below is the message.</p>
           <p>${toSafeHtml(message)}</p>
     `,
	});
	if (error) {
		console.error('Resend notify error:', error);
	}
};

export default { sendContactEmail, notifyMessageCreation };
