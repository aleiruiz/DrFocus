import { describe, expect, it } from 'vitest';
import { manualRoute } from './static.ts';

describe('rutas del manual', () => {
  it('la raíz y /manual redirigen a /manual/', () => {
    expect(manualRoute('/')).toEqual({ redirect: '/manual/' });
    expect(manualRoute('/manual')).toEqual({ redirect: '/manual/' });
  });

  it('sirve el índice, las capturas y el PDF', () => {
    expect(manualRoute('/manual/')).toEqual({ file: 'index.html', type: 'text/html; charset=utf-8' });
    expect(manualRoute('/manual/img/01-bienvenida.webp')).toEqual({ file: 'img/01-bienvenida.webp', type: 'image/webp' });
    expect(manualRoute('/manual/Manual-Doctor-Focus.pdf')).toEqual({ file: 'Manual-Doctor-Focus.pdf', type: 'application/pdf' });
  });

  it('no sale de la carpeta ni sirve código', () => {
    expect(manualRoute('/manual/../main.ts')).toBeNull();
    expect(manualRoute('/manual/%2e%2e/main.ts')).toBeNull();
    expect(manualRoute('/manual/main.ts')).toBeNull();
    expect(manualRoute('/manual/%E0%A4%A')).toBeNull();
    expect(manualRoute('/plan')).toBeNull();
  });
});
