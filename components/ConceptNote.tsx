import { concept } from "@/lib/content";

// The honest line: KAR is a concept, and the pictures are not its buildings.
// It stands in the footer of EVERY page and beside the contact form.
export default function ConceptNote({ form = false, className = "" }: { form?: boolean; className?: string }) {
  return (
    <p className={`k-concept${className ? ` ${className}` : ""}`}>
      {form ? concept.form : `${concept.note} ${concept.pictures}`}
    </p>
  );
}
