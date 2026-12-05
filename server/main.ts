// Servidor de la función del agente para un VPS: el mismo handler que la Edge Function, con SQLite en lugar de Supabase.
import { createHandler } from '../supabase/functions/plan/handler.ts';
import { openAIProvider } from '../supabase/functions/plan/openai.ts';
import { mockProvider, type PlanningProvider } from '../supabase/functions/plan/provider.ts';
import { openDb, sqliteConsume } from './db.ts';

const env = (name: string) => Deno.env.get(name)?.trim() ?? '';

function provider(): PlanningProvider {
  if (env('PLANNING_PROVIDER') !== 'openai') return mockProvider;
  const apiKey = env('PROVIDER_API_KEY');
  const model = env('PLANNING_MODEL');
  if (!apiKey || !model) throw new Error('PLANNING_PROVIDER=openai requiere PROVIDER_API_KEY y PLANNING_MODEL');
  return openAIProvider({ apiKey, model, reasoningEffort: env('PLANNING_REASONING_EFFORT') || undefined });
}

const quiet = env('LOG_LEVEL') === 'error';
const db = openDb(env('DB_PATH') || '/data/drfocus.db');

const handler = createHandler({
  provider: provider(),
  consume: sqliteConsume(db, Number(env('DAILY_REQUEST_LIMIT') || 30)),
  timeoutMs: 45_000,
  log: (r) => {
    if (r.status >= 500) console.error(JSON.stringify(r));
    else if (!quiet) console.log(JSON.stringify(r));
  },
});

// La app llama a /plan (igual que /functions/v1/plan en Supabase). /health sirve para revisar que esté arriba.
Deno.serve({ port: Number(env('PORT') || 8000) }, (req) => {
  const { pathname } = new URL(req.url);
  if (pathname === '/health') return new Response('ok');
  if (pathname === '/plan' || pathname === '/functions/v1/plan') return handler(req);
  return new Response('Not found', { status: 404 });
});
