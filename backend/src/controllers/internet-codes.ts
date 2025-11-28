import { Request, Response } from 'express';
import { query, getClient } from '../db/db';
import { z } from 'zod';

// Validation schemas
const createInternetCodeRangeSchema = z.object({
  start_code: z.number().int().positive(),
  end_code: z.number().int().positive()
}).refine(data => data.end_code >= data.start_code, {
  message: 'end_code must be greater than or equal to start_code'
});

// POST /api/internet-code-ranges
export const createInternetCodeRange = async (req: Request, res: Response) => {
  const client = await getClient();

  try {
    const validatedData = createInternetCodeRangeSchema.parse(req.body);

    await client.query('BEGIN');

    // Insert range
    const rangeResult = await client.query(
      'INSERT INTO internet_code_ranges (start_code, end_code) VALUES ($1, $2) RETURNING *',
      [validatedData.start_code, validatedData.end_code]
    );

    const range = rangeResult.rows[0];

    // Generate codes for the range
    const codesToInsert: number[] = [];
    for (let code = validatedData.start_code; code <= validatedData.end_code; code++) {
      codesToInsert.push(code);
    }

    // Batch insert codes
    const codeValues = codesToInsert.map((code, idx) =>
      `($1, $${idx + 2})`
    ).join(',');

    await client.query(
      `INSERT INTO internet_codes (range_id, code) VALUES ${codeValues}`,
      [range.id, ...codesToInsert]
    );

    await client.query('COMMIT');

    res.status(201).json({ range });
  } catch (error) {
    await client.query('ROLLBACK');

    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: { message: 'Validation error', details: error.errors } });
    }

    console.error('Error creating internet code range:', error);
    res.status(500).json({ error: { message: 'Failed to create internet code range' } });
  } finally {
    client.release();
  }
};

// GET /api/internet-code-ranges
export const getAllInternetCodeRanges = async (req: Request, res: Response) => {
  try {
    const result = await query(`
      SELECT
        r.*,
        COUNT(c.id) as total_codes,
        COUNT(CASE WHEN c.used = true THEN 1 END) as used_codes_count
      FROM internet_code_ranges r
      LEFT JOIN internet_codes c ON r.id = c.range_id
      GROUP BY r.id
      ORDER BY r.created_at DESC
    `);

    res.json({ ranges: result.rows });
  } catch (error) {
    console.error('Error fetching internet code ranges:', error);
    res.status(500).json({ error: { message: 'Failed to fetch internet code ranges' } });
  }
};

// GET /api/internet-codes
export const getAllInternetCodes = async (req: Request, res: Response) => {
  try {
    const { range_id, used, page = '1', pageSize = '50' } = req.query;
    const offset = (Number(page) - 1) * Number(pageSize);

    let queryText = 'SELECT * FROM internet_codes WHERE 1=1';
    const params: any[] = [];

    if (range_id) {
      params.push(range_id);
      queryText += ` AND range_id = $${params.length}`;
    }

    if (used !== undefined) {
      params.push(used === 'true');
      queryText += ` AND used = $${params.length}`;
    }

    queryText += `
      ORDER BY code ASC
      LIMIT $${params.length + 1} OFFSET $${params.length + 2}
    `;

    params.push(Number(pageSize), offset);

    const result = await query(queryText, params);

    res.json({ codes: result.rows });
  } catch (error) {
    console.error('Error fetching internet codes:', error);
    res.status(500).json({ error: { message: 'Failed to fetch internet codes' } });
  }
};

// PATCH /api/internet-codes/:id/use
export const markInternetCodeAsUsed = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = await query(
      'UPDATE internet_codes SET used = true, used_at = CURRENT_TIMESTAMP WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: { message: 'Internet code not found' } });
    }

    res.json({ code: result.rows[0] });
  } catch (error) {
    console.error('Error marking internet code as used:', error);
    res.status(500).json({ error: { message: 'Failed to mark internet code as used' } });
  }
};
