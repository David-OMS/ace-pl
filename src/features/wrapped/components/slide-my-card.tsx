import { wrappedCopy as copy } from "../copy";
import type { WrappedCard } from "../types";
import { CardDownloadActions } from "./card-download-actions";
import { Display, SlideBody } from "./slide-parts";
import { WrappedCardPreview } from "./wrapped-card-preview";

export function MyCardSlide({ card }: { card: WrappedCard }): React.JSX.Element {
  return (
    <SlideBody align="start">
      <Display className="text-3xl">{copy.myCard.title}</Display>
      <div className="flex justify-center">
        <WrappedCardPreview card={card} />
      </div>
      <CardDownloadActions playerId={card.playerId} name={card.name} />
      <p className="text-center text-[13px] opacity-75">{copy.myCard.note}</p>
    </SlideBody>
  );
}
