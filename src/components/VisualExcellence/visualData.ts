export type VisualViewId = 'macro' | 'profile' | 'lifestyle';

export interface VisualViewMode {
  id: VisualViewId;
  buttonLabel: string;
  modeLabel: string;
  title: string;
  description: string;
  compactNote: string;
  caption: string;
  image: string;
  imageAlt: string;
}

export const VISUAL_EXCELLENCE_CONTENT = {
  intro: {
    eyebrow: 'THE ART OF EVERY DETAIL',
    heading: 'Beauty Deserves a Closer Look.',
    description:
      'Every crystal tells its own story through its color, texture, and natural formations. Explore our pieces from different perspectives and discover the details that make each creation special.',
  },
  editorialPanel: {
    identifier: 'PERSPECTIVE STUDY · NOIR FACETED CRYSTAL PENDANT',
    heading: 'See Every Detail. Feel Every Difference.',
    supportingParagraph:
      'Examine the same handcrafted black crystal and etched gold centerpiece from three thoughtful angles—revealing cut geometry, three-dimensional proportion, and natural neckline drape.',
    ctaLabel: 'Explore the Collection',
    ctaHref: '#collection',
  },
  qualityStandard: {
    eyebrow: 'PHOTOGRAPHY PHILOSOPHY',
    heading: 'Our Promise of Perspective.',
    text: "We believe choosing crystal jewelry should feel as beautiful as wearing it. That's why we aim to showcase every piece through carefully considered perspectives, helping you appreciate its appearance, proportions, and distinctive details before making your choice.",
  },
} as const;

export const VISUAL_VIEWS: readonly VisualViewMode[] = [
  {
    id: 'macro',
    buttonLabel: 'Macro Detail',
    modeLabel: 'MACRO DETAIL',
    title: 'Macro Detail',
    description:
      'Explore the natural textures, intricate facets, and distinctive character of every crystal.',
    compactNote: 'Crisp crystal faceting, natural reflections, and fine etched gold filigree.',
    caption: 'Close-up surface study · Cut onyx-tone crystal & antique gold centerpiece',
    image: '/src/assets/images/detail_macro_crystal_1797272249533.jpg',
    imageAlt:
      'Macro close-up photograph of the Noir Faceted Crystal Pendant showing geometric cut black crystal facets and intricately etched gold spherical bead on warm linen and travertine',
  },
  {
    id: 'profile',
    buttonLabel: 'Side Profile',
    modeLabel: 'SIDE PROFILE',
    title: 'Side Profile',
    description:
      'See the pendant from another perspective, revealing its depth, structure, and delicate details.',
    compactNote: '45-degree view revealing bead depth, spacer proportions, and strand joinery.',
    caption: '45° architectural angle · Dimensional structure & gold-link attachment',
    image: '/src/assets/images/detail_side_profile_1797272249874.jpg',
    imageAlt:
      '45-degree side profile photograph of the Noir Faceted Crystal Pendant draped over warm ivory travertine, revealing bead thickness, gold connectors, and strand proportions',
  },
  {
    id: 'lifestyle',
    buttonLabel: 'Lifestyle View',
    modeLabel: 'WORN WITH ELEGANCE',
    title: 'Worn with Elegance',
    description:
      'Discover how the necklace naturally rests against the neckline and complements everyday style.',
    compactNote: 'Natural collarbone placement styled in soft daylight against champagne silk.',
    caption: 'On-body lifestyle perspective · Balanced collarbone drape in natural light',
    image: '/src/assets/images/detail_lifestyle_worn_1797272255624.jpg',
    imageAlt:
      'Natural editorial lifestyle photograph of a woman wearing the Noir Faceted Crystal Pendant resting gently along her collarbone over a warm champagne-ivory blouse',
  },
];

/**
 * Resolves a view mode by id, falling back to the first view if unknown.
 */
export function getVisualViewById(
  views: readonly VisualViewMode[],
  viewId: VisualViewId,
): VisualViewMode {
  return views.find((view) => view.id === viewId) ?? views[0];
}

/**
 * Computes the next or previous view id for accessible keyboard tab navigation.
 */
export function getAdjacentViewId(
  views: readonly VisualViewMode[],
  currentId: VisualViewId,
  direction: 'next' | 'prev',
): VisualViewId {
  const currentIndex = views.findIndex((view) => view.id === currentId);
  const safeIndex = currentIndex === -1 ? 0 : currentIndex;
  const offset = direction === 'next' ? 1 : -1;
  const nextIndex = (safeIndex + offset + views.length) % views.length;
  return views[nextIndex].id;
}
