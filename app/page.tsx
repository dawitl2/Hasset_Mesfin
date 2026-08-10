import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Instagram, Play } from "lucide-react";
import { Footer } from "./components/Footer";
import { Header } from "./components/Header";
import { PortfolioGallery } from "./components/PortfolioGallery";
import { siteContent } from "./data/site";

export const metadata: Metadata = { title: "Actress & Model" };

export default function Home() {
  return (
    <main>
      <section className="hero" id="home">
        <Header />
        <Image className="hero__background" src="/images/hero_background_image.webp" alt="" fill priority sizes="100vw" />
        <div className="hero__grain" aria-hidden="true" />
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">{siteContent.eyebrow}</p>
          <h1>Hasset<br />Mesfin</h1>
          <div className="hero__rule" />
          <h2>{siteContent.role}</h2>
          <p className="hero__intro">A storyteller in motion. Bringing depth, presence, and authenticity to every frame.</p>
          <div className="hero__buttons"><Link className="button button--gold" href="/portfolio/">View portfolio <span>→</span></Link><Link className="button button--outline" href="/contact/">Get in touch</Link></div>
        </div>
        <div className="hero__name-vertical" aria-hidden="true">Presence / Purpose / Story</div>
        <Image className="hero__person" src="/images/hero_person_image_nobackground.webp" alt="Hasset Mesfin seated in a black leather jacket" width={1024} height={1536} priority />
        <a className="hero__instagram" href={siteContent.instagram} target="_blank" rel="noreferrer" aria-label="Follow Hasset on Instagram"><Instagram aria-hidden="true" /><span>@hassetmesfin</span></a>
        <a className="hero__scroll" href="#about-preview"><span>Scroll to discover</span><ArrowDown aria-hidden="true" /></a>
      </section>

      <section className="about-preview section" id="about-preview">
        <div className="shell about-preview__grid">
          <div className="about-preview__portrait reveal"><div className="image-frame"><Image src="/images/about_me_imeg.webp" alt="Hasset in a white and gold Ethiopian dress in a garden" fill sizes="(max-width: 800px) 90vw, 42vw" /></div><span className="image-index">01 / Portrait</span></div>
          <div className="about-preview__copy">
            <p className="eyebrow">Meet Hasset</p>
            <h2 className="display-heading">Born to<br /><em>express.</em></h2>
            <p className="lead">I&apos;m a passionate actress and model who believes the strongest images begin with a real feeling.</p>
            <p>Dance and music keep me connected to movement; communication, organization, and leadership help me bring clarity and care to every collaboration. I&apos;m curious, fast to learn, and always ready to grow into the next story.</p>
            <Link href="/about/" className="text-link">Discover my story <span>↗</span></Link>
            <div className="signature" aria-hidden="true">Hasset</div>
          </div>
        </div>
      </section>

      <section className="selected-work section section--dark">
        <div className="shell section-heading"><div><p className="eyebrow">Selected work</p><h2 className="display-heading">A study in<br /><em>presence.</em></h2></div><p>Fashion, beauty, and movement—each frame is a chance to find a new language.</p></div>
        <div className="shell"><PortfolioGallery compact /><div className="section-action"><Link className="button button--outline" href="/portfolio/">Explore full portfolio <span>→</span></Link></div></div>
      </section>

      <section className="acting section">
        <div className="shell acting__grid">
          <div className="acting__copy"><p className="eyebrow">Acting & performance</p><h2 className="display-heading">Every role begins<br />with <em>listening.</em></h2><p className="lead">Hasset is drawn to performance that feels lived-in, emotionally specific, and open to discovery.</p><p>Her interests span screen, stage, movement, and music-led storytelling. Verified credits and reel material will be added as they become available.</p><Link className="text-link" href="/contact/?type=acting">Discuss an acting opportunity <span>↗</span></Link></div>
          <div className="acting__visual"><Image src="/images/photo_shoot3-1.webp" alt="Cinematic close portrait of Hasset in striped window light" fill sizes="(max-width: 800px) 100vw, 46vw" /><div className="reel-card"><span className="reel-card__icon"><Play fill="currentColor" aria-hidden="true" /></span><div><small>Showreel</small><strong>In preparation</strong></div></div></div>
        </div>
      </section>

      <section className="editorial-break">
        <Image src="/images/photo_shoot4-1.webp" alt="Hasset in an ornate white bridal gown lit by the setting sun" fill sizes="100vw" />
        <div className="editorial-break__shade" />
        <div className="editorial-break__copy shell"><p className="eyebrow">Expression in every form</p><blockquote>“I want to create work that feels <em>honest</em>—and leaves something behind.”</blockquote><span>Hasset Mesfin</span></div>
      </section>

      <section className="booking-callout section">
        <div className="shell booking-callout__inner"><p className="eyebrow">Available for select projects</p><h2>Have a story in mind?<br /><em>Let&apos;s bring it to life.</em></h2><p>Acting opportunities · Modeling bookings · Editorial collaborations · Brand campaigns · Casting inquiries</p><Link className="button button--gold" href="/contact/">Start a conversation <span>↗</span></Link></div>
      </section>
      <Footer />
    </main>
  );
}
