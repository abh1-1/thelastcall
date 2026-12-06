export default function Marquee({
  items,
  reverse = false,
  fast = false,
  tone = "acid",
}: {
  items: string[];
  reverse?: boolean;
  fast?: boolean;
  tone?: "acid" | "pink" | "plain";
}) {
  const band =
    tone === "acid"
      ? "bg-acid text-night"
      : tone === "pink"
        ? "bg-pink text-night"
        : "bg-night-2 text-ink border-y border-white/10";
  const anim = fast ? "marquee-track-fast" : reverse ? "marquee-reverse" : "marquee-track";

  return (
    <div className={`overflow-hidden ${band}`}>
      <div className={`flex w-max ${anim}`}>
        {[0, 1].map((dup) => (
          <div key={dup} className="flex shrink-0 items-center" aria-hidden={dup === 1}>
            {items.map((item, i) => (
              <span
                key={`${dup}-${i}`}
                className="flex items-center whitespace-nowrap py-2.5 text-[11px] font-bold uppercase tracking-[0.22em]"
              >
                <span className="px-4">{item}</span>
                <span className="opacity-40">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
