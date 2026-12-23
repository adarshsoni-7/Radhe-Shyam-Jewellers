import type { Product } from '../data/products';

export type ViewerAssetMode = 'glb' | 'procedural-3d' | 'image-sequence' | 'gallery-fallback';

export type CrystalModelProfile =
  | 'noir-pendant'
  | 'lotus-double-strand'
  | 'aurelia-fluted-orb'
  | 'solstice-minimal-strand';

export interface ViewerAssetConfig {
  productId: string;
  productSlug: string;
  productName: string;
  mode: ViewerAssetMode;
  modelUrl?: string;
  sequenceFrames?: readonly string[];
  posterImage: string;
  posterAlt: string;
  profile: CrystalModelProfile;
  materialNote: string;
  camera: {
    initialDistance: number;
    minDistance: number;
    maxDistance: number;
    fov: number;
  };
}

const PRODUCT_VIEWER_PROFILES: Record<
  string,
  {
    profile: CrystalModelProfile;
    modelUrl?: string;
    sequenceFrames?: readonly string[];
    materialNote: string;
  }
> = {
  'product-004': {
    profile: 'noir-pendant',
    materialNote:
      'Polished cut obsidian-tone black bicone crystals flanking an etched antique gold filigree sphere.',
  },
  'product-001': {
    profile: 'lotus-double-strand',
    materialNote:
      'Twin strands of faceted jet-black crystals paired with seven antique gold lotus drops inset with crimson accents.',
  },
  'product-002': {
    profile: 'aurelia-fluted-orb',
    materialNote:
      'Single hand-cut black crystal strand anchored by a sculpted vertically fluted champagne-gold centerpiece.',
  },
  'product-003': {
    profile: 'solstice-minimal-strand',
    materialNote:
      'Fine faceted black crystal beads accented along the lower neckline with rhythmic gold micro-spheres.',
  },
};

export function resolveViewerAssetConfig(product: Product): ViewerAssetConfig {
  const registered = PRODUCT_VIEWER_PROFILES[product.id];

  let mode: ViewerAssetMode = 'gallery-fallback';
  if (registered?.modelUrl) {
    mode = 'glb';
  } else if (registered?.profile) {
    mode = 'procedural-3d';
  } else if (registered?.sequenceFrames && registered.sequenceFrames.length >= 12) {
    mode = 'image-sequence';
  }

  return {
    productId: product.id,
    productSlug: product.slug,
    productName: product.name,
    mode,
    modelUrl: registered?.modelUrl,
    sequenceFrames: registered?.sequenceFrames,
    posterImage: product.images[0]?.src ?? product.image,
    posterAlt: product.images[0]?.alt ?? product.imageAlt,
    profile: registered?.profile ?? 'noir-pendant',
    materialNote:
      registered?.materialNote ??
      `${product.crystalType} · ${product.specifications.finish ?? 'Hand-finished jewelry silhouette'}`,
    camera: {
      initialDistance: 4.55,
      minDistance: 2.35,
      maxDistance: 6.2,
      fov: 36,
    },
  };
}

export function detectWebGLCapability(): { supported: boolean; isSoftwareGl: boolean } {
  if (typeof document === 'undefined') {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      (canvas.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (canvas.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, isSoftwareGl: true };
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export function clampViewerZoomDistance(
  distance: number,
  minDistance: number,
  maxDistance: number,
): number {
  if (!Number.isFinite(distance)) return (minDistance + maxDistance) / 2;
  return Math.max(minDistance, Math.min(maxDistance, distance));
}

export function computeNearbyFrameIndices(
  currentIndex: number,
  totalFrames: number,
  radius = 4,
): number[] {
  if (totalFrames <= 0) return [];
  const indices: number[] = [];
  const seen = new Set<number>();
  for (let offset = -radius; offset <= radius; offset += 1) {
    const wrapped = ((currentIndex + offset) % totalFrames + totalFrames) % totalFrames;
    if (!seen.has(wrapped)) {
      seen.add(wrapped);
      indices.push(wrapped);
    }
  }
  return indices;
}
