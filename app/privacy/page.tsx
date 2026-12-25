import type { Metadata } from "next";
import { brand } from "@/lib/content";
import { site } from "@/lib/site";
import ConceptNote from "@/components/ConceptNote";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${site.name} does and does not collect when you visit this site.`,
  alternates: { canonical: "/privacy" },
};

// Written to be true of THIS build, not copied from a template. If analytics,
// cookies or a CRM are added later, this page has to change in the same commit.
export default function PrivacyPage() {
  return (
    <article className="k-legal">
      <header>
        <span className="lbl">(Privacy)</span>
        <h1>What we collect</h1>
        <p className="lede">
          Short version: nothing, until you write to us. This site has no analytics, no advertising
          and no tracking cookies.
        </p>
      </header>

      <section>
        <h2>Cookies and analytics</h2>
        <p>
          None. We set no cookies and run no analytics or advertising scripts, which is why you were
          not asked to accept anything when you arrived.
        </p>
      </section>

      <section>
        <h2>A concept site</h2>
        <p>
          KAR is a concept project made by Vardan Sahakyan. There is no such studio: its name, its
          projects and its address {brand.email} are made up, and that address receives no mail.
        </p>
      </section>

      <section>
        <h2>Photographs and fonts</h2>
        <p>
          Typefaces and pictures are served from this site itself, so no other host sees your visit
          through us. The pictures are stock photographs from Unsplash and three AI-made renders.
          None of them shows a building by KAR.
        </p>
      </section>

      <section>
        <h2>The contact form</h2>
        <p>
          The form checks what you type and then tells you what happened. If it says that nothing was
          sent, nothing was sent and nothing was saved. If it says that your message was sent, it went
          to Vardan Sahakyan with the name, email address, phone number and text you typed, the date
          and your browser&rsquo;s user-agent string, and it is used only to answer you.
        </p>
        <p>
          To stop floods, the server remembers your IP address in its memory for about ten minutes.
          It is not written to a file or a database.
        </p>
      </section>

      <section>
        <h2>Changes</h2>
        <p>
          If this site ever gains analytics, a booking system or any other data collection, this page
          changes first. There is no version of it that quietly says more than the site does.
        </p>
      </section>

      <footer className="k-legal__foot">
        <span>
          {brand.word1} · {site.city} · {brand.year}
        </span>
        <a href="/">Back to the studio</a>
        <ConceptNote />
      </footer>
    </article>
  );
}
