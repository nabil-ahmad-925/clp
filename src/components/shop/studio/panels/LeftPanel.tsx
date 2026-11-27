'use client';

import type { Ctx } from '../actions';
import type { Tool } from '../useStudioState';
import Brand from './Brand';
import Graphics from './Graphics';
import Layouts from './Layouts';
import Look from './Look';
import Products from './Products';
import RosterPanel from '../roster/RosterPanel';
import Templates from './Templates';
import TextPanel from './TextPanel';
import Uploads from './Uploads';

/** The open tool's panel. */
const PANELS: Record<Tool, (p: { c: Ctx }) => React.ReactNode> = { uploads: Uploads, brand: Brand, templates: Templates, text: TextPanel, roster: RosterPanel, graphics: Graphics, look: Look, layouts: Layouts, products: Products };

export default function LeftPanel({ c }: { c: Ctx }) {
  const tool = c.st.s.tool === 'templates' && !c.st.wrap ? 'brand' : c.st.s.tool;
  const P = PANELS[tool];
  return <P c={c} />;
}
