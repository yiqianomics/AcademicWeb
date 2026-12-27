import { Moon, Sun } from 'lucide-react';

/*
From Uiverse.io by WhiteNervosa - https://uiverse.io/WhiteNervosa/wicked-deer-90
MIT License, Copyright (c) WhiteNervosa (WhiteNervosa)
*/
const sections = ['Publications', 'Education', 'Awards', 'Teaching', 'Service'];

function Masthead() {
  return (
    <header id="site-nav" className="site-nav sticky top-0 mx-auto z-10 h-0 w-fit">
      <nav id="nav-links" className="nav-links flex items-center justify-center" aria-label="Primary navigation">
        <div className="section-switch">
          {sections.map(section =>
            <a key={section} className="section-key" href={'#' + section.toLowerCase()}>
              <span>{section}</span>
            </a>
          )}
        </div>
        <button hidden type="button" className="theme-toggle" aria-label="Switch to light mode">
          <Sun aria-hidden size={17} strokeWidth={1.65} />
          <Moon aria-hidden size={17} strokeWidth={1.65} />
        </button>
      </nav>
    </header>
  );
}

function Contact() {
  return (
    <div className="contact" id="contact" role="group" aria-label="Contact">
      <img className="portrait rounded-full object-cover" src="personal-assets/headshot.jpg"
        alt="Yiqian Zhang" width="800" height="800" />
      <address>
        <a href="mailto:zhang.16383@osu.edu">
          <svg viewBox="0 0 24 24" aria-hidden><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>
          zhang.16383@osu.edu
        </a>
        <a href="tel:+12172001608">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4.6 2.8h3.3c.6 0 1.1.4 1.3 1l1.1 4c.2.5 0 1.1-.4 1.5L8 11a15.4 15.4 0 0 0 5 5l1.7-1.9c.4-.4 1-.6 1.5-.4l4 1.1c.6.2 1 .7 1 1.3v3.3c0 1.1-.9 2-2 1.9A18.3 18.3 0 0 1 2.7 4.8c-.1-1.1.8-2 1.9-2Z"/></svg>
          +1 (217) 200-1608
        </a>
        <span>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M20 10c0 5.3-8 12-8 12S4 15.3 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>
          Cockins Hall 332, Columbus, OH
        </span>
      </address>
      <nav className="profile-links" aria-label="Academic and social profiles">
        <a href="https://scholar.google.com/citations?user=681-YaUAAAAJ&amp;hl=en">
          <svg viewBox="0 0 24 24" aria-hidden><path d="m0 9 12-8 12 8-5 3.4a8 8 0 0 0-14 0Z"/><circle cx="12" cy="16.4" r="6.6"/></svg>
          Google Scholar
        </a>
        <a href="https://orcid.org/0009-0004-0296-912X">
          <svg viewBox="0 0 24 24" aria-hidden><path fillRule="evenodd" d="M12 0a12 12 0 1 0 0 24 12 12 0 1 0 0-24ZM7.4 4.8a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 1 0 0-2.2ZM6.6 8.2h1.6v10.1H6.6Zm4 0h3.6a5.05 5.05 0 1 1 0 10.1h-3.6Zm1.6 1.4V17h1.9a3.7 3.7 0 1 0 0-7.4Z"/></svg>
          ORCID
        </a>
        <a href="https://www.linkedin.com/in/yiqianzhang1004/">
          <svg viewBox="0 0 24 24" aria-hidden><path fillRule="evenodd" d="M3 1h18a2 2 0 0 1 2 2v18a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2Zm3.3 3A1.9 1.9 0 1 0 6.3 7.8 1.9 1.9 0 0 0 6.3 4ZM4.7 9.4h3.2V20H4.7Zm5.4 0h3.1v1.4a3.5 3.5 0 0 1 3.2-1.7c3.4 0 4 2.2 4 5.1V20h-3.3v-5.2c0-1.2 0-2.9-1.8-2.9s-1.9 1.4-1.9 2.8V20h-3.3Z"/></svg>
          LinkedIn
        </a>
          <a href="https://x.com/zhang_yiqian_" aria-label="X">
          <svg viewBox="0 0 24 24" aria-hidden><path fillRule="evenodd" d="M2 2h6.3l5.2 7 6-7h2.3l-7.3 8.4L22 22h-6.3l-5.6-7.9L3.3 22H1l8.1-9.4Zm3.2 1.7 11.4 16.6h2.3L7.4 3.7Z"/></svg>
        </a>
      </nav>
    </div>
  );
}

function Hero() {
  return (
    <section id="hero" aria-labelledby="profile-name"
      className="hero relative">
      <div className="hero-content">
        <div className="hero-copy">
          <h1 id="profile-name">
            <span className="fuzzy">Yiqian Zhang</span><sup aria-hidden="true">*</sup>
          </h1>
          <p className="hero-bio" id="research">I’m a Ph.D. student in Biostatistics at The Ohio State University. I develop statistical methods for studying microbial communities. My work focuses on compositional data, zero counts, and microbial diversity.</p>
        </div>
        <Contact />
      </div>
    </section>
  );
}

export function Landing() {
  return (
    <>
      <div className="hero-water fixed inset-0 pointer-events-none" aria-hidden>
        <canvas className="ocean absolute inset-0 w-full h-full" />
      </div>
      <Masthead />
      <Hero />
    </>
  );
}
