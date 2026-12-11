/**
 * The careers page's own words in English and Spanish (the design's English / Español switch). A partner's own text
 * (headline, intro, culture, benefits, the roles themselves) shows as they wrote it.
 */
export type Lang = 'en' | 'es';
const WORDS = {
  careers: ['Careers', 'Empleos'],
  openRoles: ['Open Roles', 'Puestos abiertos'],
  allOpenRoles: ['All Open Roles', 'Todos los puestos'],
  featured: ['Featured Roles', 'Puestos destacados'],
  whyWork: ['Why Work Here', 'Por qué trabajar aquí'],
  fromStaff: ['From Our Staff', 'De nuestro equipo'],
  life: ['Life at', 'La vida en'],
  jobsAt: ['Jobs at', 'Empleos en'],
  open: ['open', 'abiertos'],
  all: ['All', 'Todos'],
  coaching: ['Coaching', 'Entrenadores'],
  events: ['Events & Front Desk', 'Eventos'],
  internships: ['Internships', 'Pasantías'],
  none: ['No open roles in this category', 'No hay puestos en esta categoría'],
  noneAtAll: ['No open roles right now. Check back soon.', 'No hay puestos abiertos por ahora. Vuelve pronto.'],
  apply: ['Apply', 'Aplicar'],
  viewRole: ['View Role', 'Ver puesto'],
  youth: ['Works With Youth', 'Trabaja con jóvenes'],
  playVideo: ['Play Video', 'Ver video'],
  foot: ['Equal Opportunity Employer · Accommodations on request · Powered by Compete Like Pros', 'Empleador con igualdad de oportunidades · Adaptaciones a pedido · Con tecnología de Compete Like Pros'],
  missing: ['This careers page isn’t available.', 'Esta página de empleos no está disponible.'],
} as const satisfies Record<string, readonly [string, string]>;
export type WordKey = keyof typeof WORDS;
export const word = (lang: Lang, key: WordKey) => WORDS[key][lang === 'es' ? 1 : 0];

const TYPES: Record<string, [string, string]> = {
  'full-time': ['Full-Time', 'Tiempo completo'],
  'part-time': ['Part-Time', 'Medio tiempo'],
  internship: ['Internship', 'Pasantía'],
  seasonal: ['Seasonal', 'Temporada'],
  contract: ['Contract', 'Contratista'],
  volunteer: ['Volunteer', 'Voluntario'],
};
export const typeWord = (lang: Lang, type: string) => TYPES[type]?.[lang === 'es' ? 1 : 0] ?? type;
