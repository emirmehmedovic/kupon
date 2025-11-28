import { Router } from 'express';
import * as blockController from '../controllers/blocks';

const router = Router();

router.get('/', blockController.getAllBlocks);
router.post('/', blockController.createBlock);
router.get('/:id', blockController.getBlockById);
router.delete('/:id', blockController.deleteBlock);

export default router;
