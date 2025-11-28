import { Request, Response } from 'express';
import { query } from '../db/db';
import { z } from 'zod';

// Validation schema
const updateSlipSchema = z.object({
  has_yellow: z.boolean().optional(),
  has_white: z.boolean().optional(),
  has_pink: z.boolean().optional(),
  reservation_code: z.string().optional(),
  reservation_code_matches: z.boolean().optional(),
  amount: z.number().optional(),
  amount_matches: z.boolean().optional(),
  written_off: z.boolean().optional(),
  written_off_reason: z.string().optional(),
  transaction_date: z.string().optional()
});

// GET /api/slips
export const getAllSlips = async (req: Request, res: Response) => {
  try {
    const { serial_number, block_id, page = '1', pageSize = '50' } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    let queryText = `
      SELECT
        s.*,
        b.serial_start,
        b.serial_end,
        a.name as agent_name
      FROM slips s
      JOIN blocks b ON s.block_id = b.id
      JOIN agents a ON b.agent_id = a.id
      WHERE 1=1
    `;

    const params: any[] = [];

    if (serial_number) {
      params.push(serial_number);
      queryText += ` AND s.serial_number = $${params.length}`;
    }

    if (block_id) {
      params.push(block_id);
      queryText += ` AND s.block_id = $${params.length}`;
    }

    queryText += `
      ORDER BY s.serial_number ASC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(Number(pageSize), offset);

    const result = await query(queryText, params);

    res.json({ slips: result.rows });
  } catch (error) {
    console.error('Error fetching slips:', error);
    res.status(500).json({ error: { message: 'Failed to fetch slips' } });
  }
};

// PATCH /api/slips/:id
export const updateSlip = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const validatedData = updateSlipSchema.parse(req.body);

    // Build dynamic update query
    const updates: string[] = [];
    const values: any[] = [];
    let paramCounter = 1;

    Object.entries(validatedData).forEach(([key, value]) => {
      if (value !== undefined) {
        updates.push(`${key} = $${paramCounter}`);
        values.push(value);
        paramCounter++;
      }
    });

    if (updates.length === 0) {
      return res.status(400).json({ error: { message: 'No fields to update' } });
    }

    // Add checked_at timestamp
    updates.push(`checked_at = CURRENT_TIMESTAMP`);

    values.push(id);

    const result = await query(
      `UPDATE slips SET ${updates.join(', ')} WHERE id = $${paramCounter} RETURNING *`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Slip not found' } });
    }

    res.json({ slip: result.rows[0] });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: { message: 'Validation error', details: error.errors } });
    }

    console.error('Error updating slip:', error);
    res.status(500).json({ error: { message: 'Failed to update slip' } });
  }
};
