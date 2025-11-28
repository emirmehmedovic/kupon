import { Router } from 'express';
import * as agentController from '../controllers/agents';

const router = Router();

router.get('/', agentController.getAllAgents);
router.post('/', agentController.createAgent);
router.get('/:id', agentController.getAgentById);

export default router;
