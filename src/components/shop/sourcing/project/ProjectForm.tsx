'use client';

import DeliveryAddress from '../../DeliveryAddress';
import b from '../../bulk.module.css';
import f from '../findIt.module.css';
import { ProjectBranding, ProjectNda } from './ProjectBrandNda';
import ProjectFiles from './ProjectFiles';
import p from './project.module.css';
import type { ProjectApi } from './useProject';

/**
 * Start a Custom Project's form (the client's intake): 1 the idea, 2 how many, budget and when, 3 files and references,
 * 4 materials and sizes, 5 branding, 6 sample or production and who approves, 7 the NDA, 8 their details and delivery.
 */
export default function ProjectForm({ x }: { x: ProjectApi }) {
  const e = x.bad;
  return (
    <div className={f.form}>
      <div className={b.block}>
        <strong className={b.stepTitle}>1. Your idea</strong>
        <label className={b.field}>
          What is it?
          <input value={x.f.what} maxLength={80} aria-invalid={Boolean(e?.what)} placeholder="e.g. A foldable sideline bench" onChange={x.set('what')} />
        </label>
        <label className={b.field}>
          What is it for?
          <textarea rows={2} maxLength={300} value={x.f.purpose} aria-invalid={Boolean(e?.purpose)} placeholder="Who uses it, where, and what it has to do" onChange={x.set('purpose')} />
        </label>
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>2. How many, your budget, when</strong>
        <div className={f.three}>
          <label className={b.field}>
            First run
            <input inputMode="numeric" value={x.f.qty} aria-invalid={Boolean(e?.qty)} placeholder="50" onChange={x.set('qty')} />
          </label>
          <label className={b.field}>
            Budget each, from
            <input inputMode="decimal" value={x.f.min} aria-invalid={Boolean(e?.budget)} placeholder="$40" onChange={x.set('min')} />
          </label>
          <label className={b.field}>
            Up to
            <input inputMode="decimal" value={x.f.max} aria-invalid={Boolean(e?.budget)} placeholder="$60" onChange={x.set('max')} />
          </label>
        </div>
        <label className={b.field}>
          Expected reorders (optional)
          <input value={x.f.reorders} maxLength={80} placeholder="e.g. About 200 a year" onChange={x.set('reorders')} />
        </label>
        <label className={b.field}>
          Need-by date
          <input type="date" value={x.f.inHands} aria-invalid={Boolean(e?.inHands)} onChange={x.set('inHands')} />
        </label>
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>3. Sketches, photos, a tech pack or a sample</strong>
        <ProjectFiles x={x} />
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>4. Materials, colours, sizes</strong>
        <div className={p.two}>
          <label className={b.field}>
            Materials
            <input value={x.f.materials} maxLength={200} placeholder="e.g. Aluminum frame, canvas seat" onChange={x.set('materials')} />
          </label>
          <label className={b.field}>
            Colours
            <input value={x.f.colors} maxLength={120} placeholder="e.g. Navy and gold" onChange={x.set('colors')} />
          </label>
          <label className={b.field}>
            Sizes
            <input value={x.f.sizes} maxLength={120} placeholder="e.g. Youth and adult" onChange={x.set('sizes')} />
          </label>
          <label className={b.field}>
            Dimensions
            <input value={x.f.dims} maxLength={120} placeholder="e.g. 90 × 30 × 45 cm" onChange={x.set('dims')} />
          </label>
        </div>
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>5. Branding</strong>
        <ProjectBranding x={x} />
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>6. Sample first, and who approves</strong>
        <div className={p.kinds} role="radiogroup" aria-label="Sample first or straight to production" data-bad={Boolean(e?.path)}>
          <button type="button" role="radio" aria-checked={x.f.path === 'sample'} onClick={() => x.pick('path', 'sample')}>
            A Sample First
          </button>
          <button type="button" role="radio" aria-checked={x.f.path === 'production'} onClick={() => x.pick('path', 'production')}>
            Straight to Production
          </button>
        </div>
        <div className={f.three}>
          <label className={b.field}>
            Who approves it
            <input value={x.f.apName} maxLength={60} aria-invalid={Boolean(e?.apName)} placeholder="Name" onChange={x.set('apName')} />
          </label>
          <label className={b.field}>
            Their role
            <input value={x.f.apRole} maxLength={60} placeholder="e.g. Athletic director" onChange={x.set('apRole')} />
          </label>
          <label className={b.field}>
            Their email (optional)
            <input type="email" value={x.f.apEmail} maxLength={120} aria-invalid={Boolean(e?.apEmail)} placeholder="name@example.com" onChange={x.set('apEmail')} />
          </label>
        </div>
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>7. NDA (optional)</strong>
        <ProjectNda x={x} />
      </div>
      <div className={b.block}>
        <strong className={b.stepTitle}>8. {x.partner ? 'Where it ships' : 'Your details'}</strong>
        {!x.partner && (
          <div className={b.fields}>
            <label className={b.field}>
              Name
              <input value={x.who.name} maxLength={120} autoComplete="name" aria-invalid={Boolean(e?.who) && !x.who.name.trim()} onChange={x.setWho('name')} placeholder="Your name" />
            </label>
            <label className={b.field}>
              Organization
              <input value={x.who.organization} maxLength={120} autoComplete="organization" onChange={x.setWho('organization')} placeholder="Team, school or company" />
            </label>
            <label className={b.field}>
              Email
              <input type="email" value={x.who.email} maxLength={200} autoComplete="email" aria-invalid={Boolean(e?.who)} onChange={x.setWho('email')} placeholder="you@example.com" />
            </label>
          </div>
        )}
        <DeliveryAddress d={x.delivery} />
        <label className={b.field}>
          Anything else (optional)
          <textarea rows={2} maxLength={2000} value={x.f.notes} onChange={x.set('notes')} />
        </label>
      </div>
      {x.error && (
        <span className={b.error} role="alert">
          {x.error}
        </span>
      )}
      <div className={b.guestActions}>
        <button type="button" className={b.btnDark} disabled={x.busy || x.uploading} onClick={() => void x.send()}>
          {x.busy ? 'Sending…' : 'Start My Project'}
        </button>
        <span className={b.finePrint}>We review it, ask for anything missing, then send the brief to suitable makers. You get one quote.</span>
      </div>
    </div>
  );
}
