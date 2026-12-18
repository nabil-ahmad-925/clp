import type { WsItem } from '@/content/wholesale';
import SpecSheet from '../SpecSheet';
import WsDetails from '../WsDetails';
import { hasChart } from '@/content/wsSizeChart';
import ReviewsSection from './reviews/ReviewsSection';
import SizeChartTable from './size/SizeChartTable';
import a from './accordions.module.css';

/**
 * Under the product page (the design's rows): Product details (its description, CLP's details and downloads, the spec
 * sheet), Sizing (the sizes it comes in and its size chart) and Reviews & Questions.
 */
export default function ItemAccordions({ item, partner }: { item: WsItem; partner: boolean }) {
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
      {(item.sizes.length > 1 || hasChart(item.sizeChart)) && (
        <details>
          <summary>Sizing</summary>
          <div className={a.body}>
            {item.sizes.length > 1 && (
              <p>
                Comes in <b>{item.sizes.join(', ')}</b>. Mix sizes freely in one order: they all count toward the minimum and the quantity price.
              </p>
            )}
            {hasChart(item.sizeChart) && <SizeChartTable chart={item.sizeChart} />}
            <p>Between sizes? Size up for layering. Need a hand? Tell us in your notes and our team will help you pick.</p>
          </div>
        </details>
      )}
      <ReviewsSection key={item.id} item={item} partner={partner} />
    </div>
  );
}
