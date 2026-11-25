'use client';

import type { WsItem } from '@/content/wholesale';
import { extraWords, type Answers, type WsOption } from '@/content/wsItemFields';
import d from './wsDetails.module.css';

/** The choices on top of colors and sizes (a player's name, a cut): each with what it adds. */
export default function WsOptions({ item, answers, onChange }: { item: WsItem; answers: Answers; onChange: (a: Answers) => void }) {
  const put = (o: WsOption, value: string) => onChange({ ...answers, [o.id]: value });
  return (
    <div className={d.options}>
      {(item.options ?? []).map((o) => {
        const note = [extraWords(o.price), o.required ? '' : 'optional'].filter(Boolean).join(' · ');
        const label = (
          <>
            {o.name} {note && <span>{note}</span>}
          </>
        );
        if (o.type === 'checkbox') {
          return (
            <label key={o.id} className={d.check}>
              <input type="checkbox" checked={Boolean(answers[o.id])} onChange={(e) => put(o, e.target.checked ? 'Yes' : '')} />
              <span>{label}</span>
            </label>
          );
        }
        return (
          <label key={o.id} className={d.field}>
            <span style={{ color: 'inherit', fontWeight: 700 }}>{label}</span>
            {o.type === 'dropdown' ? (
              <select value={answers[o.id] ?? ''} onChange={(e) => put(o, e.target.value)}>
                <option value="">Choose…</option>
                {o.values.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            ) : (
              <input type={o.type === 'date' ? 'date' : 'text'} inputMode={o.type === 'number' ? 'numeric' : undefined} maxLength={60} value={answers[o.id] ?? ''} onChange={(e) => put(o, o.type === 'number' ? e.target.value.replace(/[^\d]/g, '') : e.target.value)} />
            )}
          </label>
        );
      })}
    </div>
  );
}
