import type { MTemplate } from '@/content/wsMeasure';
import { fieldsOf, show } from './engine';
import Fig from './Fig';
import s from './measure.module.css';

/** Before You Start (the design's mtBefore). */
export function BeforeStart() {
  return (
    <div className={s.bs}>
      <b>Before You Start</b>
      <ul>
        <li>A soft tape measure (a phone app isn’t accurate enough)</li>
        <li>Thin clothing, like a T-shirt and leggings</li>
        <li>A helper for chest, shoulders, sleeve and height</li>
        <li>Stand relaxed and look straight ahead</li>
      </ul>
    </div>
  );
}

const REF = [
  ['Youth', 'Chest', ['YS', '26–28'], ['YM', '28–30'], ['YL', '30–32'], ['YXL', '32–34']],
  ['Adult', 'Chest', ['S', '34–37'], ['M', '38–41'], ['L', '42–45'], ['XL', '46–49'], ['2XL', '50–53'], ['3XL', '54–57']],
  ['Women’s', 'Bust', ['0–2', '32–33'], ['4–6', '34–35'], ['8–10', '36–37'], ['12–14', '38–40'], ['16', '41–42']],
] as const;

/** How to Measure (the design's mtGuideHtml): every field's figure and guide, and the US size reference. */
export default function MeasureGuide({ T, back }: { T: MTemplate; back: () => void }) {
  return (
    <div className={s.f}>
      <div className={s.gh}>
        <b>How to Measure</b>
        <button type="button" className={s.gb} onClick={back}>
          Back to the Form
        </button>
      </div>
      <BeforeStart />
      {fieldsOf(T).map((f) => (
        <div key={f.k} className={s.gf}>
          <Fig k={f.fig || f.k} />
          <div>
            <b>
              {f.n}
              {f.req ? '' : ' · optional'}
            </b>
            <p>{f.how}</p>
            <dl className={s.inf}>
              <div>
                <dt>Who</dt>
                <dd>{f.who === 'helper' ? 'Ask someone to help' : 'You can do this yourself'}</dd>
              </div>
              <div>
                <dt>Measure</dt>
                <dd>{f.kind === 'garment' ? 'The garment: where you want it to end' : 'Your body, not your clothes'}</dd>
              </div>
              <div>
                <dt>Example</dt>
                <dd>{show(f.ex, f)}</dd>
              </div>
              <div>
                <dt>Typical</dt>
                <dd>
                  {show(f.rng.y[0], f)} to {show(f.rng.y[1], f)} youth · {show(f.rng.a[0], f)} to {show(f.rng.a[1], f)} adult
                </dd>
              </div>
              {f.why && (
                <div>
                  <dt>Why</dt>
                  <dd>{f.why}</dd>
                </div>
              )}
              {f.mist && (
                <div>
                  <dt>Avoid</dt>
                  <dd>{f.mist}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      ))}
      <div className={s.gs}>
        <b>US Size Reference · Chest, Inches</b>
        {REF.map(([who, what, ...cols]) => (
          <table key={who}>
            <thead>
              <tr>
                <th>{who}</th>
                {cols.map(([z]) => (
                  <th key={z}>{z}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{what}</td>
                {cols.map(([z, r]) => (
                  <td key={z}>{r}</td>
                ))}
              </tr>
            </tbody>
          </table>
        ))}
        <p>We measure in inches to the nearest ¼ inch. Centimeters work too, we convert.</p>
      </div>
    </div>
  );
}
