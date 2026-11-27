'use client';

import { useEffect, useState } from 'react';
import { createDesign, sendGuestQuote, uploadGuestImage, type BulkRequest } from '@/content/bulk';
import { uploadImage } from '@/content/partnerSession';
import { dollars } from '@/content/sourcing';
import { fetchNda, type ProjectFileIn, type ProjectNda } from '@/content/projectNda';
import { useDeliveryAddress } from '../../useDeliveryAddress';
import { imageDataUrl, type StudioBrand } from '../../useStudio';

/**
 * Start a Custom Project (the client's intake, inside "Can't Find It?"): what it is and what it's for, the first run and
 * expected reorders, budget, need-by date and delivery, files and reference links, materials and sizes, branding (a
 * logo from their brand kit or an upload), sample first or straight to production, who approves, and an optional NDA
 * (CLP's text e-signed here, or CLP sends theirs). Sent as a sourcing request with `project` (clp-api shared/project.mjs).
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HTTPS = /^https:\/\/\S+$/;
export type Fields = { what: string; purpose: string; qty: string; reorders: string; min: string; max: string; inHands: string; materials: string; colors: string; sizes: string; dims: string; notes: string; path: '' | 'sample' | 'production'; apName: string; apEmail: string; apRole: string; refs: string };
const START: Fields = { what: '', purpose: '', qty: '', reorders: '', min: '', max: '', inHands: '', materials: '', colors: '', sizes: '', dims: '', notes: '', path: '', apName: '', apEmail: '', apRole: '', refs: '' };

/** What's missing or wrong, by field (the first is the message). Pure. */
export function problems(f: Fields, today: string) {
  const out: Record<string, string> = {};
  if (!f.what.trim()) out.what = 'Tell us what it is.';
  if (!f.purpose.trim()) out.purpose = 'Tell us what it’s for.';
  const q = Number(f.qty);
  if (!Number.isInteger(q) || q < 1) out.qty = 'Enter how many for the first run.';
  const lo = dollars(f.min);
  const hi = dollars(f.max);
  if (lo === null || hi === null || (lo !== undefined && hi !== undefined && hi < lo)) out.budget = 'Enter a budget per piece in dollars (the top above the bottom).';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(f.inHands) || f.inHands < today) out.inHands = 'Pick your need-by date (from today on).';
  if (!f.path) out.path = 'Choose a sample first, or straight to production.';
  if (!f.apName.trim()) out.apName = 'Tell us who approves it on your side.';
  if (f.apEmail.trim() && !EMAIL.test(f.apEmail.trim())) out.apEmail = 'Use a valid email for who approves it.';
  const refs = f.refs.split(/\s+/).filter(Boolean);
  if (refs.some((r) => !HTTPS.test(r))) out.refs = 'Paste each reference link in full, starting with https://';
  return out;
}

export function useProject(studio: StudioBrand, start: { what: string; loc: string }, onSent: (r: BulkRequest) => void) {
  const partner = studio.partner;
  const [f, setF] = useState<Fields>({ ...START, what: start.what });
  const [who, setWho] = useState({ name: studio.user?.name ?? '', organization: '', email: studio.user?.email ?? '' });
  const [files, setFiles] = useState<ProjectFileIn[]>([]);
  const [brand, setBrand] = useState<{ kind: 'kit' | 'upload' | 'none'; logo: string }>({ kind: 'none', logo: '' });
  const [nda, setNda] = useState<ProjectNda | null>(null);
  const [ndaWanted, setNdaWanted] = useState(false);
  const [ndaName, setNdaName] = useState('');
  const [ndaAgreed, setNdaAgreed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState<BulkRequest | null>(null);
  const delivery = useDeliveryAddress(Boolean(studio.user), start.loc);
  useEffect(() => {
    let live = true;
    fetchNda().then(
      (n) => live && setNda(n),
      () => live && setNda({ text: '', version: 0 }),
    );
    return () => {
      live = false;
    };
  }, []);
  const today = new Date().toISOString().slice(0, 10);
  const bad: Record<string, string> = { ...problems(f, today) };
  if (!partner && !(who.name.trim() && EMAIL.test(who.email.trim()))) bad.who = 'Enter your name and a valid email.';
  if (brand.kind !== 'none' && !brand.logo) bad.brand = 'Pick the logo, or choose No logo.';
  if (ndaWanted && nda?.text && (!ndaAgreed || ndaName.trim().length < 2)) bad.nda = 'Type your full name and tick that you agree to sign the NDA.';

  const uploadLogo = async (file: File) => {
    setUploading(true);
    setError('');
    try {
      setBrand({ kind: 'upload', logo: partner ? await uploadImage(file) : await uploadGuestImage(await imageDataUrl(file, 1200, 200_000)) });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'That logo didn’t upload. Try a PNG or JPG.');
    } finally {
      setUploading(false);
    }
  };

  const send = async () => {
    setTried(true);
    setError('');
    const address = delivery.check();
    const first = Object.values(bad).find(Boolean);
    if (first) return setError(first);
    if (!address) return setError('Enter the full delivery address with its ZIP code.');
    setBusy(true);
    try {
      const contact = partner
        ? { name: '', organization: '', email: '', inHands: f.inHands, message: '', logoLink: '', address }
        : { name: who.name.trim(), organization: who.organization.trim(), email: who.email.trim(), inHands: f.inHands, message: '', logoLink: '', address };
      const lo = dollars(f.min);
      const hi = dollars(f.max);
      const project = {
        purpose: f.purpose.trim(),
        reorders: f.reorders.trim(),
        materials: f.materials.trim(),
        colors: f.colors.trim(),
        sizes: f.sizes.trim(),
        dims: f.dims.trim(),
        branding: brand.kind === 'none' ? { kind: 'none' as const } : brand,
        path: f.path as 'sample' | 'production',
        approver: { name: f.apName.trim(), email: f.apEmail.trim(), role: f.apRole.trim() },
        refs: f.refs.split(/\s+/).filter(Boolean),
        files,
        nda: ndaWanted ? { wanted: true, name: ndaName.trim(), agreed: ndaAgreed, version: nda?.version ?? 0 } : { wanted: false },
      };
      const brief = [f.notes.trim(), `Custom project: ${f.purpose.trim()}`].filter(Boolean).join('\n');
      const input = { itemId: 'custom', kind: 'quote' as const, styles: [], qty: Number(f.qty), priorities: [], brief, contact, sourcing: { what: f.what.trim(), ...(lo !== undefined && lo !== null ? { budgetMin: lo } : {}), ...(hi !== undefined && hi !== null ? { budgetMax: hi } : {}), project } };
      const r = partner ? await createDesign(input) : await sendGuestQuote(input);
      setSent(r);
      onSent(r);
      void delivery.keep();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send it. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return {
    partner,
    f,
    set: (k: keyof Fields) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value })),
    pick: (k: keyof Fields, v: string) => setF((x) => ({ ...x, [k]: v })),
    who,
    setWho: (k: keyof typeof who) => (e: { target: { value: string } }) => setWho((x) => ({ ...x, [k]: e.target.value })),
    files,
    addFile: (x: ProjectFileIn) => setFiles((l) => [...l, x].slice(0, 6)),
    removeFile: (i: number) => setFiles((l) => l.filter((_, j) => j !== i)),
    brand,
    setBrand,
    uploadLogo,
    logos: partner ? studio.kit.logos.filter((l) => /^https:/.test(l.src)) : [],
    nda,
    ndaWanted,
    setNdaWanted,
    ndaName,
    setNdaName,
    ndaAgreed,
    setNdaAgreed,
    uploading,
    busy,
    error,
    bad: tried ? bad : null,
    delivery,
    send,
    sent,
  };
}
export type ProjectApi = ReturnType<typeof useProject>;
