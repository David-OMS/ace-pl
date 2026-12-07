import { NEUTRAL_KIT_COLOR } from "@/config/team-colors";
import { crestInkForBackground } from "@/theme/crest-ink";

const BODY = "M14 4 5 9.5l3.4 8.6 4.6-2.3V37h22V15.8l4.6 2.3L43 9.5 34 4q-10 5.6-20 0z";

/** Same shirt as KitShirt, as an SVG data URI so Satori (the share image) can draw it. */
export function ShareKitShirt(props: { color: string | null | undefined; width: number }) {
  const color = props.color || NEUTRAL_KIT_COLOR;
  const trim = crestInkForBackground(color);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 40">
<defs><linearGradient id="s" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="white" stop-opacity="0.38"/>
<stop offset="0.45" stop-color="white" stop-opacity="0"/>
<stop offset="1" stop-color="black" stop-opacity="0.3"/></linearGradient></defs>
<path d="${BODY}" fill="${color}"/><path d="${BODY}" fill="url(#s)"/>
<path d="M8.4 18.1 5 9.5l2.2-1.3 3.3 8.7z" fill="${trim}" opacity="0.55"/>
<path d="M39.6 18.1 43 9.5l-2.2-1.3-3.3 8.7z" fill="${trim}" opacity="0.55"/>
<path d="M14 4q10 5.6 20 0" fill="none" stroke="${trim}" stroke-width="2.4" stroke-linecap="round"/>
<path d="${BODY}" fill="none" stroke="rgb(17 17 17)" stroke-width="1.6" stroke-linejoin="round"/>
</svg>`;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Satori only renders plain <img>
    <img
      alt=""
      width={props.width}
      height={Math.round((props.width * 40) / 48)}
      src={`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`}
    />
  );
}
