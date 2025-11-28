import { Request, Response } from 'express';
import { query, getClient } from '../db/db';
import { z } from 'zod';

// Validation schemas
const createBlockSchema = z.object({
  agent_id: z.number().int().positive(),
  serial_start: z.number().int().positive(),
  serial_end: z.number().int().positive(),
  notes: z.string().optional()
}).refine(data => data.serial_end >= data.serial_start, {
  message: 'serial_end must be greater than or equal to serial_start'
});

// GET /api/blocks
export const getAllBlocks = async (req: Request, res: Response) => {
  try {
    const { agent_id, page = '1', pageSize = '20' } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    let queryText = `
      SELECT
        b.*,
        a.name as agent_name,
        COUNT(s.id) as total_slips,
        COUNT(CASE WHEN s.checked_at IS NOT NULL THEN 1 END) as checked_slips_count
      FROM blocks b
      JOIN agents a ON b.agent_id = a.id
      LEFT JOIN slips s ON b.id = s.block_id
    `;

    const params: any[] = [];
    if (agent_id) {
      queryText += ' WHERE b.agent_id = $1';
      params.push(agent_id);
    }

    queryText += `
      GROUP BY b.id, a.name
      ORDER BY b.assigned_at DESC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(Number(pageSize), offset);

    const result = await query(queryText, params);

    res.json({ blocks: result.rows });
  } catch (error) {
    console.error('Error fetching blocks:', error);
    res.status(500).json({ error: { message: 'Failed to fetch blocks' } });
  }
};

// POST /api/blocks
export const createBlock = async (req: Request, res: Response) => {
  const client = await getClient();

  try {
    const validatedData = createBlockSchema.parse(req.body);

    await client.query('BEGIN');

    // Check if agent exists
    const agentCheck = await client.query(
      'SELECT id FROM agents WHERE id = $1',
      [validatedData.agent_id]
    );

    if (agentCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: { message: 'Agent not found' } });
    }

    // Check for overlapping ranges
    const overlapCheck = await client.query(`
      SELECT id FROM blocks
      WHERE (serial_start <= $1 AND serial_end >= $1)
         OR (serial_start <= $2 AND serial_end >= $2)
         OR (serial_start >= $1 AND serial_end <= $2)
    `, [validatedData.serial_start, validatedData.serial_end]);

    if (overlapCheck.rows.length > 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: { message: 'Serial number range overlaps with existing block' }
      });
    }

    // Insert block
    const blockResult = await client.query(
      'INSERT INTO blocks (agent_id, serial_start, serial_end, notes) VALUES ($1, $2, $3, $4) RETURNING *',
      [validatedData.agent_id, validatedData.serial_start, validatedData.serial_end, validatedData.notes || null]
    );

    const block = blockResult.rows[0];

    // Generate slips for the range
    const slipsToInsert: number[] = [];
    for (let serial = validatedData.serial_start; serial <= validatedData.serial_end; serial++) {
      slipsToInsert.push(serial);
    }

    // Batch insert slips
    const slipValues = slipsToInsert.map((serial, idx) =>
      `($1, $${idx + 2})`
    ).join(',');

    await client.query(
      `INSERT INTO slips (block_id, serial_number) VALUES ${slipValues}`,
      [block.id, ...slipsToInsert]
    );

    await client.query('COMMIT');

    res.status(201).json({ block });
  } catch (error) {
    await client.query('ROLLBACK');

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: { message: 'Validation error', details: error.errors } });
    }

    console.error('Error creating block:', error);
    res.status(500).json({ error: { message: 'Failed to create block' } });
  } finally {
    client.release();
  }
};

// GET /api/blocks/:id
export const getBlockById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const blockResult = await query(`
      SELECT
        b.*,
        a.name as agent_name,
        a.email as agent_email
      FROM blocks b
      JOIN agents a ON b.agent_id = a.id
      WHERE b.id = $1
    `, [id]);

    if (blockResult.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Block not found' } });
    }

    const slipsResult = await query(`
      SELECT * FROM slips
      WHERE block_id = $1
      ORDER BY serial_number ASC
    `, [id]);

    res.json({
      block: blockResult.rows[0],
      slips: slipsResult.rows
    });
  } catch (error) {
    console.error('Error fetching block:', error);
    res.status(500).json({ error: { message: 'Failed to fetch block' } });
  }
};

// DELETE /api/blocks/:id
export const deleteBlock = async (req: Request, res: Response) => {
  const client = await getClient();

  try {
    const { id } = req.params;

    await client.query('BEGIN');

    // Check if block exists
    const blockCheck = await client.query(
      'SELECT id FROM blocks WHERE id = $1',
      [id]
    );

    if (blockCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: { message: 'Block not found' } });
    }

    // Delete slips first (due to foreign key constraint)
    await client.query('DELETE FROM slips WHERE block_id = $1', [id]);

    // Delete block
    await client.query('DELETE FROM blocks WHERE id = $1', [id]);

    await client.query('COMMIT');

    res.json({ message: 'Block deleted successfully' });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error deleting block:', error);
    res.status(500).json({ error: { message: 'Failed to delete block' } });
  } finally {
    client.release();
  }
};
