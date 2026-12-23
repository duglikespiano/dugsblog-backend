import { Router } from 'express';
import contactController from '../controllers/contactController';
import { contactLimiter } from '../middlewares/rateLimiters';

const router = Router();

router.post('/', contactLimiter, contactController.sendContactEmail);

export default router;
