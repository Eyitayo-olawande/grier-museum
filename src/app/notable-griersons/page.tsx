import type { Metadata } from 'next';
import { getProfiles } from '@/lib/content';
import styles from './page.module.css';
import ArtStrip from '@/components/art/ArtStrip';
import ProfileSearch from './ProfileSearch';

export const metadata: Metadata = {
  title: 'Notable Griersons',
  description:
    'Profiles of distinguished alumni of Grier House, Government College Ibadan, presented in alphabetical order.',
};

export default async function NotableGriersonsPage() {
  const profiles = await getProfiles();

  return (
    <>
      {/* PAGE HERO */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Grier House Museum &amp; Library</p>
          <h1 className={styles.title}>Notable Griersons</h1>
          <p className={styles.subtitle}>
            Distinguished alumni of Grier House, Government College Ibadan, presented in alphabetical order by surname.
          </p>
          <div className={styles.stat}>
            <span className={styles.statNum}>{profiles.length}</span>
            <span className={styles.statLabel}>profiles at launch &middot; ongoing additions</span>
          </div>
        </div>
      </section>

      {/* SEARCH + A–Z NAV + LISTING (client component handles filtering) */}
      <ProfileSearch profiles={profiles} />

      {/* ORIGINAL ART WORKS FROM THE MUSEUM */}
      <ArtStrip start={9} />
    </>
  );
}
