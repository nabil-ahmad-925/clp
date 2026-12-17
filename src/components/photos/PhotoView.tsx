'use client';
/* eslint-disable @next/next/no-img-element -- the album's photos (presigned links), shown as they are. */

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { addToGalleryCart, onGalleryCart, readGalleryCart } from '@/components/cart/galleryCart';
import GalleryCart from '@/components/sections/GalleryCart';
import { Mockup } from '@/components/sections/GalleryLightbox';
import { fetchPrintBacks, type LiveAlbum, type LivePhoto } from '@/content/albums';
import { dollars, printBackKey, printFrom, printPrice, type PrintProduct } from '@/content/gallery';
import { albumHref, photoHref } from './albumMeta';
import HdOption from './buy/HdOption';
import usePrintProducts from './usePrintProducts';
import s from './PhotoAlbumPage.module.css';
import LicenseRequest from './license/LicenseRequest';
import RemovalRequest from './RemovalRequest';

const defaults = (p: PrintProduct) => Object.fromEntries(p.options.map((o) => [o.id, o.options[0].value]));

/**
 * A photo (the design's photo page): the chosen product with the photo on it, its front or back, and the album's
 * photos; beside it the free download (when the album offers it) and the prints and products with their options.
 */
export default function PhotoView({ album, photo, number, photos }: { album: LiveAlbum; photo: LivePhoto; number: number; photos: LivePhoto[] }) {
  // The products CLP offers on this album's photos (until they're read: the photo on its own, never a price that changes).
  const { products, ready } = usePrintProducts(album.partner);
  const [selection, setSelection] = useState<{ id: string; chosen: Record<string, string> }>({ id: '', chosen: {} });
  const product: PrintProduct | undefined = products.find((p) => p.id === selection.id) ?? products[0];
  const chosen = product && selection.id === product.id ? selection.chosen : product ? defaults(product) : {};
  const setChosen = (next: Record<string, string>) => product && setSelection({ id: product.id, chosen: next });
  const printable = Boolean(photo.print && ready && product);
  // Prints may be offered (until the products are read, a printable photo is taken to have some): the heading never changes.
  const offersPrints = photo.print && (!ready || products.length > 0);
  // HD to buy (the photographer's prices): a photo that isn't free and isn't blurred for the public.
  const hd = album.hd && !photo.download && !photo.blurred ? album.hd : undefined;
  const downloadable = Boolean(photo.download || hd);
  const [side, setSide] = useState<'front' | 'back'>('front');
  const [backs, setBacks] = useState<Record<string, string>>({});
  const [added, setAdded] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [cartOpen, setCartOpen] = useState(false);
  const closeCart = useCallback(() => setCartOpen(false), []);
  const [size, setSize] = useState(420);
  const strip = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // The products' back photos (once), and the cart's count.
  useEffect(() => {
    let live = true;
    fetchPrintBacks().then((b) => live && setBacks(b));
    const load = () => setCartCount(readGalleryCart().length);
    load();
    const off = onGalleryCart(load);
    return () => {
      live = false;
      off();
    };
  }, []);
  // The mockup fits the stage (its padding off), up to 420 px.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fit = () => setSize(Math.max(160, Math.min(420, Math.floor(el.clientWidth - 64))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // The current photo stays in view in the strip.
  useEffect(() => {
    strip.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [photo.id]);

  const pick = (p: PrintProduct) => {
    setSelection({ id: p.id, chosen: defaults(p) });
    setSide('front');
    setAdded(false);
  };
  const price = product ? printPrice(product, chosen) : 0;
  const name = `Photo ${number} · ${album.name}`;
  const addPrint = () => {
    if (!product) return;
    const detail = product.options.map((o) => o.options.find((x) => x.value === chosen[o.id])?.label ?? chosen[o.id]).join(' · ');
    addToGalleryCart({ kind: 'print', photoId: photo.id, src: photo.thumb, name: product.name, detail: `${detail} · ${name}`, price, qty: 1 });
    setAdded(true);
  };

  return (
    <div className={s.photoLayout}>
      <div className={s.left}>
        <div className={s.stageCard}>
          <Link href={albumHref(album.id)} className={s.back}>
            ← {album.name}
          </Link>
          <div ref={stage} className={s.stage}>
            {printable && product ? (
              <>
                <span className={s.sideLabel}>{side === 'front' ? 'FRONT' : 'BACK'}</span>
                <Mockup
                  product={product}
                  chosen={chosen}
                  src={photo.web}
                  max={size}
                  back={side === 'back'}
                  backPhoto={side === 'back' ? backs[printBackKey(product, chosen) ?? ''] : undefined}
                />
              </>
            ) : (
              <>
                <img className={`${s.plain} ${photo.blurred ? s.blurred : ''}`} src={photo.web} alt={`${album.name}, photo ${number}`} />
                {photo.blurred && <span className={s.minor}>Shows someone under 18 · blurred on public galleries</span>}
              </>
            )}
          </div>
          {printable && (
            <div className={s.sides} role="radiogroup" aria-label="Side">
              {(
                [
                  ['front', 'Front · your photo'],
                  ['back', 'Back'],
                ] as const
              ).map(([v, label]) => (
                <button key={v} type="button" role="radio" aria-checked={side === v} className={`${s.sideBtn} ${side === v ? s.sideOn : ''}`} onClick={() => setSide(v)}>
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        {photos.length > 1 && (
          <div ref={strip} className={s.strip} aria-label="Photos in this album">
            {photos.map((p, i) => (
              <Link key={p.id} href={photoHref(album.id, p.id)} className={`${s.thumb} ${p.id === photo.id ? s.thumbOn : ''}`} aria-current={p.id === photo.id ? 'page' : undefined} aria-label={`Photo ${number - photos.indexOf(photo) + i}`} scroll={false}>
                <img src={p.thumb} alt="" loading="lazy" />
              </Link>
            ))}
          </div>
        )}
      </div>

      <aside className={s.buyCard}>
        <span className={s.kicker}>
          PHOTO {number} · {album.name}
        </span>
        <h2 className={s.buyTitle}>{offersPrints ? (downloadable ? 'Download it or put it on something' : 'Put it on something') : downloadable ? 'Download this photo' : 'This photo'}</h2>
        {photo.description && <p className={s.description}>{photo.description}</p>}

        {photo.download && (
          <a className={s.option} href={photo.download} download>
            <span>
              <strong>Free Download</strong>
              <span>Full resolution · free for personal use</span>
            </span>
            <strong>Free</strong>
          </a>
        )}

        {hd && <HdOption albumId={album.id} photoId={photo.id} prices={hd} />}

        {photo.print && !ready ? (
          <p className={s.small} role="status">
            Loading prints and products…
          </p>
        ) : printable && product ? (
          <>
            <span className={s.label}>PRINTS &amp; PRODUCTS</span>
            <div className={s.products}>
              {products.map((p) => (
                <button key={p.id} type="button" aria-pressed={p.id === product.id} className={`${s.product} ${p.id === product.id ? s.productOn : ''}`} onClick={() => pick(p)}>
                  <strong>{p.name}</strong>
                  <span>from {dollars(printFrom(p))}</span>
                </button>
              ))}
            </div>
            {product.options.map((o) => {
              const current = o.options.find((x) => x.value === chosen[o.id]) ?? o.options[0];
              return (
                <div key={o.id} className={s.optGroup}>
                  <span className={s.optLabel}>{o.label}</span>
                  <div className={s.chips} role="radiogroup" aria-label={o.label}>
                    {o.options.map((x) => (
                      <button
                        key={x.value}
                        type="button"
                        role="radio"
                        aria-checked={x.value === current.value}
                        className={`${s.chip} ${x.value === current.value ? s.chipOn : ''}`}
                        onClick={() => {
                          setChosen({ ...chosen, [o.id]: x.value });
                          setAdded(false);
                        }}
                      >
                        {o.type === 'swatch' && <span className={s.swatch} style={{ background: x.swatch }} aria-hidden />}
                        {x.label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <div className={s.priceRow}>
              <span>Ships in {product.ships}</span>
              <strong>{dollars(price)}</strong>
            </div>
            <button type="button" className={s.addCart} onClick={addPrint}>
              Add to Cart · {dollars(price)}
            </button>
            {added && (
              <p className={s.added} role="status">
                Added to your cart.{' '}
                <button type="button" className={s.viewCart} onClick={() => setCartOpen(true)}>
                  View cart ({cartCount})
                </button>
              </p>
            )}
            <p className={s.small}>Printed on demand by our US print partner and shipped to your door.</p>
          </>
        ) : (
          <p className={s.small}>
            {album.forSale && !photo.print ? 'This photo is under 12 MP, too small to print well.' : 'Prints and products aren’t offered for this album.'}
            {photo.download ? ' You can still download it.' : ''}
          </p>
        )}
        {!photo.blurred && <LicenseRequest key={`lic-${photo.id}`} albumId={album.id} photoId={photo.id} />}
        <RemovalRequest key={photo.id} albumId={album.id} photoId={photo.id} />
      </aside>
      {cartOpen && <GalleryCart onClose={closeCart} />}
    </div>
  );
}
