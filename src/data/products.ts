export type ProductAvailability = 'in-stock' | 'low-stock' | 'out-of-stock';

export interface ProductGalleryImage {
  src: string;
  alt: string;
  view: string;
  fit?: 'contain' | 'cover';
}

export interface ProductVariantOption {
  id: string;
  label: string;
  available: boolean;
  priceAdjustment?: number;
}

export interface ProductVariantGroup {
  id: string;
  name: string;
  required: boolean;
  defaultOptionId?: string;
  options: readonly ProductVariantOption[];
}

export interface ProductSpecificationsData {
  crystalType?: string | null;
  material?: string | null;
  chainLength?: string | null;
  pendantSize?: string | null;
  weight?: string | null;
  closureType?: string | null;
  finish?: string | null;
  includedAccessories?: string | null;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  photoSrc?: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  crystalType: string;
  price: number;
  originalPrice: number | null;
  currency: string;
  currencyCode: string;
  availability: ProductAvailability;
  maxQuantity: number;
  image: string;
  imageAlt: string;
  imageFit?: 'contain' | 'cover';
  imagePosition?: string;
  images: readonly ProductGalleryImage[];
  description: string;
  overview: string;
  crystalDetails: {
    name: string;
    color: string;
    appearance: string;
    characteristics: string;
  };
  designDetails: string;
  specifications: ProductSpecificationsData;
  variants: readonly ProductVariantGroup[];
  relatedProducts: readonly string[];
  reviews: readonly ProductReview[];
  lengthNote: string;
  finishNote: string;
  careNote: string;
}

export interface VisualGuideItem {
  id: string;
  title: string;
  crystalDetail: string;
  note: string;
  image: string;
  imageAlt: string;
  objectPosition: string;
}

export const FEATURED_PRODUCTS: Product[] = [
  {
    id: 'product-001',
    slug: 'heirloom-lotus-crystal-necklace',
    name: 'Heirloom Lotus Crystal Necklace',
    category: 'Crystal Necklaces',
    crystalType: 'Faceted Black Crystal & Ruby Accent',
    price: 1290,
    originalPrice: null,
    currency: '₹',
    currencyCode: 'INR',
    availability: 'in-stock',
    maxQuantity: 8,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.02.43_PM_b3df471c.jpeg',
    imageAlt:
      'Double-strand black crystal necklace with seven filigree gold and crimson stone drop motifs on champagne silk',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.02.43_PM_b3df471c.jpeg',
        alt: 'Heirloom Lotus Crystal Necklace front studio view on champagne silk',
        view: 'Front View',
        fit: 'contain',
      },
      {
        src: '/src/assets/images/lotus_macro_detail_1797319443224.jpg',
        alt: 'Macro close-up of filigree antique gold lotus drop motifs with crimson center stones and black crystal beads',
        view: 'Macro Detail',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/lotus_side_profile_1797319444081.jpg',
        alt: '45-degree side profile of the Heirloom Lotus Crystal Necklace showing pendant depth and twin strand joinery',
        view: 'Side Profile',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/lotus_lifestyle_worn_1797319446140.jpg',
        alt: 'Lifestyle neckline view of the Heirloom Lotus Crystal Necklace worn over warm champagne silk',
        view: 'Lifestyle View',
        fit: 'cover',
      },
    ],
    description:
      'A double-strand faceted black crystal necklace finished with seven filigree gold-toned drop motifs inset with deep crimson accents.',
    overview:
      'Designed as a graceful heirloom silhouette, the Heirloom Lotus Crystal Necklace pairs twin strands of fine black faceted crystals with seven delicately proportioned lotus-inspired filigree drops.',
    crystalDetails: {
      name: 'Faceted Black Crystal with Crimson Stone Accents',
      color: 'Deep jet black paired with warm antique gold and ruby-crimson focal points',
      appearance: 'Multi-faceted glossy bead surfaces that catch soft ambient light',
      characteristics:
        'Strung in twin parallel rows for smooth neckline balance; subtle sheen variations occur naturally across faceted beads.',
    },
    designDetails:
      'Seven graduated gold-toned filigree motifs hang from individual bail loops along the front arc, interspersed with metallic hematite-tone faceted beads and warm gold spheres for an articulated drape.',
    specifications: {
      crystalType: 'Faceted Black Crystal & Crimson Accent Stones',
      material: 'Gold-toned alloy motifs & crystal bead strands',
      chainLength: '18 in standard (configurable length options)',
      pendantSize: null,
      weight: null,
      closureType: 'Screw barrel clasp',
      finish: 'Warm antique gold finish',
      includedAccessories: 'Protective keepsake jewelry box',
    },
    variants: [
      {
        id: 'chain-length',
        name: 'Chain Length',
        required: true,
        defaultOptionId: 'len-18',
        options: [
          { id: 'len-16', label: '16 in', available: true, priceAdjustment: 0 },
          { id: 'len-18', label: '18 in', available: true, priceAdjustment: 0 },
          { id: 'len-20', label: '20 in', available: true, priceAdjustment: 120 },
          { id: 'len-22', label: '22 in', available: false, priceAdjustment: 200 },
        ],
      },
      {
        id: 'clasp-style',
        name: 'Clasp Preference',
        required: true,
        defaultOptionId: 'clasp-barrel',
        options: [
          { id: 'clasp-barrel', label: 'Classic Screw Barrel', available: true, priceAdjustment: 0 },
          { id: 'clasp-hook', label: 'Hook & Ring', available: true, priceAdjustment: 80 },
        ],
      },
    ],
    relatedProducts: [
      'noir-faceted-crystal-pendant',
      'aurelia-gold-crystal-strand',
      'solstice-minimal-crystal-necklace',
    ],
    reviews: [],
    lengthNote: '18 in · Double-strand drape',
    finishNote: 'Warm antique gold finish with secure barrel clasp',
    careNote:
      'Lay flat in its keepsake box after wear to preserve the alignment of all seven filigree drops.',
  },
  {
    id: 'product-002',
    slug: 'aurelia-gold-crystal-strand',
    name: 'Aurelia Gold Crystal Strand',
    category: 'Crystal Necklaces',
    crystalType: 'Hand-Cut Black Crystal',
    price: 790,
    originalPrice: null,
    currency: '₹',
    currencyCode: 'INR',
    availability: 'in-stock',
    maxQuantity: 10,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.05.45_PM_80327d3c.jpeg',
    imageAlt:
      'Single-strand black crystal necklace centered with a fluted gold bead on an ivory velvet display',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.05.45_PM_80327d3c.jpeg',
        alt: 'Aurelia Gold Crystal Strand front studio view on ivory display',
        view: 'Front View',
        fit: 'contain',
      },
      {
        src: '/src/assets/images/principle_thoughtful_design_1797273022486.jpg',
        alt: 'Macro craftsmanship view of the Aurelia Gold Crystal Strand fluted gold centerpiece on artisan linen',
        view: 'Macro Detail',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/aurelia_lifestyle_worn_1797319447178.jpg',
        alt: 'Lifestyle portrait showing the Aurelia Gold Crystal Strand resting cleanly at the collarbone',
        view: 'Lifestyle View',
        fit: 'cover',
      },
    ],
    description:
      'Refined single-strand black crystal beads anchored by a sculptural fluted gold centerpiece for understated everyday wear.',
    overview:
      'Minimalist yet unmistakable, the Aurelia Gold Crystal Strand centers a ribbed spherical gold bead within a whisper-light single line of hand-strung black crystals.',
    crystalDetails: {
      name: 'Hand-Cut Black Crystal Beads',
      color: 'Satin black with champagne-gold focal contrast',
      appearance: 'Uniform fine bead silhouette with soft specular shimmer',
      characteristics:
        'Lightweight single-strand construction intended for all-day comfort and effortless layering.',
    },
    designDetails:
      'A sculpted, vertically fluted gold-toned orb sits at the lowest arc, flanked symmetrically by graduated smooth gold spacer beads that taper smoothly into the black crystal strand.',
    specifications: {
      crystalType: 'Hand-Cut Black Crystal',
      material: 'Fine black crystal beads with gold-toned ribbed centerpiece',
      chainLength: '16 in or 18 in options',
      pendantSize: null,
      weight: null,
      closureType: 'Gold-toned barrel clasp',
      finish: 'Brushed champagne-gold accents',
      includedAccessories: 'Protective keepsake jewelry box',
    },
    variants: [
      {
        id: 'chain-length',
        name: 'Chain Length',
        required: true,
        defaultOptionId: 'len-16',
        options: [
          { id: 'len-16', label: '16 in (Collarbone)', available: true, priceAdjustment: 0 },
          { id: 'len-18', label: '18 in (Classic)', available: true, priceAdjustment: 60 },
        ],
      },
    ],
    relatedProducts: [
      'solstice-minimal-crystal-necklace',
      'noir-faceted-crystal-pendant',
      'heirloom-lotus-crystal-necklace',
    ],
    reviews: [],
    lengthNote: '16 in · Collarbone length',
    finishNote: 'Brushed champagne-gold spacer beads',
    careNote:
      'Wipe the fluted centerpiece gently with a dry soft cloth to keep grooves luminous.',
  },
  {
    id: 'product-003',
    slug: 'solstice-minimal-crystal-necklace',
    name: 'Solstice Minimal Crystal Necklace',
    category: 'Crystal Necklaces',
    crystalType: 'Fine Black Crystal & Gold Bead',
    price: 690,
    originalPrice: null,
    currency: '₹',
    currencyCode: 'INR',
    availability: 'in-stock',
    maxQuantity: 10,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.04.24_PM_7bf66c18.jpeg',
    imageAlt:
      'Minimalist black crystal beaded necklace accented with delicate alternating gold beads on an ivory velvet tray',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.04.24_PM_7bf66c18.jpeg',
        alt: 'Solstice Minimal Crystal Necklace front studio display view',
        view: 'Front View',
        fit: 'contain',
      },
      {
        src: '/src/assets/images/solstice_macro_detail_1797319448204.jpg',
        alt: 'Macro and clasp detail of the Solstice Minimal Crystal Necklace showing alternating gold micro-beads and barrel clasp',
        view: 'Macro & Clasp Detail',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/principle_individual_expression_1797273022244.jpg',
        alt: 'Lifestyle close-up of the Solstice Minimal Crystal Necklace worn against natural warm ivory linen',
        view: 'Lifestyle View',
        fit: 'cover',
      },
    ],
    description:
      'Feather-light black crystal strand punctuated by rhythmic gold micro-beads at the base for effortless layering.',
    overview:
      'Our purest everyday silhouette, the Solstice Minimal Crystal Necklace distills traditional black crystal beadwork into a refined rhythmic cadence of alternating micro-textured gold spheres.',
    crystalDetails: {
      name: 'Fine Faceted Black Crystal',
      color: 'Deep obsidian black with warm gold bead rhythm',
      appearance: 'Delicate uniform beading that conforms smoothly to the neckline',
      characteristics:
        'Designed without a heavy central drop so it sits flat and effortlessly pairs with pendants or stands alone.',
    },
    designDetails:
      'Seven finely textured gold micro-beads alternate with single black crystals along the lower curve, secured at the nape by a sleek cylindrical gold-toned screw clasp.',
    specifications: {
      crystalType: 'Fine Black Crystal & Gold Micro-Beads',
      material: 'Faceted crystal beads with gold-toned textured beads',
      chainLength: '17 in fixed classic fit',
      pendantSize: null,
      weight: null,
      closureType: 'Screw barrel clasp',
      finish: 'Polished warm gold finish',
      includedAccessories: 'Protective keepsake jewelry box',
    },
    variants: [],
    relatedProducts: [
      'aurelia-gold-crystal-strand',
      'noir-faceted-crystal-pendant',
      'heirloom-lotus-crystal-necklace',
    ],
    reviews: [],
    lengthNote: '17 in · Classic everyday fit',
    finishNote: 'Polished gold-toned accents and screw clasp',
    careNote:
      'Avoid spraying fragrance directly onto the strand; fasten the screw clasp before storing to prevent tangling.',
  },
  {
    id: 'product-004',
    slug: 'noir-faceted-crystal-pendant',
    name: 'Noir Faceted Crystal Pendant',
    category: 'Crystal Necklaces',
    crystalType: 'Cut Onyx-Tone Crystal',
    price: 950,
    originalPrice: null,
    currency: '₹',
    currencyCode: 'INR',
    availability: 'in-stock',
    maxQuantity: 8,
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.06.22_PM_b8af32ed.jpeg',
    imageAlt:
      'Black crystal necklace featuring geometric cut crystal spacers and an etched gold orb centerpiece on an ivory bust',
    imageFit: 'contain',
    images: [
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.06.22_PM_b8af32ed.jpeg',
        alt: 'Noir Faceted Crystal Pendant front studio view on ivory jewelry bust',
        view: 'Front View',
        fit: 'contain',
      },
      {
        src: '/src/assets/images/detail_macro_crystal_1797272249533.jpg',
        alt: 'Macro crystal close-up of the Noir Faceted Crystal Pendant showing geometric cut black crystals and etched gold filigree orb',
        view: 'Macro Detail',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/detail_side_profile_1797272249874.jpg',
        alt: '45-degree side profile of the Noir Faceted Crystal Pendant revealing dimensional bead depth and gold link joinery',
        view: 'Side Profile',
        fit: 'cover',
      },
      {
        src: '/src/assets/images/detail_lifestyle_worn_1797272255624.jpg',
        alt: 'Natural editorial lifestyle photograph of the Noir Faceted Crystal Pendant worn at the collarbone',
        view: 'Lifestyle View',
        fit: 'cover',
      },
    ],
    description:
      'Geometric faceted black crystals frame an intricately etched gold orb centerpiece, balancing crisp light reflection with soft drape.',
    overview:
      'Featured in our Art of Every Detail study, the Noir Faceted Crystal Pendant pairs architectural bicone black crystals with a finely carved spherical gold focal bead.',
    crystalDetails: {
      name: 'Cut Onyx-Tone Geometric Crystal',
      color: 'Deep reflective obsidian black with satin antique gold focal detail',
      appearance: 'Sharp bicone crystal facets juxtaposed against fine spherical strand beads',
      characteristics:
        'Broad geometric facets create crisp specular highlights under both indoor lighting and natural daylight.',
    },
    designDetails:
      'Four bold geometric black crystal spacers—two on each side—bracket an intricately etched filigree gold sphere, transitioning cleanly into fine black crystal neck strands.',
    specifications: {
      crystalType: 'Cut Onyx-Tone Geometric Crystal',
      material: 'Faceted bicone crystals, fine crystal strand & etched gold-toned sphere',
      chainLength: '16 in, 18 in, or 20 in options',
      pendantSize: null,
      weight: null,
      closureType: 'Gold-toned barrel clasp',
      finish: 'Etched antique gold finish',
      includedAccessories: 'Protective keepsake jewelry box',
    },
    variants: [
      {
        id: 'chain-length',
        name: 'Chain Length',
        required: true,
        defaultOptionId: 'len-18',
        options: [
          { id: 'len-16', label: '16 in', available: true, priceAdjustment: 0 },
          { id: 'len-18', label: '18 in', available: true, priceAdjustment: 0 },
          { id: 'len-20', label: '20 in', available: true, priceAdjustment: 90 },
        ],
      },
    ],
    relatedProducts: [
      'heirloom-lotus-crystal-necklace',
      'aurelia-gold-crystal-strand',
      'solstice-minimal-crystal-necklace',
    ],
    reviews: [],
    lengthNote: '18 in · Statement mid-drape',
    finishNote: 'Faceted bicone crystals with filigree sphere',
    careNote:
      'Store separately in its soft keepsake box so the geometric crystal facets remain crisp and scratch-free.',
  },
];

export const VISUAL_GUIDE_STUDIES: VisualGuideItem[] = [
  {
    id: 'multi-strand-drape',
    title: 'Multi-Strand Silhouette',
    crystalDetail: 'Tri-Strand Black Crystal & Filigree Drop',
    note: 'Three fine strands converge into faceted diamond-cut beads and a lightweight sculpted drop for balanced collarbone framing.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.08.05_PM_7c7ff800.jpeg',
    imageAlt:
      'Close-up study of a three-strand black crystal necklace with a sculpted gold leaf pendant on natural woven linen',
    objectPosition: '50% 62%',
  },
  {
    id: 'cerulean-facet-study',
    title: 'Luminous Color Cuts',
    crystalDetail: 'Cerulean Faceted Crystal & Crimson Bead',
    note: 'Precision-cut translucent aqua crystals catch natural daylight, accented by warm ruby-toned and gold spacer beads.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.07.15_PM_e52304b4.jpeg',
    imageAlt:
      'Close-up study of cerulean blue faceted crystal strands with crimson and gold accent beads',
    objectPosition: '42% 45%',
  },
  {
    id: 'champagne-citrine-study',
    title: 'Warm Champagne Palette',
    crystalDetail: 'Golden Citrine-Tone Faceted Crystal',
    note: 'Soft honey-champagne faceted beads paired with deep garnet accents echo sunlit ivory silk and neutral evening attire.',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.07.16_PM_d2ab4c09.jpeg',
    imageAlt:
      'Close-up study of golden champagne faceted crystal strands accented with deep red and gold beads',
    objectPosition: '48% 46%',
  },
];
