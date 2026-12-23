import { useState } from 'react';
import type { BrandPrincipleItem } from './founderData';

interface BrandPrincipleProps {
  principle: BrandPrincipleItem;
  index: number;
}

export function BrandPrinciple({ principle, index }: BrandPrincipleProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const numberLabel = `0${index + 1}`;

  return (
    <article className="group flex flex-col">
      <div className="aspect-[4/3] w-full overflow-hidden bg-[#F5EEE6] border border-[#E6DCD1]">
        {imageFailed ? (
          <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center bg-[#F5EEE6]">
            <span className="font-serif text-lg text-[#292019]">{principle.title}</span>
          </div>
        ) : (
          <img
            src={principle.image}
            alt={principle.imageAlt}
            width={1200}
            height={900}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.02]"
          />
        )}
      </div>

      <div className="pt-5 flex flex-col">
        <span className="text-xs font-medium tracking-[0.16em] tabular-nums text-[#C49A55]">
          {numberLabel}
        </span>
        <h4 className="mt-2 font-serif text-xl font-normal text-[#292019]">
          {principle.title}
        </h4>
        <p className="mt-2.5 text-sm sm:text-[15px] leading-[1.7] text-[#78695D]">
          {principle.description}
        </p>
      </div>
    </article>
  );
}
