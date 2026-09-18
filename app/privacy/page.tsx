import type { Metadata } from "next";
import { brand } from "@/lib/content";
import { site } from "@/lib/site";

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
        <h2>Photographs and fonts</h2>
        <p>
          Typefaces are served from this site itself. Photographs are currently loaded from Unsplash,
          which means your browser requests those image files from <code>images.unsplash.com</code>{" "}
          and Unsplash can see the ordinary technical details of any web request — your IP address
          and browser — under their own privacy policy. Nothing about you is sent to them by us.
        </p>
      </section>

      <section>
        <h2>The contact form</h2>
        <p>
          If you send a message, we receive the name, email address, phone number and text you type,
          plus the date and your browser&rsquo;s user-agent string. We use it to answer you and for
          nothing else. It is never sold, and it is not added to a mailing list — there is no mailing
          list.
        </p>
        <p>
          Messages reach us by email. We keep enquiry correspondence for as long as a project
          conversation is live, and delete it within two years of the last reply.
        </p>
      </section>

      <section>
        <h2>Your requests</h2>
        <p>
          Write to{" "}
          <a className="lnk" href={`mailto:${brand.email}`}>
            {brand.email}
          </a>{" "}
          and we will send you a copy of anything we hold about you, correct it, or delete it. No
          form, no account, no wait beyond a working week.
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
      </footer>
    </article>
  );
}
