// Administra los códigos de participante del piloto.
//   crear p01     → imprime el código una sola vez (en la base solo queda su hash)
//   revocar p01   → desactiva el código
//   activar p01   → lo vuelve a activar
//   uso           → solicitudes por día y participante
import { createParticipant, openDb, setActive, usage } from './db.ts';

const db = openDb(Deno.env.get('DB_PATH') || '/data/drfocus.db');
const [cmd, alias] = Deno.args;

if (cmd === 'crear' && alias) {
  console.log(`${alias}\t${await createParticipant(db, alias)}`);
} else if ((cmd === 'revocar' || cmd === 'activar') && alias) {
  console.log(setActive(db, alias, cmd === 'activar') ? 'Listo.' : `No existe ${alias}.`);
} else if (cmd === 'uso') {
  console.table(usage(db));
} else {
  console.log('Uso: participant crear <alias> | revocar <alias> | activar <alias> | uso');
  Deno.exit(1);
}
