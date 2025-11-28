import { Router } from 'express';
import * as slipController from '../controllers/slips';

const router = Router();

router.get('/', slipController.getAllSlips);
router.patch('/:id', slipController.updateSlip);

export default router;
