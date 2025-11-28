import { Pool } from 'pg';

export const up = async (pool: Pool) => {
  await pool.query(`
    -- Add written_off fields to slips table
    ALTER TABLE slips
    ADD COLUMN IF NOT EXISTS written_off BOOLEAN DEFAULT false,
    ADD COLUMN IF NOT EXISTS written_off_reason TEXT,
    ADD COLUMN IF NOT EXISTS transaction_date DATE;
  `);

  console.log('Migration 002_add_written_off_fields executed successfully');
};

export const down = async (pool: Pool) => {
  await pool.query(`
    -- Remove written_off fields from slips table
    ALTER TABLE slips
    DROP COLUMN IF EXISTS written_off,
    DROP COLUMN IF EXISTS written_off_reason,
    DROP COLUMN IF EXISTS transaction_date;
  `);

  console.log('Migration 002_add_written_off_fields rolled back successfully');
};
