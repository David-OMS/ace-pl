import { KitShirt } from "@/ui/kit-shirt";

type WrappedPhotoProps = {
  name: string;
  photoUrl: string | null;
  teamColor: string | null;
  /** Tailwind size classes, e.g. "size-20". */
  className: string;
  /** CSS object-position for photos that aren't head-and-shoulders. */
  focus?: string;
};

/** Player photo framed in their team colour; their kit shirt when there's no photo. */
export function WrappedPhoto({
  name,
  photoUrl,
  teamColor,
  className,
  focus = "center 30%",
}: WrappedPhotoProps): React.JSX.Element {
  const frame = { borderColor: teamColor ?? undefined };
  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- photos are pre-cropped; skip image transforms
      <img
        src={photoUrl}
        alt={name}
        width={256}
        height={256}
        decoding="async"
        style={{ ...frame, objectPosition: focus }}
        className={`${className} shrink-0 border-[3px] border-line bg-surface-alt object-cover`}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={name}
      style={frame}
      className={`${className} inline-flex shrink-0 items-center justify-center border-[3px] border-line bg-hero`}
    >
      <KitShirt color={teamColor} className="w-2/3" />
    </span>
  );
}
