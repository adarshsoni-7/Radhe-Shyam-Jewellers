export interface BrandPrincipleItem {
  id: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
}

export interface FounderProfileData {
  eyebrow: string;
  heading: string;
  paragraphs: readonly string[];
  closingSignOff: string;
  founderName: string;
  sampleStoryNotice: string;
  /**
   * Replace `null` with the path to the brand's actual founder portrait
   * (recommended 4:5 vertical portrait, e.g. '/assets/founder-portrait.jpg').
   */
  photoSrc: string | null;
  photoAlt: string;
  placeholderLabel: string;
  placeholderTitle: string;
  placeholderNote: string;
}

export interface FounderStoryContent {
  intro: {
    eyebrow: string;
    headline: string;
    supportingText: string;
  };
  founder: FounderProfileData;
  philosophy: {
    eyebrow: string;
    heading: string;
    principles: readonly BrandPrincipleItem[];
  };
  statement: {
    mainStatement: string;
    supportingText: string;
  };
  cta: {
    heading: string;
    description: string;
    buttonLabel: string;
    buttonHref: string;
  };
}

export const FOUNDER_STORY_DATA: FounderStoryContent = {
  intro: {
    eyebrow: 'BEHIND THE BEAUTY',
    headline: 'More Than Jewelry. A Story of Passion.',
    supportingText:
      'Every beautiful creation begins with an idea, a little inspiration, and the desire to make something meaningful.',
  },
  founder: {
    eyebrow: 'MEET THE FOUNDER',
    heading: 'An Eye for Beauty. A Heart for Craft.',
    paragraphs: [
      'Behind every creation is a story of inspiration, creativity, and attention to detail. Our journey began with an appreciation for the natural beauty of crystals and the timeless elegance of thoughtfully designed jewelry.',
      'We believe jewelry should be more than an accessory. It should reflect individuality, complement personal style, and become a meaningful part of everyday life.',
    ],
    closingSignOff: 'With love and gratitude,',
    founderName: 'Raju Soni',
    sampleStoryNotice:
      'Editable founder story template — replace with the founder’s authentic biography and portrait when brand assets are finalized.',
    photoSrc: null,
    photoAlt: 'Founder wearing a signature handcrafted crystal necklace in soft natural light',
    placeholderLabel: 'FOUNDER PORTRAIT PLACEHOLDER',
    placeholderTitle: 'Awaiting Authentic Brand Photography',
    placeholderNote:
      'Reserved for a natural-light 4:5 portrait of the founder wearing a signature crystal necklace.',
  },
  philosophy: {
    eyebrow: 'BRAND PHILOSOPHY',
    heading: 'What We Believe In',
    principles: [
      {
        id: 'natural-beauty',
        title: 'Natural Beauty',
        description:
          'Celebrating the distinctive colors, formations, and character of natural crystals.',
        image: '/src/assets/images/principle_natural_beauty_1797273021034.jpg',
        imageAlt:
          'Macro studio photograph of raw clear quartz and faceted champagne crystal beads resting on travertine stone in warm sunlight',
      },
      {
        id: 'thoughtful-design',
        title: 'Thoughtful Design',
        description:
          'Creating jewelry that brings together elegance, detail, and everyday wearability.',
        image: '/src/assets/images/principle_thoughtful_design_1797273022486.jpg',
        imageAlt:
          'Artisan workbench still life showing a handcrafted black crystal and fluted gold bead necklace beside brass tweezers and loose gold spacer beads',
      },
      {
        id: 'individual-expression',
        title: 'Individual Expression',
        description:
          'Helping people discover pieces that complement their personality and personal style.',
        image: '/src/assets/images/principle_individual_expression_1797273022244.jpg',
        imageAlt:
          'Lifestyle close-up of a minimalist black crystal and gold bead necklace worn effortlessly over warm ivory linen in natural daylight',
      },
    ],
  },
  statement: {
    mainStatement: 'Beauty Is Found in the Details.',
    supportingText:
      'From the first inspiration to the final creation, we believe every detail deserves attention.',
  },
  cta: {
    heading: 'Discover Something Beautiful.',
    description:
      'Explore our collection and find a crystal piece that feels uniquely yours.',
    buttonLabel: 'Explore the Collection',
    buttonHref: '#collection',
  },
};

/**
 * Determines whether the founder portrait slot has a real brand photograph configured.
 */
export function hasFounderPortrait(profile: Pick<FounderProfileData, 'photoSrc'>): boolean {
  return typeof profile.photoSrc === 'string' && profile.photoSrc.trim().length > 0;
}
