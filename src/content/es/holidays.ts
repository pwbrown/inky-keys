/**
 * Spanish holiday words (core/seasons.ts): New Year (Año Nuevo), December (Navidad) and the first
 * day of each season.
 * Thanksgiving isn't a Spanish-speaking holiday, so it has no Spanish words
 * (REQUIREMENTS §13d). A test checks each is in the bundled Spanish pack, so
 * the word filter allows it.
 */
import type { LookId } from '../../core/seasons';

export const HOLIDAY_WORDS: Readonly<Partial<Record<LookId, readonly string[]>>> = {
  // Año Nuevo.
  newYear: [
    'año', 'nuevo', 'fiesta', 'sombrero', 'confeti', 'medianoche', 'reloj', 'campanadas', 'uvas', 'uva',
    'diez', 'nueve', 'ocho', 'siete', 'seis', 'cinco', 'cuatro', 'tres', 'dos', 'uno',
    'enero', 'calendario', 'mes', 'comienzo', 'deseo', 'deseos', 'esperanza', 'baile', 'música', 'globo',
    'globos', 'brillo', 'feliz', 'amigos', 'abrazo', 'brindis', 'alegría', 'propósito', 'propósitos',
  ],
  christmas: [
    'nieve', 'regalo', 'regalos', 'trineo', 'duende', 'duendes', 'árbol', 'estrella', 'estrellas', 'guirnalda',
    'vela', 'velas', 'galleta', 'galletas', 'chocolate', 'bufanda', 'guantes', 'cinta', 'reno', 'renos',
    'invierno', 'escarcha', 'chimenea', 'calcetín', 'calcetines', 'ángel', 'ángeles', 'juguete', 'juguetes',
    'alegría', 'feliz', 'fiesta', 'bola', 'bolas', 'campana', 'campanas', 'villancico', 'villancicos', 'turrón',
    'belén', 'pastores', 'nochebuena', 'navidad', 'gorro', 'castañas', 'luces', 'paquete', 'muñeco', 'copos',
    'reyes', 'magos', 'camello', 'hielo', 'abrazo', 'cena', 'mazapán', 'corona',
  ],
  // El primer día de cada estación.
  firstSpring: [
    'primavera', 'flor', 'flores', 'brote', 'pétalo', 'pétalos', 'tulipán', 'lluvia', 'nido', 'pájaro',
    'abeja', 'jardín', 'semilla', 'semillas', 'verde', 'hierba', 'sol',
  ],
  firstSummer: [
    'verano', 'sol', 'playa', 'arena', 'ola', 'olas', 'piscina', 'helado', 'vacaciones', 'sombrero',
    'sombra', 'brisa', 'cometa', 'nadar', 'calor',
  ],
  firstAutumn: [
    'otoño', 'hoja', 'hojas', 'bellota', 'manzana', 'bufanda', 'suéter', 'cosecha', 'calabaza', 'huerto',
    'ardilla', 'brisa', 'castaña', 'seta', 'lluvia', 'viento',
  ],
  firstWinter: [
    'invierno', 'nieve', 'escarcha', 'frío', 'guante', 'guantes', 'bufanda', 'trineo', 'chocolate', 'copo',
    'copos', 'botas', 'chimenea', 'manta', 'hielo', 'gorro',
  ],
};
