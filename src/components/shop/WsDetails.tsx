import type { WsItem } from '@/content/wholesale';
import { CONDITION_WORDS } from '@/content/wsItemFields';
import d from './wsDetails.module.css';

/** Its condition when it isn't new, with what a buyer should know. */
export function ConditionNote({ item }: { item: WsItem }) {
  if (!item.condition) return null;
  return (
    <span className={d.condition}>
      <strong>Condition: {CONDITION_WORDS[item.condition]}</strong>
      {item.conditionNote ? ` ${item.conditionNote}` : ''}
    </span>
  );
}

/** Under the photos: its details and its downloads (a signed-in partner's own too). */
export default function WsDetails({ item }: { item: WsItem }) {
  const specs = item.specs ?? [];
  const files = item.files ?? [];
  if (!specs.length && !files.length) return null;
  return (
    <div className={d.root}>
      {specs.length > 0 && (
        <>
          <strong className={d.title}>Details</strong>
          <dl className={d.rows}>
            {specs.map((x) => (
              <div key={x.label}>
                <dt>{x.label}</dt>
                <dd>{x.value}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {files.length > 0 && (
        <>
          <strong className={d.title}>Downloads</strong>
          <ul className={d.files}>
            {files.map((f) => (
              <li key={f.id}>
                <a href={f.url} target="_blank" rel="noopener nofollow">
                  {f.name}
                </a>
                <span>{f.kind}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
