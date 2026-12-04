import { describe, expect, it } from 'vitest';
import { sha256Hex } from '../supabase/functions/plan/usage.ts';
import { createParticipant, mexicoDay, openDb, setActive, sqliteConsume } from './db.ts';

describe('conteo de solicitudes en SQLite', () => {
  it('cuenta hasta el límite, rechaza tokens desconocidos o revocados y reinicia al día siguiente', async () => {
    const db = openDb(':memory:');
    const token = await createParticipant(db, 'p01');
    const hash = await sha256Hex(token);
    let now = new Date('2026-12-04T23:00:00Z'); // 17:00 en Ciudad de México
    const consume = sqliteConsume(db, 2, () => now);

    expect(await consume(hash)).toEqual({ status: 'ok', used: 1 });
    expect(await consume(hash)).toEqual({ status: 'ok', used: 2 });
    expect(await consume(hash)).toEqual({ status: 'daily_limit', retryAfterSeconds: 7 * 3600 });
    expect(await consume(await sha256Hex('df_otro'))).toEqual({ status: 'invalid_token' });

    now = new Date('2026-12-05T06:30:00Z'); // 00:30 del día siguiente
    expect(await consume(hash)).toEqual({ status: 'ok', used: 1 });

    setActive(db, 'p01', false);
    expect(await consume(hash)).toEqual({ status: 'invalid_token' });
  });

  it('usa el día de Ciudad de México, no el de UTC', () => {
    expect(mexicoDay(new Date('2026-12-05T05:59:59Z'))).toEqual({ day: '2026-12-04', secondsToMidnight: 1 });
  });
});

describe('límite no válido', () => {
  it('con DAILY_REQUEST_LIMIT en 0 o no numérico no deja pasar solicitudes', async () => {
    const db = openDb(':memory:');
    const hash = await sha256Hex(await createParticipant(db, 'p01'));
    expect((await sqliteConsume(db, 0)(hash)).status).toBe('daily_limit');
    expect((await sqliteConsume(db, Number('abc'))(hash)).status).toBe('daily_limit');
  });
});
