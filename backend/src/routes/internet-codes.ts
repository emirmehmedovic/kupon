import { Router } from 'express';
import * as internetCodeController from '../controllers/internet-codes';

const router = Router();

// Internet code ranges
router.post('/ranges', internetCodeController.createInternetCodeRange);
router.get('/ranges', internetCodeController.getAllInternetCodeRanges);

// Internet codes
router.get('/codes', internetCodeController.getAllInternetCodes);
router.patch('/codes/:id/use', internetCodeController.markInternetCodeAsUsed);

export default router;
