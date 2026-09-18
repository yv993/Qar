import Intro from "@/components/Intro";
import Chrome from "@/components/Chrome";
import Strip from "@/components/Strip";
import Outro from "@/components/Outro";

// One flagship scroll page whose anatomy mirrors the reference: a SINGLE
// continuous horizontal pinned strip carrying the whole narrative (hero →
// statement → manifesto → values → projects → cierre), and only after that pin
// releases does it become the vertical footer (Outro).
//
// The old per-section components (HeroPan / Manifesto / Values / Projects) are
// kept on disk but no longer composed here — Strip.tsx supersedes them.
export default function Page() {
  return (
    <>
      <Intro />
      <Chrome />
      <Strip />
      <Outro />
    </>
  );
}
