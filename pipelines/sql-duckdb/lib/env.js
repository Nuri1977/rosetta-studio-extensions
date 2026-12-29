'use strict';
// The local runner passes each form field of a step as an upper-cased
// environment variable (the field "sql_file" arrives as SQL_FILE). An empty
// field arrives as an empty string or not at all.

const field = (name, env = process.env) => {
  const value = env[name.toUpperCase()];
  return typeof value === 'string' && value.trim() !== '' ? value : undefined;
};

// A list field is saved as one string joined with commas.
const listField = (name, env = process.env) =>
  (field(name, env) || '').split(',').map((v) => v.trim()).filter(Boolean);

const numberField = (name, fallback, env = process.env) => {
  const raw = field(name, env);
  if (raw === undefined) return fallback;
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new StepError(`${name} must be a number, got "${raw}"`);
  return n;
};

// An error whose message is the whole story for the log; no stack trace.
class StepError extends Error {}

// Runs a step's main function: exit 0 on success, 1 with the message as the
// last log line on failure.
const runStep = (label, main) => {
  main().then(
    () => process.exit(0),
    (error) => {
      const message = error instanceof StepError ? error.message : (error && error.stack) || String(error);
      console.error(`${label}: ${message}`);
      process.exit(1);
    },
  );
};

module.exports = { field, listField, numberField, StepError, runStep };
