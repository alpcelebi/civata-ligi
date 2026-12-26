/** Her sürüm bir adım; yeni tablo gerektiğinde sona eklenir, eskiler değişmez. */
export const MIGRATIONS: readonly string[] = [
  `CREATE TABLE save_state (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, updated_at INTEGER NOT NULL);
   CREATE TABLE bolt_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, amount INTEGER NOT NULL, reason TEXT NOT NULL, day TEXT NOT NULL, created_at INTEGER NOT NULL);
   CREATE INDEX idx_ledger_day ON bolt_ledger (day, reason);
   CREATE TABLE settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);`,
  `CREATE TABLE purchase (key TEXT PRIMARY KEY, product_id TEXT NOT NULL, bolts INTEGER NOT NULL, created_at INTEGER NOT NULL);`,
];
