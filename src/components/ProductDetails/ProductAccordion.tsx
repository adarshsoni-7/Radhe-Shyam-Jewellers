import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { Product } from '../../data/products';
import { SITE_CONFIG } from '../../data/siteConfig';

interface ProductAccordionProps {
  product: Product;
}

interface AccordionItem {
  id: string;
  title: string;
  content: string;
  extra?: string;
}

export function ProductAccordion({ product }: ProductAccordionProps) {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    description: true,
  });

  const specSummary = [
    product.specifications.crystalType && `Crystal: ${product.specifications.crystalType}`,
    product.specifications.material && `Material: ${product.specifications.material}`,
    product.specifications.chainLength && `Length: ${product.specifications.chainLength}`,
    product.specifications.closureType && `Closure: ${product.specifications.closureType}`,
    product.specifications.finish && `Finish: ${product.specifications.finish}`,
    product.specifications.includedAccessories &&
      `Includes: ${product.specifications.includedAccessories}`,
  ]
    .filter(Boolean)
    .join(' · ');

  const items: AccordionItem[] = [
    {
      id: 'description',
      title: 'Product Description',
      content: product.overview,
      extra: product.designDetails,
    },
    {
      id: 'specifications',
      title: 'Materials and Specifications',
      content: specSummary,
    },
    {
      id: 'shipping',
      title: 'Shipping and Delivery',
      content: SITE_CONFIG.storePolicies.shippingSummary,
    },
    {
      id: 'returns',
      title: 'Returns and Exchanges',
      content: SITE_CONFIG.storePolicies.returnsSummary,
    },
    {
      id: 'care',
      title: 'Jewelry Care',
      content: product.careNote,
      extra: SITE_CONFIG.storePolicies.careSummary,
    },
  ];

  const toggleItem = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      aria-label="Additional product information"
      className="mt-14 sm:mt-16 pt-12 border-t border-[#E6DCD1]"
    >
      <div className="max-w-3xl">
        <h2 className="font-serif text-2xl font-normal text-[#292019]">
          Details &amp; Policies
        </h2>

        <div className="mt-6 border-t border-[#E6DCD1] divide-y divide-[#E6DCD1]">
          {items.map((item) => {
            const isOpen = Boolean(openIds[item.id]);
            const buttonId = `accordion-btn-${item.id}`;
            const panelId = `accordion-panel-${item.id}`;

            return (
              <div key={item.id}>
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="w-full min-h-[54px] py-4 flex items-center justify-between gap-4 text-left text-sm sm:text-base font-medium text-[#292019] hover:text-[#C49A55] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C49A55]"
                  >
                    <span>{item.title}</span>
                    <ChevronDown
                      size={18}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className={`shrink-0 text-[#78695D] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#C49A55]' : ''
                      }`}
                    />
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  aria-hidden={!isOpen}
                  className={[
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  ].join(' ')}
                >
                  <div className="overflow-hidden">
                    <div className="pb-5 pr-6 space-y-2.5 text-sm leading-[1.75] text-[#78695D]">
                      <p>{item.content}</p>
                      {item.extra && <p>{item.extra}</p>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
