import { FEATURED_PRODUCTS } from '../../data/products';
import { Button } from '../Button';

interface EmptyCartProps {
  onExploreCollection: () => void;
  compact?: boolean;
}

export function EmptyCart({ onExploreCollection, compact = false }: EmptyCartProps) {
  const showcaseImage = FEATURED_PRODUCTS[0];

  return (
    <section
      aria-labelledby="empty-cart-heading"
      data-testid="empty-cart-state"
      className={
        compact
          ? 'py-8 text-center space-y-5'
          : 'max-w-2xl mx-auto py-14 sm:py-20 text-center space-y-6'
      }
    >
      <div
        className={`mx-auto bg-[#F5EEE6] border border-[#E6DCD1] p-3 ${
          compact ? 'w-32 h-40' : 'w-44 h-56 sm:w-52 sm:h-64'
        }`}
      >
        <img
          src={showcaseImage.image}
          alt={showcaseImage.imageAlt}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain"
        />
      </div>

      <div className="space-y-3 max-w-md mx-auto">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#C49A55]">
          SHOPPING BAG
        </p>
        <h2
          id="empty-cart-heading"
          className={`font-serif font-normal text-[#292019] ${
            compact ? 'text-2xl' : 'text-3xl sm:text-4xl'
          }`}
        >
          Your Cart Is Waiting.
        </h2>
        <p className="text-sm sm:text-base leading-relaxed text-[#78695D]">
          Discover something beautiful and find a piece that feels uniquely yours.
        </p>
      </div>

      <div className="pt-2 flex justify-center">
        <Button
          href="/#collection"
          variant="primary"
          size="md"
          onClick={(event) => {
            event.preventDefault();
            onExploreCollection();
          }}
        >
          Explore the Collection
        </Button>
      </div>
    </section>
  );
}
