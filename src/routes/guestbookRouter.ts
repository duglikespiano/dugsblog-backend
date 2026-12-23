import { Router } from 'express';
import guestbookController from '../controllers/guestbookController';
import { createMessageLimiter, deleteMessageLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.get('/', guestbookController.fetchMessages);
router.post('/', createMessageLimiter, guestbookController.createMessage);
router.delete('/', deleteMessageLimiter, guestbookController.deleteMessage);

export default router;
