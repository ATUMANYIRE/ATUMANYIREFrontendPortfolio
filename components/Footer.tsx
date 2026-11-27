import Link from "next/link";
import { PROFILE } from "@/data/projects";
import { CopyEmail, KigaliClock } from "./Actions";
import Fit from "./Fit";

export default function Footer() {
  return (
    <footer id="contact" className="footer">
      <div className="wrap">
        <p className="kicker">{PROFILE.availability}</p>
        <div className="hire mt-4">
          <h2 className="display">
            Hire
            <br />
            me
          </h2>
          <a href={`mailto:${PROFILE.email}?subject=${encodeURIComponent("Frontend developer opportunity")}`} className="hire-arrow" aria-label="Email me about an opportunity">
            ↘
          </a>
        </div>
        <a href={`mailto:${PROFILE.email}`} className="footer-mail">
          {PROFILE.email}
        </a>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={`mailto:${PROFILE.email}`} className="btn btn-solid">
            Email me
          </a>
          <CopyEmail />
          <a href={PROFILE.resume} download className="btn">
            Download résumé
          </a>
        </div>

        <div className="footer-columns">
          <div>
            <h3>Based in</h3>
            <p className="font-bold uppercase">{PROFILE.city}</p>
            <p>Time zone {PROFILE.timezone}</p>
          </div>
          <div>
            <h3>Pages</h3>
            <Link href="/#work">Work</Link>
            <Link href="/#about">About</Link>
            <Link href="/#experience">Experience</Link>
            <Link href="/#skills">Skills</Link>
            <Link href="/resume">Résumé</Link>
          </div>
          <div>
            <h3>Elsewhere</h3>
            <a href={PROFILE.github} target="_blank" rel="noreferrer">
              GitHub ↗
            </a>
            <a href={`mailto:${PROFILE.email}`}>Email</a>
          </div>
          <div>
            <h3>Time in Kigali</h3>
            <p className="clock">
              <KigaliClock />
            </p>
          </div>
        </div>

        <Fit text="ATUMANYIRE" className="footer-name" height={168} />

        <div className="footer-base">
          <p>© 2026 {PROFILE.name}</p>
          <a href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
