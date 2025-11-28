import { Request, Response } from 'express';
import { query } from '../db/db';
import { z } from 'zod';

// Validation schemas
const createAgentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email().optional().or(z.literal(''))
});

// GET /api/agents
export const getAllAgents = async (req: Request, res: Response) => {
  try {
    const result = await query(`
      SELECT
        a.*,
        COUNT(b.id) as block_count
      FROM agents a
      LEFT JOIN blocks b ON a.id = b.agent_id
      GROUP BY a.id
      ORDER BY a.created_at DESC
    `);

    res.json({ agents: result.rows });
  } catch (error) {
    console.error('Error fetching agents:', error);
    res.status(500).json({ error: { message: 'Failed to fetch agents' } });
  }
};

// POST /api/agents
export const createAgent = async (req: Request, res: Response) => {
  try {
    const validatedData = createAgentSchema.parse(req.body);

    const result = await query(
      'INSERT INTO agents (name, email) VALUES ($1, $2) RETURNING *',
      [validatedData.name, validatedData.email || null]
    );

    res.status(201).json({ agent: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: { message: 'Validation error', details: error.errors } });
    }
    console.error('Error creating agent:', error);
    res.status(500).json({ error: { message: 'Failed to create agent' } });
  }
};

// GET /api/agents/:id
export const getAgentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const agentResult = await query(
      'SELECT * FROM agents WHERE id = $1',
      [id]
    );

    if (agentResult.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Agent not found' } });
    }

    const blocksResult = await query(`
      SELECT
        b.*,
        COUNT(s.id) as total_slips,
        COUNT(CASE WHEN s.checked_at IS NOT NULL THEN 1 END) as checked_slips_count
      FROM blocks b
      LEFT JOIN slips s ON b.id = s.block_id
      WHERE b.agent_id = $1
      GROUP BY b.id
      ORDER BY b.assigned_at DESC
    `, [id]);

    res.json({
      agent: agentResult.rows[0],
      blocks: blocksResult.rows
    });
  } catch (error) {
    console.error('Error fetching agent:', error);
    res.status(500).json({ error: { message: 'Failed to fetch agent' } });
  }
};
