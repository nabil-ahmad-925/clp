import type { Metadata } from 'next';
import styles from '@/components/builder/BuilderPageView.module.css';
import JobsDirectory from '@/components/jobs/JobsDirectory';
import BoardSwitches from '@/components/jobs/BoardSwitches';
import { DirectorySearchProvider, DirectorySearchSlot } from '@/components/sections/DirectorySearch';
import ListingHero from '@/components/sections/ListingHero';

export const metadata: Metadata = {
  title: { absolute: 'Empleos deportivos y pasantías - Compete Like Pros™' },
  description: 'Entrenadores, eventos, pasantías y voluntariado de socios verificados de CLP. Aplica con tu perfil de CLP.',
  alternates: { canonical: '/es/empleos/', languages: { en: '/jobs/', es: '/es/empleos/' } },
};

/** The jobs board in Spanish (the design's /es/empleos): the same roles, the page's own words in Spanish. */
export default function EmpleosPage() {
  return (
    <div lang="es">
      <DirectorySearchProvider placeholder="Busca puestos, p. ej. entrenador, pasantía, eventos…" label="Puesto u organización">
        <ListingHero title={['Empleos deportivos', 'cerca de ti']} blurb="Entrenadores, eventos, pasantías y voluntariado de socios verificados de CLP. Aplica con tu perfil de CLP." extra={<BoardSwitches tab="jobs" lang="es" />} />
        <div className={`${styles.content} ${styles.listing}`} data-header-tone="dark" data-listing="">
          <DirectorySearchSlot />
          <section className={styles.partnerListing}>
            <JobsDirectory />
          </section>
        </div>
      </DirectorySearchProvider>
    </div>
  );
}
