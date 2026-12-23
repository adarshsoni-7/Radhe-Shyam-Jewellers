import type { ResponsiveBrandLogo } from '../data/siteConfig';

interface BrandLogoProps {
  logo: ResponsiveBrandLogo;
  priority?: boolean;
  className?: string;
}

function getMimeType(src: string): string | undefined {
  if (src.endsWith('.webp')) return 'image/webp';
  if (src.endsWith('.png')) return 'image/png';
  if (src.endsWith('.jpg') || src.endsWith('.jpeg')) return 'image/jpeg';
  return undefined;
}

/**
 * Renders the transparent RS Necklace and Jewellery monogram at balanced luxury dimensions:
 * - Desktop (> 1024px): 88px tall (width proportional to 1104:940 crest)
 * - Tablet (601px - 1024px): 80px tall
 * - Mobile (<= 600px): 72px tall
 */
export function BrandLogo({ logo, priority = true, className = '' }: BrandLogoProps) {
  const desktopType = getMimeType(logo.desktopSrc);
  const tabletType = getMimeType(logo.tabletSrc);

  return (
    <span
      data-testid="brand-logo-wrapper"
      className={[
        'inline-flex items-center justify-start shrink-0 bg-transparent',
        'h-[72px] w-[85px]',
        'min-[601px]:h-[80px] min-[601px]:w-[94px]',
        'min-[1025px]:h-[88px] min-[1025px]:w-[103px]',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <picture className="block w-full h-full">
        <source
          media="(min-width: 1025px)"
          srcSet={logo.desktopSrc}
          type={desktopType}
        />
        <source
          media="(min-width: 601px)"
          srcSet={logo.tabletSrc}
          type={tabletType}
        />
        <img
          src={logo.mobileSrc}
          alt={logo.alt}
          width={Math.round((logo.dimensions.desktop * 1104) / 940)}
          height={logo.dimensions.desktop}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          className="block w-full h-full object-contain object-left"
        />
      </picture>
    </span>
  );
}
