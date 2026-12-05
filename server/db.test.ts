import { describe, expect, it } from 'vitest';
import { sha256Hex } from '../supabase/functions/plan/usage.ts';
import { createParticipant, mexicoDay, openDb, registerDevice, setActive, sqliteConsume } from './db.ts';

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

describe('registro automático y tope global', () => {
  it('registra hasta el máximo diario y los códigos funcionan', async () => {
    const db = openDb(':memory:');
    const now = () => new Date('2026-12-04T23:00:00Z');
    const a = await registerDevice(db, 2, now);
    const b = await registerDevice(db, 2, now);
    expect(a).toMatch(/^df_/);
    expect(b).not.toBe(a);
    expect(await registerDevice(db, 2, now)).toBeNull();
    expect(await registerDevice(db, 2, () => new Date('2026-12-05T07:00:00Z'))).toMatch(/^df_/);
    expect((await sqliteConsume(db, 30, now)(await sha256Hex(a!))).status).toBe('ok');
  });

  it('el tope global corta a todos al llegar al total del día', async () => {
    const db = openDb(':memory:');
    const now = () => new Date('2026-12-04T23:00:00Z');
    const consume = sqliteConsume(db, 30, now, 2);
    const h1 = await sha256Hex(await createParticipant(db, 'p01'));
    const h2 = await sha256Hex(await createParticipant(db, 'p02'));
    expect((await consume(h1)).status).toBe('ok');
    expect((await consume(h2)).status).toBe('ok');
    expect((await consume(h1)).status).toBe('daily_limit');
    expect((await consume(h2)).status).toBe('daily_limit');
  });
});
