import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProfileBySlug, getAdjacentProfiles, getProfiles } from '@/lib/content';
import ProfileHero from '@/components/profile/ProfileHero';
import ProfileBody from '@/components/profile/ProfileBody';
import PullQuote from '@/components/profile/PullQuote';
import ProfileNav from '@/components/profile/ProfileNav';
import ProfileGallery from '@/components/profile/ProfileGallery';
import ProfileSearch from '../ProfileSearch';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return (await getProfiles()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfileBySlug(slug);
  if (!profile) return {};
  return {
    title: profile.shortName,
    description: `Profile of ${profile.fullName}, distinguished Grierson, ${profile.fields.join(', ')}.`,
  };
}

export default async function ProfilePage({ params }: Props) {
  const { slug } = await params;
  const [profile, allProfiles] = await Promise.all([
    getProfileBySlug(slug),
    getProfiles(),
  ]);
  if (!profile) notFound();

  const { prev, next } = await getAdjacentProfiles(slug);

  return (
    <>
      <ProfileHero profile={profile} />
      <ProfileBody profile={profile} />
      {profile.pullQuote && (
        <PullQuote
          text={profile.pullQuote.text}
          attribution={profile.pullQuote.attribution}
          source={profile.pullQuote.source}
        />
      )}
      {profile.gallery && profile.gallery.length > 0 && (
        <ProfileGallery name={profile.shortName} photos={profile.gallery} />
      )}
      <ProfileNav prev={prev} next={next} />
      <section style={{ borderTop: '1px solid var(--rule, #e2e0db)', paddingTop: '2rem', paddingBottom: '1rem' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 1.5rem' }}>
          <p style={{ fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--maroon, #800000)', marginBottom: '0.25rem' }}>
            Grier House Museum &amp; Library
          </p>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--fg)' }}>
            Explore Other Notable Griersons
          </h2>
        </div>
        <ProfileSearch profiles={allProfiles} />
      </section>
    </>
  );
}
