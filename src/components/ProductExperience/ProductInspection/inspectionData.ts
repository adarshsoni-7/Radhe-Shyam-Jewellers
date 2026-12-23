import type { Product } from '../../../data/products';

export type InspectionCategoryId = 'clarity' | 'closure' | 'craftsmanship' | 'worn';

export interface InspectionPhoto {
  src: string;
  alt: string;
  caption: string;
}

export interface InspectionCategoryData {
  id: InspectionCategoryId;
  tabLabel: string;
  title: string;
  description: string;
  photos: readonly InspectionPhoto[];
  facts: readonly { label: string; value: string }[];
}

const CLOSURE_MACRO_DOUBLE_STRAND =
  '/src/assets/images/closure_screw_barrel_macro_1797328382958.jpg';
const CRAFTSMANSHIP_NOIR_CENTERPIECE =
  '/src/assets/images/craftsmanship_pendant_setting_1797328383872.jpg';
const CLOSURE_MACRO_SINGLE_BARREL =
  '/src/assets/images/closure_gold_barrel_minimal_1797328382270.jpg';

const PRODUCT_INSPECTION_MEDIA: Record<
  string,
  Partial<Record<InspectionCategoryId, readonly InspectionPhoto[]>>
> = {
  'product-001': {
    clarity: [
      {
        src: '/src/assets/images/lotus_macro_detail_1797319443224.jpg',
        alt: 'Macro close-up of Heirloom Lotus black crystal beads and crimson center accent stones',
        caption: 'Multi-faceted jet-black crystal beads paired with crimson stone focal insets',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.02.43_PM_b3df471c.jpeg',
        alt: 'Studio overview of Heirloom Lotus double-strand black crystal alignment',
        caption: 'Balanced twin-strand symmetry across all seven filigree drops',
      },
    ],
    closure: [
      {
        src: CLOSURE_MACRO_DOUBLE_STRAND,
        alt: 'Macro view of antique gold threaded screw barrel clasp fastening double black crystal strands',
        caption: 'Antique gold-toned screw barrel clasp with knurled grip and twin jump rings',
      },
    ],
    craftsmanship: [
      {
        src: '/src/assets/images/lotus_side_profile_1797319444081.jpg',
        alt: '45-degree side profile of Heirloom Lotus filigree drops and articulated bail loops',
        caption: 'Individually hung lotus filigree drops engineered to lie flat along the neckline',
      },
      {
        src: '/src/assets/images/lotus_macro_detail_1797319443224.jpg',
        alt: 'Close-up of warm antique gold filigree work and bead spacing',
        caption: 'Hand-assembled metallic hematite-tone and gold spacer articulation',
      },
    ],
    worn: [
      {
        src: '/src/assets/images/lotus_lifestyle_worn_1797319446140.jpg',
        alt: 'Heirloom Lotus Crystal Necklace worn along the collarbone over champagne silk',
        caption: '18-inch double-strand drape framing the collarbone cleanly',
      },
    ],
  },
  'product-002': {
    clarity: [
      {
        src: '/src/assets/images/principle_thoughtful_design_1797273022486.jpg',
        alt: 'Macro close-up of Aurelia hand-cut black crystal strand and fluted gold orb',
        caption: 'Hand-cut satin-black crystal beads with soft specular highlights',
      },
    ],
    closure: [
      {
        src: CLOSURE_MACRO_SINGLE_BARREL,
        alt: 'Macro photograph of brushed champagne-gold cylindrical barrel clasp on single black crystal strand',
        caption: 'Brushed champagne-gold barrel clasp with tapered end cones for snag-free wear',
      },
    ],
    craftsmanship: [
      {
        src: '/src/assets/images/principle_thoughtful_design_1797273022486.jpg',
        alt: 'Close-up of vertically fluted gold centerpiece and graduated spacer beads',
        caption: 'Sculpted ribbed centerpiece flanked symmetrically by graduated smooth gold spacers',
      },
      {
        src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_11.05.45_PM_80327d3c.jpeg',
        alt: 'Full silhouette of Aurelia Gold Crystal Strand resting on ivory velvet',
        caption: 'Whisper-light single strand proportioned for effortless daily wear or layering',
      },
    ],
    worn: [
      {
        src: '/src/assets/images/aurelia_lifestyle_worn_1797319447178.jpg',
        alt: 'Aurelia Gold Crystal Strand worn at the collarbone',
        caption: '16-inch collarbone silhouette sitting naturally above everyday necklines',
      },
    ],
  },
  'product-003': {
    clarity: [
      {
        src: '/src/assets/images/solstice_macro_detail_1797319448204.jpg',
        alt: 'Macro detail of Solstice fine black crystal beads alternating with textured gold micro-beads',
        caption: 'Uniform obsidian-black crystal bead facets catching delicate daylight',
      },
    ],
    closure: [
      {
        src: CLOSURE_MACRO_SINGLE_BARREL,
        alt: 'Macro view of Solstice gold-toned cylindrical screw barrel clasp',
        caption: 'Slender cylindrical screw barrel clasp engineered for lightweight comfort at the nape',
      },
      {
        src: '/src/assets/images/solstice_macro_detail_1797319448204.jpg',
        alt: 'Close-up of Solstice clasp and micro-bead joinery',
        caption: 'Clean end-cap transitions keeping the minimalist strand flat',
      },
    ],
    craftsmanship: [
      {
        src: '/src/assets/images/solstice_macro_detail_1797319448204.jpg',
        alt: 'Close-up of seven textured gold micro-spheres aligned along the lower arc',
        caption: 'Rhythmic cadence of seven textured gold spheres woven between single black crystals',
      },
    ],
    worn: [
      {
        src: '/src/assets/images/principle_individual_expression_1797273022244.jpg',
        alt: 'Solstice Minimal Crystal Necklace worn against warm ivory linen',
        caption: '17-inch everyday fit designed to sit flat alone or layered with pendants',
      },
    ],
  },
  'product-004': {
    clarity: [
      {
        src: '/src/assets/images/detail_macro_crystal_1797272249533.jpg',
        alt: 'Macro photograph of Noir Faceted Crystal Pendant geometric black crystal facets',
        caption: 'Sharp bicone obsidian-tone crystal facets juxtaposed with fine spherical beads',
      },
      {
        src: CRAFTSMANSHIP_NOIR_CENTERPIECE,
        alt: 'High-contrast close-up of cut obsidian-black bicone crystals on travertine',
        caption: 'Crisp polished planar facets reflecting soft neutral gallery light',
      },
    ],
    closure: [
      {
        src: CLOSURE_MACRO_SINGLE_BARREL,
        alt: 'Macro photograph of gold-toned barrel clasp fastening the Noir Faceted Crystal Pendant',
        caption: 'Gold-toned cylindrical barrel clasp with precision-fitted tapered cones',
      },
    ],
    craftsmanship: [
      {
        src: CRAFTSMANSHIP_NOIR_CENTERPIECE,
        alt: 'Macro study of the intricately etched antique gold filigree orb centerpiece and bicone crystal framing',
        caption: 'Intricately etched antique gold filigree sphere bracketed by graduated bicone crystals',
      },
      {
        src: '/src/assets/images/detail_side_profile_1797272249874.jpg',
        alt: '45-degree side profile showing bead depth and gold link joinery',
        caption: 'Dimensional side profile demonstrating balanced bead weight and smooth articulation',
      },
    ],
    worn: [
      {
        src: '/src/assets/images/detail_lifestyle_worn_1797272255624.jpg',
        alt: 'Noir Faceted Crystal Pendant worn at the collarbone in natural daylight',
        caption: '18-inch mid-drape proportion balancing focal presence with everyday comfort',
      },
    ],
  },
};

export function getProductInspectionCategories(product: Product): InspectionCategoryData[] {
  const mediaSet = PRODUCT_INSPECTION_MEDIA[product.id];
  const categories: InspectionCategoryData[] = [];

  const clarityPhotos =
    mediaSet?.clarity ??
    product.images
      .filter((img) => img.view.toLowerCase().includes('macro') || img.view === 'Front View')
      .map((img) => ({ src: img.src, alt: img.alt, caption: img.view }));

  if (clarityPhotos.length > 0) {
    categories.push({
      id: 'clarity',
      tabLabel: 'Crystal Clarity',
      title: 'Crystal Clarity & Surface Character',
      description:
        'Discover the distinctive details, textures, and natural character of your crystal.',
      photos: clarityPhotos,
      facts: [
        { label: 'Crystal', value: product.crystalDetails.name },
        { label: 'Color & Tone', value: product.crystalDetails.color },
        { label: 'Surface Finish', value: product.crystalDetails.appearance },
        { label: 'Natural Character', value: product.crystalDetails.characteristics },
      ],
    });
  }

  const closurePhotos = mediaSet?.closure ?? [];
  if (closurePhotos.length > 0 && product.specifications.closureType) {
    categories.push({
      id: 'closure',
      tabLabel: 'Closure',
      title: `Closure & Fastening (${product.specifications.closureType})`,
      description:
        'Take a closer look at the fastening mechanism and the details that complete the necklace.',
      photos: closurePhotos,
      facts: [
        { label: 'Closure Mechanism', value: product.specifications.closureType },
        ...(product.specifications.finish
          ? [{ label: 'Hardware Finish', value: product.specifications.finish }]
          : []),
        {
          label: 'Connection Detail',
          value: 'Tapered end cones and closed jump rings keep the crystal strand secure at the nape.',
        },
        ...(product.specifications.chainLength
          ? [{ label: 'Length Specification', value: product.specifications.chainLength }]
          : []),
      ],
    });
  }

  const craftsmanshipPhotos =
    mediaSet?.craftsmanship ??
    product.images
      .filter((img) => img.view.toLowerCase().includes('profile'))
      .map((img) => ({ src: img.src, alt: img.alt, caption: img.view }));

  if (craftsmanshipPhotos.length > 0) {
    categories.push({
      id: 'craftsmanship',
      tabLabel: 'Craftsmanship',
      title: 'Chain & Craftsmanship',
      description:
        'Explore the connections, finishing, and design details that bring the piece together.',
      photos: craftsmanshipPhotos,
      facts: [
        { label: 'Construction', value: product.designDetails },
        ...(product.specifications.material
          ? [{ label: 'Materials', value: product.specifications.material }]
          : []),
        ...(product.specifications.finish
          ? [{ label: 'Metal Finish', value: product.specifications.finish }]
          : []),
        { label: 'Care Note', value: product.careNote },
      ],
    });
  }

  const wornPhotos =
    mediaSet?.worn ??
    product.images
      .filter((img) => img.view.toLowerCase().includes('lifestyle'))
      .map((img) => ({ src: img.src, alt: img.alt, caption: img.view }));

  if (wornPhotos.length > 0) {
    categories.push({
      id: 'worn',
      tabLabel: 'Worn View',
      title: 'Worn Appearance & Drape',
      description: 'Understand how the necklace sits and complements an everyday look.',
      photos: wornPhotos,
      facts: [
        { label: 'Drape & Fit', value: product.lengthNote },
        ...(product.specifications.chainLength
          ? [{ label: 'Available Lengths', value: product.specifications.chainLength }]
          : []),
        { label: 'Styling Finish', value: product.finishNote },
        ...(product.specifications.includedAccessories
          ? [{ label: 'Presentation', value: product.specifications.includedAccessories }]
          : []),
      ],
    });
  }

  return categories;
}
