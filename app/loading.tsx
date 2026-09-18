// Shown while a route's server work is in flight. Deliberately quiet: a
// wordmark and a hairline that fills. The playbook's rule is a 150–300ms
// show-delay so a fast navigation never flashes a spinner — that delay lives
// in the CSS animation, so this markup renders invisible until it earns being
// seen.
export default function Loading() {
  return (
    <div className="k-boot" role="status" aria-live="polite">
      <span className="k-boot__mark" aria-hidden="true">
        KAR
      </span>
      <span className="k-boot__bar" aria-hidden="true">
        <i />
      </span>
      <span className="k-sr">Loading</span>
    </div>
  );
}
