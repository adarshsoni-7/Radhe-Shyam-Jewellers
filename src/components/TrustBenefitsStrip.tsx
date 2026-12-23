import { Award, Headphones, PackageCheck, RefreshCw } from 'lucide-react';
import type { TrustHighlight } from '../data/siteConfig';

interface TrustBenefitsStripProps {
  items: readonly TrustHighlight[];
}

function renderIcon(id: TrustHighlight['id']) {
  switch (id) {
    case 'shipping':
      return <PackageCheck size={20} strokeWidth={1.6} aria-hidden="true" />;
    case 'returns':
      return <RefreshCw size={20} strokeWidth={1.6} aria-hidden="true" />;
    case 'craft':
      return <Award size={20} strokeWidth={1.6} aria-hidden="true" />;
    case 'support':
      return <Headphones size={20} strokeWidth={1.6} aria-hidden="true" />;
  }
}

export function TrustBenefitsStrip({ items }: TrustBenefitsStripProps) {
  return (
    <section
      aria-label="Store assurances"
      className="w-full bg-[#FBF8F4] border-y border-[#E6DCD1]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-6 sm:py-7">
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
          {items.map((item, idx) => (
            <li
              key={item.id}
              data-animate-item
              className={`flex items-center gap-3.5 ${
                idx > 0 ? 'lg:border-l lg:border-[#E6DCD1] lg:pl-6' : ''
              }`}
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F5EEE6] border border-[#E6DCD1] text-[#A96C20] shrink-0">
                {renderIcon(item.id)}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-[#292019] leading-snug">
                  {item.title}
                </p>
                <p className="text-xs text-[#78695D] leading-snug mt-0.5">
                  {item.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
