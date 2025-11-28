import { Pool } from 'pg';

export const up = async (pool: Pool) => {
  await pool.query(`
    -- Create agents table
    CREATE TABLE IF NOT EXISTS agents (
      id BIGSERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    -- Create blocks table
    CREATE TABLE IF NOT EXISTS blocks (
      id BIGSERIAL PRIMARY KEY,
      agent_id BIGINT NOT NULL REFERENCES agents(id) ON DELETE CASCADE,
      serial_start BIGINT NOT NULL,
      serial_end BIGINT NOT NULL,
      assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      notes TEXT,
      CONSTRAINT check_serial_range CHECK (serial_end >= serial_start),
      CONSTRAINT unique_serial_range UNIQUE (serial_start, serial_end)
    );

    -- Create index on blocks.agent_id
    CREATE INDEX IF NOT EXISTS idx_blocks_agent_id ON blocks(agent_id);

    -- Create slips table
    CREATE TABLE IF NOT EXISTS slips (
      id BIGSERIAL PRIMARY KEY,
      block_id BIGINT NOT NULL REFERENCES blocks(id) ON DELETE CASCADE,
      serial_number BIGINT NOT NULL UNIQUE,
      has_yellow BOOLEAN DEFAULT false,
      has_white BOOLEAN DEFAULT false,
      has_pink BOOLEAN DEFAULT false,
      reservation_code TEXT,
      reservation_code_matches BOOLEAN DEFAULT false,
      amount NUMERIC(12,2),
      amount_matches BOOLEAN DEFAULT false,
      checked_at TIMESTAMP
    );

    -- Create index on slips.serial_number
    CREATE INDEX IF NOT EXISTS idx_slips_serial_number ON slips(serial_number);
    CREATE INDEX IF NOT EXISTS idx_slips_block_id ON slips(block_id);

    -- Create internet_code_ranges table
    CREATE TABLE IF NOT EXISTS internet_code_ranges (
      id BIGSERIAL PRIMARY KEY,
      start_code BIGINT NOT NULL,
      end_code BIGINT NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT check_code_range CHECK (end_code >= start_code)
    );

    -- Create internet_codes table
    CREATE TABLE IF NOT EXISTS internet_codes (
      id BIGSERIAL PRIMARY KEY,
      range_id BIGINT NOT NULL REFERENCES internet_code_ranges(id) ON DELETE CASCADE,
      code BIGINT NOT NULL UNIQUE,
      used BOOLEAN DEFAULT false,
      used_at TIMESTAMP
    );

    -- Create index on internet_codes.code
    CREATE INDEX IF NOT EXISTS idx_internet_codes_code ON internet_codes(code);
    CREATE INDEX IF NOT EXISTS idx_internet_codes_range_id ON internet_codes(range_id);
  `);

  console.log('Migration 001_initial_schema executed successfully');
};

export const down = async (pool: Pool) => {
  await pool.query(`
    DROP TABLE IF EXISTS internet_codes CASCADE;
    DROP TABLE IF EXISTS internet_code_ranges CASCADE;
    DROP TABLE IF EXISTS slips CASCADE;
    DROP TABLE IF EXISTS blocks CASCADE;
    DROP TABLE IF EXISTS agents CASCADE;
  `);

  console.log('Migration 001_initial_schema rolled back successfully');
};
