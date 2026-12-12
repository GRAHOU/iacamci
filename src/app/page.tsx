import Link from "next/link";
import Image from "next/image";
import SiteHeader from "@/components/site-header";
import AiNetwork from "@/components/ai-network";
import { CONTACT_EMAIL } from "@/lib/site-info";

const hubs = [
  { number: "01", title: "Formation", description: "Apprendre l’intelligence artificielle en la pratiquant.", href: "#formations" },
  { number: "02", title: "Innovation & projets", description: "Transformer des idées en solutions numériques utiles.", href: "#innovation" },
  { number: "03", title: "Carrières & entreprises", description: "Relier les talents aux entreprises et aux opportunités.", href: "#opportunites" },
  { number: "04", title: "Communauté", description: "Apprendre, partager et progresser ensemble.", href: "#communaute" },
  { number: "05", title: "Événements", description: "Se rencontrer lors d’ateliers et de conférences.", href: "#evenements" },
  { number: "06", title: "À propos", description: "Une organisation africaine basée à Yamoussoukro.", href: "#apropos" },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero" id="accueil">
          <div className="section-wrap hero-layout">
            <div className="hero-copy" data-reveal="up">
              <p className="eyebrow">IA CAMP CI · L’intelligence artificielle en pratique</p>
              <h1>Ici, on pratique<br /><span>l’intelligence artificielle.</span></h1>
              <p className="hero-description">Essayez les outils d’IA, apprenez à écrire de bons prompts, automatisez des tâches et construisez des projets concrets.</p>
              <ul className="hero-tags" aria-label="Ce que nous pratiquons">
                <li>IA générative</li>
                <li>Automatisation</li>
                <li>Projets concrets</li>
              </ul>
              <div className="hero-actions">
                <a className="button button-primary" href="#formations">Voir ce qu’on pratique</a>
                <Link className="text-link" href="/inscription">Rejoindre IA CAMP CI <span aria-hidden="true">→</span></Link>
              </div>
              <p className="hero-location">Yamoussoukro, Côte d’Ivoire</p>
            </div>
            <figure className="hero-demo" data-reveal="right" aria-label="Exemple d’un atelier pratique d’intelligence artificielle">
              <div className="demo-topbar">
                <span className="demo-brand-mark" aria-hidden="true">✳</span>
                <span>IA CAMP CI <b>· LAB IA</b></span>
                <span className="demo-session">MODE SIMULATION</span>
              </div>
              <div className="demo-intro">
                <span className="demo-kicker">ATELIER PRATIQUE · 01</span>
                <strong>Une idée devient<br />une expérience IA.</strong>
              </div>
              <div className="demo-orb-stage">
                <span className="demo-orbit demo-orbit-one" aria-hidden="true" />
                <span className="demo-orbit demo-orbit-two" aria-hidden="true" />
                <span className="demo-orbit demo-orbit-three" aria-hidden="true" />
                <div className="demo-core" aria-hidden="true"><span>IA</span><small>LAB CI</small></div>
                <div className="demo-hud demo-hud-challenge">
                  <span className="demo-hud-index">01 / DÉFI</span>
                  <strong>40 avis clients</strong>
                  <small>Un besoin réel</small>
                </div>
                <div className="demo-hud demo-hud-prompt">
                  <span className="demo-hud-index">02 / PROMPT</span>
                  <strong>Repérer les thèmes clés</strong>
                  <small>Tester · ajuster · vérifier</small>
                </div>
                <div className="demo-hud demo-hud-result">
                  <span className="demo-hud-index">03 / RÉSULTAT</span>
                  <strong>3 pistes à explorer</strong>
                  <small>Une base pour agir</small>
                </div>
              </div>
              <div className="demo-bottom">
                <div className="demo-bottom-copy"><span>LA MÉTHODE</span><strong>Analyser · tester · améliorer</strong></div>
                <p className="demo-caption">Exemple pédagogique, sans IA en direct.</p>
              </div>
            </figure>
          </div>
        </section>
        <section className="signature-strip" aria-label="La méthode de pratique IA CAMP CI">
          <div className="section-wrap signature-inner"><span>Cadrer un besoin</span><span>Tester l’IA</span><span>Construire un prototype</span><span>Améliorer ensemble</span></div>
        </section>
        <section className="ai-network-section" aria-labelledby="network-title">
          <div className="section-wrap network-layout">
            <div className="network-copy" data-reveal="left">
              <p className="eyebrow">Notre méthode</p>
              <h2 id="network-title">Comprendre.<br /><span>Construire. Tester.</span></h2>
              <p>On part d’un besoin concret, on choisit les bons outils d’IA et on vérifie que la solution fonctionne.</p>
            </div>
            <div className="network-art" data-reveal="right">
              <AiNetwork />
              <div className="network-legend"><span>Besoin réel</span><span>Outils IA</span><span>Solution testée</span></div>
            </div>
          </div>
        </section>
        <section className="hubs-section" id="apropos">
          <div className="section-wrap">
            <div className="section-heading" data-reveal="up"><div><p className="eyebrow">Nos domaines d’action</p><h2>Une mission.<br />Six engagements.</h2></div><p>Nous réunissons les compétences, les projets et les personnes pour faire de l’innovation une opportunité accessible.</p></div>
            <div className="hub-grid">{hubs.map((hub) => <a className="hub-card" data-reveal="up" href={hub.href} key={hub.number}><span className="hub-index">{hub.number}</span><h3>{hub.title}</h3><p>{hub.description}</p><span className="hub-arrow" aria-hidden="true">→</span></a>)}</div>
          </div>
        </section>
        <section className="academy-section" id="formations">
          <div className="section-wrap academy-layout">
            <figure className="academy-photo" data-reveal="left"><Image src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1100&q=85" alt="Des étudiants réunis pour apprendre et échanger" fill unoptimized sizes="(max-width: 760px) 100vw, 44vw" /><figcaption>Apprendre par la pratique</figcaption></figure>
            <div className="academy-content" data-reveal="right">
              <p className="eyebrow">IA CAMP ACADEMY</p><h2>Des compétences concrètes pour un monde qui change.</h2><p>Des parcours accessibles pour apprendre l’intelligence artificielle, l’automatisation et les outils numériques en faisant.</p>
              <div className="academy-list" aria-label="Domaines de formation"><div><span>01</span><p>Intelligence artificielle</p></div><div><span>02</span><p>Automatisation & outils</p></div><div><span>03</span><p>Développement numérique</p></div><div><span>04</span><p>Création & technologies émergentes</p></div></div>
              <div className="academy-foot"><small>Les prochaines sessions seront annoncées ici.</small><Link className="text-link" href="/inscription">Recevoir les actualités <span aria-hidden="true">→</span></Link></div>
            </div>
          </div>
        </section>
        <section className="build-section" id="innovation">
          <div className="section-wrap build-layout">
            <figure className="build-image" data-reveal="left"><Image src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1400&q=85" alt="Des collaborateurs travaillent sur un ordinateur portable" fill unoptimized sizes="(max-width: 760px) 100vw, 56vw" /><figcaption>IA CAMP BUILD</figcaption></figure>
            <div className="build-copy" data-reveal="right"><p className="eyebrow">Innovation & projets</p><h2>Passer de l’idée à la solution.</h2><p>Des équipes pluridisciplinaires conçoivent et développent des produits numériques, du cadrage à la présentation.</p><ul className="build-points"><li>Projets collaboratifs</li><li>Mentorat et méthode</li><li>Impact local</li></ul><Link className="text-link" href="/inscription">Découvrir le programme <span aria-hidden="true">→</span></Link></div>
          </div>
        </section>
        <section className="opportunities-section" id="opportunites"><div className="section-wrap opportunity-inner"><div data-reveal="left"><p className="eyebrow">Carrières & entreprises</p><h2>Créer des passerelles entre talents et entreprises.</h2></div><div data-reveal="right"><p>Nous préparons un espace de rencontre entre entreprises, partenaires et profils qui souhaitent contribuer aux innovations de demain.</p><Link className="button button-secondary" href="/inscription">Manifester son intérêt</Link></div></div></section>
        <section className="community-section" id="communaute"><div className="section-wrap community-layout"><figure className="community-photo" data-reveal="left"><Image src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1100&q=85" alt="Une communauté échange autour d’un projet collectif" fill unoptimized sizes="(max-width: 760px) 100vw, 42vw" /><figcaption>Une communauté qui apprend et partage</figcaption></figure><div className="community-copy" data-reveal="right"><p className="eyebrow">Communauté & événements</p><h2>Les idées avancent mieux ensemble.</h2><p>Étudiants, professionnels, formateurs, entreprises et passionnés : chacun peut apprendre, transmettre et contribuer.</p><div className="community-event" id="evenements"><span><b>Les prochaines rencontres</b><small>Les ateliers et événements seront annoncés ici.</small></span><Link className="text-link" href="/inscription">Suivre les actualités <span aria-hidden="true">→</span></Link></div></div></div></section>
        <section className="join-section"><div className="section-wrap join-inner" data-reveal="up"><div><p className="eyebrow">IA CAMP CI · Yamoussoukro</p><h2>Former les talents. Accélérer l’innovation. Créer les opportunités.</h2></div><Link className="button button-primary button-join" href="/inscription">Rejoindre IA CAMP CI</Link></div></section>
      </main>
      <footer className="site-footer"><div className="section-wrap footer-main"><a className="brand footer-brand" href="#accueil"><span>IA CAMP</span> <b>CI</b></a><p>Former les talents.<br />Accélérer l’innovation. Créer les opportunités.</p><div className="footer-location">Yamoussoukro, Côte d’Ivoire<br /><span>Apprendre · Créer · Innover · Ensemble</span></div></div><div className="section-wrap footer-bottom"><span>IA CAMP CI</span><div><a href="#apropos">À propos</a>{CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`}>Contact</a> : <span>Contact à renseigner</span>}<Link href="/confidentialite">Confidentialité</Link></div><span>FR</span></div></footer>
    </>
  );
}
