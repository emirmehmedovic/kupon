import pool from '../db/db';
import * as migration001 from './001_initial_schema';
import * as migration002 from './002_add_written_off_fields';

const migrations = [
  { name: '001_initial_schema', up: migration001.up, down: migration001.down },
  { name: '002_add_written_off_fields', up: migration002.up, down: migration002.down }
];

const runMigrations = async () => {
  try {
    console.log('Starting migrations...');

    for (const migration of migrations) {
      console.log(`Running migration: ${migration.name}`);
      await migration.up(pool);
    }

    console.log('All migrations completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
};

runMigrations();
