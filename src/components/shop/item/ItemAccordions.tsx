import type { WsItem } from '@/content/wholesale';
import SpecSheet from '../SpecSheet';
import WsDetails from '../WsDetails';
import a from './accordions.module.css';

/**
 * Under the product page (the design's rows): Product details (its description, CLP's details and downloads, the spec
 * sheet) and Sizing (the sizes it comes in). Reviews & Questions joins them once reviews are on the site.
 */
export default function ItemAccordions({ item }: { item: WsItem }) {
  return (
    <div className={a.rows}>
      <details>
        <summary>Product details</summary>
        <div className={a.body}>
          {item.desc && <p>{item.desc}</p>}
          <WsDetails item={item} />
          <SpecSheet item={item} />
        </div>
      </details>
      {item.sizes.length > 1 && (
        <details>
          <summary>Sizing</summary>
          <div className={a.body}>
            <p>
              Comes in <b>{item.sizes.join(', ')}</b>. Mix sizes freely in one order: they all count toward the minimum and the quantity price.
            </p>
            <p>Between sizes? Size up for layering. Need a hand? Tell us in your notes and our team will help you pick.</p>
          </div>
        </details>
      )}
    </div>
  );
}
