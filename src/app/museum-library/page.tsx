import type { Metadata } from 'next';
import Link from 'next/link';
import { getContactPage, getMuseumPage } from '@/lib/content';
import Prose from '@/components/common/Prose';
import type { Media } from '@/lib/strapi';
import styles from './page.module.css';
import ArtStrip from '@/components/art/ArtStrip';

export const metadata: Metadata = {
  title: 'Museum & Library',
  description:
    'The Grier House Museum and Library preserves the history, traditions and achievements of Grier House, Government College Ibadan. Visit us, explore the collections, or contribute to the archive.',
};


function MediaGrid({ items }: { items: Media[] }) {
  return (
    <div className={styles.mediaGrid}>
      {items.map((m) =>
        m.isVideo ? (
          <video key={m.url} src={m.url} controls preload="metadata" className={styles.mediaItem} />
        ) : (
          <a key={m.url} href={m.url} target="_blank" rel="noopener">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.thumb} alt={m.alt} loading="lazy" className={styles.mediaItem} />
          </a>
        )
      )}
    </div>
  );
}

export default async function MuseumLibraryPage() {
  const [museum, contact] = await Promise.all([getMuseumPage(), getContactPage()]);
  const volumes = (museum?.goals.match(/^- /gm) ?? []).length;

  return (
    <>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <p className={styles.eyebrow}>Grier House Museum &amp; Library</p>
          <h1 className={styles.title}>Museum &amp; Library</h1>
          <p className={styles.subtitle}>
            Preserving the history, traditions and achievements of Grier House for present and future generations of Griersons and the broader community of Government College Ibadan.
          </p>
        </div>
      </section>

      {/* INTRODUCTORY VIDEOS: a tour of the Museum and Library */}
      {museum && museum.introVideos.length > 0 && (
        <section className={styles.introVideos}>
          <div className={styles.container}>
            <div className={styles.introVideoGrid}>
              {museum.introVideos.map((v) => (
                <figure key={v.url} className={styles.introVideo}>
                  <video src={`${v.url}#t=1`} controls preload="metadata" playsInline className={styles.introVideoPlayer} />
                  {v.alt && <figcaption className={styles.introVideoCaption}>{v.alt}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* MISSION */}
      <section className={styles.mission}>
        <div className={styles.container}>
          <div className={styles.missionInner}>
            <div className={styles.missionText}>
              <p className={styles.missionEyebrow}>Our Mission</p>
              <h2 className={styles.missionTitle}>A living repository of the Grier House legacy</h2>
              <p className={styles.missionBody}>{museum?.intro}</p>
              <p className={styles.missionBody}>
                The Museum holds framed iconic photographs, original oil paintings and trophies, and the Library gives Grier House students access to encyclopedias, atlases, classic literature and biographies.
              </p>
            </div>

            <div className={styles.missionStats}>
              <div className={styles.stat}>
                <span className={styles.statNum}>1930</span>
                <span className={styles.statLabel}>Grier House Founded</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNum}>2026</span>
                <span className={styles.statLabel}>Museum Established</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNum}>{museum?.galleryImages.length ?? 0}</span>
                <span className={styles.statLabel}>Images from the Museum</span>
              </div>
              <div className={styles.stat}>
                <span className={styles.statNum}>{volumes}</span>
                <span className={styles.statLabel}>Library Volumes Listed</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* IMAGES FROM THE MUSEUM */}
      {museum && museum.galleryImages.length > 0 && (
        <section className={styles.collections}>
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Images from the Museum</h2>
            </div>
            <MediaGrid items={museum.galleryImages} />
          </div>
        </section>
      )}

      {/* CREATING THE MUSEUM */}
      {museum && museum.creatingTheMuseumMedia.length > 0 && (
        <section className={styles.collections} id="creating-the-museum">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>{museum.creatingTheMuseumTitle}</h2>
            </div>
            <MediaGrid items={museum.creatingTheMuseumMedia} />
          </div>
        </section>
      )}

      {/* CLASSIC SCULPTURE DISPLAY */}
      {museum && museum.sculpturePhotos.length > 0 && (
        <section className={styles.collections} id="sculpture-display">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Classic Sculpture Display</h2>
              <p className={styles.sectionDesc}>A curated display of classic sculptures now on permanent exhibit at the Grier House Museum.</p>
            </div>
            <div className={styles.sculptureGrid}>
              {museum.sculpturePhotos.map((m) => (
                <figure key={m.url} className={styles.sculptureItem}>
                  <a href={m.url} target="_blank" rel="noopener" className={styles.sculptureImgWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.thumb} alt={m.alt} loading="lazy" className={styles.sculpturePhoto} />
                  </a>
                  {m.alt && <figcaption className={styles.sculptureCaption}>{m.alt}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CUPS & TROPHIES */}
      {museum && museum.trophyPhotos.length > 0 && (
        <section className={styles.collections} id="cups-trophies">
          <div className={styles.container}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Cups &amp; Trophies</h2>
              <p className={styles.sectionDesc}>Trophies and cups on permanent display at the Grier House Museum.</p>
            </div>
            <div className={styles.sculptureGrid}>
              {museum.trophyPhotos.map((m) => (
                <figure key={m.url} className={styles.sculptureItem}>
                  <a href={m.url} target="_blank" rel="noopener" className={styles.sculptureImgWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={m.thumb} alt={m.alt} loading="lazy" className={styles.sculpturePhoto} />
                  </a>
                  {m.alt && <figcaption className={styles.sculptureCaption}>{m.alt}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ORIGINAL ART WORKS FROM THE MUSEUM */}
      <ArtStrip start={1} />

      {/* THE ARTIST */}
      <section className={styles.artist}>
        <div className={styles.container}>
          <div className={styles.artistInner}>
            <div className={styles.artistPhotoWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/artist-chinedu-immanuel-oct2026.webp"
                alt="Mr Chinedu Immanuel holding an oil portrait of a Grier House student at his studio in Aguda, Lagos, Oct 2026"
                className={styles.artistPhoto}
                loading="lazy"
              />
            </div>
            <div className={styles.artistText}>
              <p className={styles.artistEyebrow}>The Artist</p>
              <h2 className={styles.artistTitle}>Mr Chinedu Immanuel</h2>
              <p className={styles.artistBody}>
                Mr Chinedu Immanuel, collaborating with Dele Olusanya &lsquo;65, created the evocative oil portraits of notable Griersons now on permanent display at the Grier House Museum. He is shown here in his studio at Aguda, Lagos — October 2026.
              </p>
              <p className={styles.artistContact}>
                Contact Telephone +234-902-022-2412
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* THE LIBRARY */}
      <section className={styles.library}>
        <div className={styles.container}>
          <div className={styles.libraryGrid}>
            <Prose markdown={museum?.history} />
            <Prose markdown={museum?.goals} className={styles.volumes} />
          </div>
        </div>
      </section>

      {/* OVERSEER'S REFLECTION */}
      <section className={styles.reflection}>
        <div className={styles.container}>
          <div className={styles.reflectionInner}>
            <div className={styles.reflectionPhotoWrap}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/museum-overseer-visit-oct2026.webp"
                alt="From left to right, Kazeem Faniyi, Housemaster, Gboyega Akin-Deko, House Governor, Dele Olusanya, Committee Chairman, Bimbo Akinyemi, Deputy House Governor and Oladele Jegede, Overseer, at the Museum Oct 2026"
                className={styles.reflectionPhoto}
                loading="lazy"
              />
              <p className={styles.reflectionCaption}>
                From left to right, Kazeem Faniyi, Housemaster, Gboyega Akin-Deko, House Governor, Dele Olusanya, Committee Chairman, Bimbo Akinyemi, Deputy House Governor and Oladele Jegede, Overseer, at the Museum — Oct 2026
              </p>
            </div>
            <div className={styles.reflectionText}>
              <p className={styles.reflectionEyebrow}>From the Project Overseer</p>
              <h2 className={styles.reflectionTitle}>How the Grier House Museum and Library Has Inspired Me</h2>
              <p className={styles.reflectionBody}>
                My journey with Grier House Museum and Library has been one of passion, purpose, and inspiration. What started as an effort to preserve the history and heritage of our great House has grown into a vision of building a lasting legacy for generations to come.
              </p>
              <p className={styles.reflectionBody}>
                Seeing our old photographs, trophies, books, and historical records come together in one place reminds me that our past is worth preserving and our future is worth investing in.
              </p>
              <p className={styles.reflectionBody}>
                The Grier House Museum and Library has inspired me to understand that what matters most is not what we achieve today, but what we leave behind for those coming after us. Any visitor to this place will see that it is more than a museum or library; it is a place where history is preserved, knowledge is shared, and young minds are inspired to dream and achieve.
              </p>
              <blockquote className={styles.reflectionQuote}>
                My greatest joy is knowing that we are not just building a library; we are preserving a legacy and inspiring generations.
              </blockquote>
              <p className={styles.reflectionAuthor}>
                <strong>Oladele Jegede</strong>, Grierson &lsquo;88<br />
                Project Overseer, Grier House Museum and Library
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* VISIT & ACCESS */}
      <section className={styles.visit}>
        <div className={styles.container}>
          <div className={styles.visitInner}>
            <div className={styles.visitText}>
              <h2 className={styles.sectionTitle}>Visit &amp; Access</h2>
              {/* address and opening hours as given by the committee (Contact Page entry) */}
              <table className={styles.visitTable}>
                <tbody>
                  {contact?.address && (
                    <tr>
                      <td className={styles.visitLabel}>Address</td>
                      <td className={styles.visitValue}>
                        {contact.address.split('\n').map((line, i) => <span key={i} style={{ display: 'block' }}>{line}</span>)}
                      </td>
                    </tr>
                  )}
                  {contact?.openingHours && (
                    <tr>
                      <td className={styles.visitLabel}>Opening hours</td>
                      <td className={styles.visitValue}><Prose markdown={contact.openingHours} /></td>
                    </tr>
                  )}
                </tbody>
              </table>
              <Link href="/contact" className={styles.visitBtn}>
                Arrange a visit &rarr;
              </Link>
            </div>

            <div className={styles.visitContrib}>
              <div className={styles.contribBox}>
                {/* the chairman's appeal for books and cash donations is on the Home page */}
                <p className={styles.contribEyebrow}>Donations</p>
                <h3 className={styles.contribTitle}>Please Support the Grier Museum &amp; Library</h3>
                <p className={styles.contribBody}>
                  To maintain the Grier Museum and Library we need both books and cash donations.
                </p>
                <Link href="/#support" className={styles.contribBtn}>
                  How to support the Museum
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COMMITTEE */}
      <section className={styles.committee}>
        <div className={styles.container}>
          <div className={styles.committeeInner}>
            <h2 className={styles.committeeTitle}>Grier History and Traditions Committee</h2>
            <p className={styles.committeeBody}>
              The Grier Museum and Library is a project of the Grier History and Traditions Committee, chaired by Oladele Olusanya. Beyond the Museum and Library, the Committee organizes extracurricular activities for students living in Grier House.
            </p>
            <Link href="/contact" className={styles.committeeLink}>
              Contact the Committee &rarr;
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
