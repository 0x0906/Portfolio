import Image from "next/image";
import portrait from "../public/admin.png";
import { Arrow } from "./art";
import ScrollEffects from "./scroll-effects";
import Hero from "./hero";
import FooterPeekaboo from "./footer-peekaboo";
import { certificates, degrees, email, github, linkedin, skills, training } from "./portfolio";
import Projects from "./projects";
import Quotes from "./quotes";
import { description, siteUrl, title } from "./site";

const profile = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: title,
  description,
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    name: "Vignesh",
    jobTitle: "Backend Developer",
    image: siteUrl && new URL("/admin.png", siteUrl),
    homeLocation: { "@type": "Place", name: "Tamil Nadu, India" },
    sameAs: [github, linkedin],
    knowsAbout: ["Node.js", "TypeScript", "PostgreSQL", "REST APIs"],
  },
};

function About() {
  return (
    <section className="about wrap" id="about" aria-labelledby="about-title">
      <div className="bio">
        <figure className="portrait">
          <Image src={portrait} alt="Portrait of Vignesh" fill placeholder="blur" sizes="(max-width: 760px) min(61vw, 300px), min(34vw, 360px)" />
          <figcaption>
            <span className="sr-only">Vignesh M</span>
            <svg viewBox="0 -1 174 44" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 14C14 -1 16 6 15 16L14 31C20 21 31 6 40 3"/>
              <path d="M34 16Q24 36 40 22M37 10l1 -1"/>
              <path d="M50 18C48 11 37 20 39 26Q42 31 51 16C48 28 42 44 36 39Q32 35 50 26L60 17"/>
              <path d="M60 16L55 28Q73 4 67 23Q64 33 75 22C91 11 75 14 74 23Q73 35 92 16C88 18 99 29 87 28Q83 27 92 25Q109 17 109 7C108 0 101 11 97 28Q111 7 108 22Q106 32 119 23"/>
              <path d="M126 29Q135 6 142 5L138 25Q150 6 159 4C157 11 146 39 170 21"/>
              <path d="M55 36Q102 29 160 32Q145 32 129 35" stroke="var(--primary)" strokeWidth="1.8"/>
            </svg>
          </figcaption>
        </figure>
        <h2 id="about-title">About me</h2>
        <div className="bio-story">
          <p>I’m a backend developer based in Tamil Nadu, India. I started building apps during my B.Sc. in Computer Science at Mannar Thirumalai Naicker College. In 2026, I earned my second degree, a Master of Computer Applications (MCA), from Madurai Kamaraj University.</p>
          <p>I got into backend development because I wanted to understand what happens on the server after someone clicks a link. For TrimURL, my URL shortener, I wanted to track clicks without making visitors wait. I made the server send the redirect first and log the click afterward.</p>
          <p>I’m looking for a junior backend role where I can build APIs and learn from other developers.</p>
        </div>
        <a className="download" href="/Vignesh_M_Resume.pdf" download>
          <svg width="22" height="22" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M8 1h4v7h2V6h2v3h-2v2h-2v2H8v-2H6V9H4V6h2v2h2z" />
            <path d="M2 13h2v3h12v-3h2v5H2z" />
          </svg>
          Download resume
          <span>PDF</span>
        </a>
      </div>
      <section className="skills">
        <div className="computer">
          <h3>Skills</h3>
          <svg viewBox="0 0 84 68" shapeRendering="crispEdges" aria-hidden="true">
            <path fill="var(--deep)" d="M4 59h78v6H4z"/>
            <path fill="currentColor" d="M10 3h58v3h4v40h-4v3H51v4h20v3h4v4h3v3H5v-4h3v-3h4v-3h19v-4H10v-3H7V6h3z"/>
            <path fill="#b7bce3" d="M13 6h53v3h3v34h-3v3H13zM34 49h14v4H34z"/>
            <path fill="var(--paper)" d="M13 6h48v3h3v34H10V9h3zM13 55h56v2h3v3H10v-3h3z"/>
            <path fill="currentColor" d="M16 10h42v2h2v24h-2v2H16v-2h-2V12h2zM48 40h9v2h-9zM17 56h46v1H17zm-3 2h52v1H14z"/>
            <path fill="#ffcf36" d="M22 14h3v3h3v2h17v-2h3v-3h3v19H22z"/>
            <path className="eyes" fill="var(--cat-fur)" d="M28 23h3v5h-3zM42 23h3v5h-3z"/>
            <path fill="var(--cat-fur)" d="M35 27h3v2h-3zM32 29h3v1h-3zm6 0h3v1h-3z"/>
            <path fill="var(--accent)" d="M16 40h4v2h-4zM78 4h2v4h4v2h-4v4h-2v-4h-4V8h4zM2 37h2v3h2v2H4v3H2v-3H0v-2h2z"/>
          </svg>
        </div>
        <dl>
          {Object.entries(skills).map(([category, names]) => (
            <div key={category}>
              <dt>{category}</dt>
              <dd>{names.map(name => <span key={name}>{name}</span>)}</dd>
            </div>
          ))}
        </dl>
      </section>
      {[{ title: "Experience", items: training }, { title: "Education", items: degrees }].map(group => (
        <section className="timeline" key={group.title}>
          <h3>{group.title}</h3>
          {group.items.map(item => (
            <div key={item.title} className="record">
              <span>{item.date}</span>
              <h4>{item.title}</h4>
              <p>{item.place}</p>
              {"description" in item && typeof item.description === "string" && <p>{item.description}</p>}
            </div>
          ))}
        </section>
      ))}
      <section className="credentials">
        <h3>Certifications</h3>
        <ul className="certificates">
          {certificates.map(({title, issuer, url}) => (
            <li key={title}>
              <a href={url} rel="noreferrer" target="_blank">
                <span>{issuer} <Arrow /></span>
                <strong>{title}</strong>
                <span className="stub" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip" href="#work">Skip to projects</a>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(profile).replace(/</g, "\\u003c") }} />
      <Hero showStats={process.env.NODE_ENV === "development" || !!process.env.DATABASE_URL} />
      <ScrollEffects />
      <main>
        <Projects />
        <About />
        <Quotes />
      </main>
      <footer id="contact" aria-label="Contact" tabIndex={-1}>
        <div className="wrap">
          <div className="footer-nav">
            <a href={github} target="_blank" rel="noopener noreferrer">GitHub <Arrow /></a>
            <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn <Arrow /></a>
            <a href="#top">Back to top <Arrow className="up" /></a>
          </div>
          <a className="email" href={"mailto:" + email} target="_blank" rel="noopener noreferrer">{email} <Arrow /></a>
        </div>
        <FooterPeekaboo />
      </footer>
    </>
  );
}
