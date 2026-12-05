// Participantes y conteo diario en SQLite, para correr la función del agente en un VPS sin Supabase.
// Misma lógica que supabase/migrations/20261018000000_agent_participants.sql.
import { DatabaseSync } from 'node:sqlite';
import type { ConsumeRequest } from '../supabase/functions/plan/usage.ts';
import { sha256Hex } from '../supabase/functions/plan/usage.ts';

const ZONE = 'America/Mexico_City';

export function openDb(path: string): DatabaseSync {
  const db = new DatabaseSync(path);
  db.exec(`
    pragma journal_mode = wal;
    pragma busy_timeout = 5000;
    pragma foreign_keys = on;
    create table if not exists participants (
      id integer primary key,
      token_hash text not null unique,
      alias text not null unique,
      active integer not null default 1,
      created_at text not null default (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
    );
    create table if not exists daily_usage (
      participant_id integer not null references participants (id) on delete cascade,
      day text not null,
      count integer not null default 0 check (count >= 0),
      primary key (participant_id, day)
    );
  `);
  return db;
}

/** Fecha local (AAAA-MM-DD) en Ciudad de México y segundos que faltan para su medianoche. */
export function mexicoDay(now: Date): { day: string; secondsToMidnight: number } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })
      .formatToParts(now)
      .map((p) => [p.type, p.value]),
  );
  const elapsed = Number(parts.hour) * 3600 + Number(parts.minute) * 60 + Number(parts.second);
  return { day: `${parts.year}-${parts.month}-${parts.day}`, secondsToMidnight: Math.max(1, 86400 - elapsed) };
}

/** Cuenta una solicitud de forma atómica (SQLite serializa las escrituras). */
export function sqliteConsume(db: DatabaseSync, limit: number, now: () => Date = () => new Date(), globalLimit = 0): ConsumeRequest {
  const find = db.prepare('select id from participants where token_hash = ? and active = 1');
  const total = db.prepare('select coalesce(sum(count), 0) as n from daily_usage where day = ?');
  const bump = db.prepare(`
    insert into daily_usage (participant_id, day, count) values (?, ?, 1)
    on conflict (participant_id, day) do update set count = count + 1 where count < ?
    returning count`);
  return (tokenHash) => {
    if (!(limit > 0)) return Promise.resolve({ status: 'daily_limit' as const, retryAfterSeconds: mexicoDay(now()).secondsToMidnight });
    const row = find.get(tokenHash) as { id: number } | undefined;
    if (!row) return Promise.resolve({ status: 'invalid_token' as const });
    const { day, secondsToMidnight } = mexicoDay(now());
    // Tope global opcional: protege el saldo del proveedor si muchos teléfonos se registran solos.
    if (globalLimit > 0 && (total.get(day) as { n: number }).n >= globalLimit) {
      return Promise.resolve({ status: 'daily_limit' as const, retryAfterSeconds: secondsToMidnight });
    }
    const r = bump.get(row.id, day, limit) as { count: number } | undefined;
    if (!r) return Promise.resolve({ status: 'daily_limit' as const, retryAfterSeconds: secondsToMidnight });
    return Promise.resolve({ status: 'ok' as const, used: r.count });
  };
}

export async function createParticipant(db: DatabaseSync, alias: string): Promise<string> {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  const token = 'df_' + [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  db.prepare('insert into participants (token_hash, alias) values (?, ?)').run(await sha256Hex(token), alias);
  return token;
}

export function setActive(db: DatabaseSync, alias: string, active: boolean): boolean {
  return Number(db.prepare('update participants set active = ? where alias = ?').run(active ? 1 : 0, alias).changes) > 0;
}

export function usage(db: DatabaseSync): { alias: string; active: number; day: string | null; count: number | null }[] {
  return db
    .prepare(`select p.alias, p.active, u.day, u.count from participants p left join daily_usage u on u.participant_id = p.id order by u.day desc, p.alias`)
    .all() as { alias: string; active: number; day: string | null; count: number | null }[];
}

/**
 * Registro automático: cada instalación de la app pide su propio código la primera vez que usa el agente.
 * Se limita el número de registros por día para que nadie fabrique códigos sin fin.
 */
export async function registerDevice(db: DatabaseSync, maxPerDay: number, now: () => Date = () => new Date()): Promise<string | null> {
  const { day } = mexicoDay(now());
  db.exec(`create table if not exists registrations (day text primary key, count integer not null default 0)`);
  const r = db
    .prepare(`insert into registrations (day, count) values (?, 1) on conflict (day) do update set count = count + 1 where count < ? returning count`)
    .get(day, maxPerDay) as { count: number } | undefined;
  if (!r || !(maxPerDay > 0)) return null;
  const alias = `auto-${[...crypto.getRandomValues(new Uint8Array(4))].map((b) => b.toString(16).padStart(2, '0')).join('')}`;
  return createParticipant(db, alias);
}
