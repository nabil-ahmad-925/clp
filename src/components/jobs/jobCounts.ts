import type { JobCell } from '@/content/jobs';

/** The board's four filters (each a list of ids; none chosen is every role). */
export type JobFilters = { sports: string[]; types: string[]; roles: string[]; workplaces: string[] };

/**
 * How many roles these filters would show, from the API's count table (roles already matching the search and
 * location): exact for any choice, as the filter menus show before Apply. A role listing no sport is for any sport.
 */
export const countCells = (cells: JobCell[], f: JobFilters) =>
  cells.reduce(
    (n, c) =>
      (!f.types.length || f.types.includes(c.type)) &&
      (!f.roles.length || f.roles.includes(c.role)) &&
      (!f.workplaces.length || f.workplaces.includes(c.workplace)) &&
      (!f.sports.length || !c.sports.length || c.sports.some((s) => f.sports.includes(s)))
        ? n + c.n
        : n,
    0,
  );
