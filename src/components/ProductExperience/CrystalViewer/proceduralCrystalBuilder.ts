import * as THREE from 'three';
import type { CrystalModelProfile } from '../../../services/viewerAssetService';

export interface ProceduralCrystalBuild {
  group: THREE.Group;
  dispose: () => void;
}

/**
 * Generates a subtle procedural grayscale bump map representing fine mineral
 * micro-polish lines on natural cut black crystal facets.
 */
function createCrystalMicroFacetBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    // Subtle crystalline growth striations and fine polish variation
    for (let i = 0; i < 140; i += 1) {
      const y = (i / 140) * size;
      const shade = 122 + Math.round(Math.sin(i * 0.7) * 9);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, size, 1.5);
    }
    ctx.strokeStyle = 'rgba(215,215,215,0.12)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i += 1) {
      const x = (i * 37) % size;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo((x + 64) % size, size);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates an intricate antique gold filigree engraving bump texture for the
 * signature Shree Radheshyam etched gold centerpiece.
 */
function createGoldFiligreeBumpTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#707070';
    ctx.fillRect(0, 0, size, size);

    // Floral lotus lattice engraving bands
    ctx.strokeStyle = '#d8d8d8';
    ctx.lineWidth = 3;
    for (let row = 0; row < 4; row += 1) {
      const cy = 32 + row * 64;
      for (let col = 0; col < 8; col += 1) {
        const cx = 16 + col * 32;
        ctx.beginPath();
        ctx.arc(cx, cy, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#ececec';
        ctx.fill();
      }
    }
    // Delicate horizontal chased ridges
    ctx.fillStyle = '#e5e5e5';
    ctx.fillRect(0, 122, size, 3);
    ctx.fillRect(0, 131, size, 3);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a soft radial studio contact shadow disc so the pendant feels
 * physically grounded in the warm ivory showcase rather than floating in space.
 */
function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(38, 35, 31, 0.28)');
    grad.addColorStop(0.5, 'rgba(38, 35, 31, 0.11)');
    grad.addColorStop(1, 'rgba(38, 35, 31, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Creates a sharp geometric bicone crystal geometry (8-sided faceted double cone
 * with a crisp girdle band) faithful to cut obsidian-tone black crystal spacers.
 */
function createFacetedBiconeGeometry(radius: number, halfHeight: number): THREE.BufferGeometry {
  const points: THREE.Vector2[] = [
    new THREE.Vector2(0.018, -halfHeight),
    new THREE.Vector2(radius * 0.56, -halfHeight * 0.62),
    new THREE.Vector2(radius, -halfHeight * 0.08),
    new THREE.Vector2(radius, halfHeight * 0.08),
    new THREE.Vector2(radius * 0.56, halfHeight * 0.62),
    new THREE.Vector2(0.018, halfHeight),
  ];
  const geo = new THREE.LatheGeometry(points, 8);
  const nonIndexed = geo.toNonIndexed();
  geo.dispose();
  nonIndexed.computeVertexNormals();
  return nonIndexed;
}

/**
 * Creates a faceted round black crystal bead geometry (cut with flat micro-facets
 * that catch subtle studio specular highlights).
 */
function createFacetedCrystalBeadGeometry(radius: number): THREE.BufferGeometry {
  const base = new THREE.IcosahedronGeometry(radius, 1);
  const flat = base.index ? base.toNonIndexed() : base;
  if (flat !== base) base.dispose();
  flat.computeVertexNormals();
  return flat;
}

/**
 * Builds an articulated screw barrel clasp assembly at the top nape of the necklace.
 */
function buildScrewBarrelClasp(
  goldMaterial: THREE.Material,
  darkGoldMaterial: THREE.Material,
  disposables: { geometries: THREE.BufferGeometry[] },
  yPos: number,
  zPos: number,
): THREE.Group {
  const claspGroup = new THREE.Group();
  claspGroup.position.set(0, yPos, zPos);

  const barrelGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.24, 24);
  barrelGeo.rotateZ(Math.PI / 2);
  disposables.geometries.push(barrelGeo);
  const barrel = new THREE.Mesh(barrelGeo, goldMaterial);
  barrel.castShadow = true;
  claspGroup.add(barrel);

  // Knurled center grip band
  const gripGeo = new THREE.CylinderGeometry(0.068, 0.068, 0.08, 16);
  gripGeo.rotateZ(Math.PI / 2);
  disposables.geometries.push(gripGeo);
  const grip = new THREE.Mesh(gripGeo, darkGoldMaterial);
  claspGroup.add(grip);

  // Tapered end cones and jump rings on both sides
  const coneGeo = new THREE.ConeGeometry(0.056, 0.13, 18);
  disposables.geometries.push(coneGeo);
  const ringGeo = new THREE.TorusGeometry(0.044, 0.011, 10, 20);
  disposables.geometries.push(ringGeo);

  for (const dir of [-1, 1]) {
    const cone = new THREE.Mesh(coneGeo, goldMaterial);
    cone.rotation.z = dir * (Math.PI / 2);
    cone.position.x = dir * 0.19;
    claspGroup.add(cone);

    const ring = new THREE.Mesh(ringGeo, goldMaterial);
    ring.position.x = dir * 0.27;
    claspGroup.add(ring);
  }

  return claspGroup;
}

/**
 * Builds a complete, multi-part physically based 3D jewelry piece tailored to the
 * selected Shree Radheshyam Black Crystal collection product.
 */
export function buildProceduralCrystalJewelry(
  profile: CrystalModelProfile,
  options: { isSoftwareGl: boolean; maxAnisotropy: number },
): ProceduralCrystalBuild {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const crystalBump = createCrystalMicroFacetBumpTexture(options.maxAnisotropy);
  const goldBump = createGoldFiligreeBumpTexture(options.maxAnisotropy);
  const shadowTex = createContactShadowTexture();
  textures.push(crystalBump, goldBump, shadowTex);

  // Accurate dielectric polished black crystal (obsidian-like, NOT artificial chrome!)
  const blackCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0b0e,
    metalness: 0.04,
    roughness: 0.14,
    clearcoat: 0.88,
    clearcoatRoughness: 0.11,
    ior: 1.56,
    reflectivity: 0.72,
    envMapIntensity: 1.15,
    bumpMap: crystalBump,
    bumpScale: 0.008,
  });

  // Slightly satin black crystal beads for fine strand depth contrast
  const strandCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x101014,
    metalness: 0.03,
    roughness: 0.21,
    clearcoat: 0.72,
    clearcoatRoughness: 0.18,
    ior: 1.54,
    envMapIntensity: 1.0,
    bumpMap: crystalBump,
    bumpScale: 0.005,
  });

  // Warm antique champagne gold with filigree micro-relief
  const etchedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xc8a463,
    metalness: 0.92,
    roughness: 0.28,
    anisotropy: options.isSoftwareGl ? 0 : 0.65,
    envMapIntensity: 1.25,
    bumpMap: goldBump,
    bumpScale: 0.022,
  });

  // Smooth brushed champagne gold for spacer rings, bails, and barrel clasp
  const brushedGoldMat = new THREE.MeshPhysicalMaterial({
    color: 0xd4b274,
    metalness: 0.94,
    roughness: 0.22,
    anisotropy: options.isSoftwareGl ? 0 : 0.75,
    envMapIntensity: 1.3,
  });

  // Deeper recessed antique gold for knurling & filigree grooves
  const antiqueGoldMat = new THREE.MeshStandardMaterial({
    color: 0x9c7b42,
    metalness: 0.88,
    roughness: 0.42,
    envMapIntensity: 1.0,
  });

  // Deep ruby-crimson faceted accent crystal for Heirloom Lotus drops
  const crimsonCrystalMat = new THREE.MeshPhysicalMaterial({
    color: 0x6e0e22,
    metalness: 0.04,
    roughness: 0.14,
    clearcoat: 0.92,
    clearcoatRoughness: 0.1,
    ior: 1.62,
    envMapIntensity: 1.25,
  });

  materials.push(
    blackCrystalMat,
    strandCrystalMat,
    etchedGoldMat,
    brushedGoldMat,
    antiqueGoldMat,
    crimsonCrystalMat,
  );

  const root = new THREE.Group();
  const jewelryGroup = new THREE.Group();
  root.add(jewelryGroup);

  // Subtle curved necklace drape path in 3D space (U-shaped pendant silhouette)
  const sampleDrapePoint = (t: number, radialOffset = 0, zOffset = 0): THREE.Vector3 => {
    // t in [-1, 1], 0 at lowest centerpiece, ±1 meeting the barrel clasp rings
    const angle = t * Math.PI * 0.91;
    const rx = 1.04 + radialOffset;
    const ry = 1.16 + radialOffset;
    const x = Math.sin(angle) * rx;
    const y = -Math.cos(angle) * ry + 0.18;
    const z = Math.cos(angle * 0.5) * 0.16 - 0.07 + zOffset;
    return new THREE.Vector3(x, y, z);
  };

  // Shared helper to populate faceted crystal strand beads via InstancedMesh
  const addBeadStrand = (
    count: number,
    tStart: number,
    tEnd: number,
    beadRadius: number,
    radialOffset: number,
    zOffset: number,
    skipCenterHalfSpan: number,
  ) => {
    const beadGeo = createFacetedCrystalBeadGeometry(beadRadius);
    geometries.push(beadGeo);

    const positions: THREE.Vector3[] = [];
    for (let i = 0; i < count; i += 1) {
      const frac = count === 1 ? 0.5 : i / (count - 1);
      const t = THREE.MathUtils.lerp(tStart, tEnd, frac);
      if (Math.abs(t) < skipCenterHalfSpan) continue;
      positions.push(sampleDrapePoint(t, radialOffset, zOffset));
    }

    const inst = new THREE.InstancedMesh(beadGeo, strandCrystalMat, positions.length);
    inst.castShadow = true;
    inst.receiveShadow = true;

    const dummy = new THREE.Object3D();
    positions.forEach((pos, idx) => {
      dummy.position.copy(pos);
      dummy.rotation.set(idx * 0.41, idx * 0.67, idx * 0.29);
      const s = 0.96 + ((idx % 5) - 2) * 0.018;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
    });
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    jewelryGroup.add(inst);
  };

  // Internal cord wire so strands read continuously into the barrel clasp cones
  const addDrapeCord = (radialOffset: number, zOffset: number) => {
    const curvePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 48; i += 1) {
      const t = THREE.MathUtils.lerp(-1.0, 1.0, i / 48);
      curvePoints.push(sampleDrapePoint(t, radialOffset, zOffset));
    }
    const curve = new THREE.CatmullRomCurve3(curvePoints);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.015, 8, false);
    geometries.push(tubeGeo);
    const cordMesh = new THREE.Mesh(tubeGeo, antiqueGoldMat);
    jewelryGroup.add(cordMesh);
  };

  if (profile === 'noir-pendant') {
    // 1. Central intricately etched antique gold filigree orb
    const centerPos = sampleDrapePoint(0);
    const orbGroup = new THREE.Group();
    orbGroup.position.copy(centerPos);

    const orbGeo = new THREE.SphereGeometry(0.24, 32, 24);
    geometries.push(orbGeo);
    const orbMesh = new THREE.Mesh(orbGeo, etchedGoldMat);
    orbMesh.castShadow = true;
    orbGroup.add(orbMesh);

    // Sculpted equatorial filigree band & decorative end caps
    const bandGeo = new THREE.TorusGeometry(0.242, 0.018, 12, 36);
    geometries.push(bandGeo);
    const eqBand = new THREE.Mesh(bandGeo, brushedGoldMat);
    eqBand.rotation.x = Math.PI / 2;
    orbGroup.add(eqBand);

    const merBand = new THREE.Mesh(bandGeo, brushedGoldMat);
    orbGroup.add(merBand);

    const capGeo = new THREE.CylinderGeometry(0.085, 0.11, 0.045, 20);
    capGeo.rotateZ(Math.PI / 2);
    geometries.push(capGeo);
    for (const dir of [-1, 1]) {
      const cap = new THREE.Mesh(capGeo, antiqueGoldMat);
      cap.position.x = dir * 0.245;
      orbGroup.add(cap);
    }
    jewelryGroup.add(orbGroup);

    // 2. Six graduated geometric obsidian-black bicone crystals flanking the etched orb
    const biconeSpecs = [
      { t: -0.145, r: 0.165, h: 0.145 },
      { t: -0.25, r: 0.145, h: 0.125 },
      { t: -0.34, r: 0.12, h: 0.105 },
      { t: 0.145, r: 0.165, h: 0.145 },
      { t: 0.25, r: 0.145, h: 0.125 },
      { t: 0.34, r: 0.12, h: 0.105 },
    ];
    const spacerRingGeo = new THREE.TorusGeometry(0.058, 0.013, 10, 20);
    geometries.push(spacerRingGeo);

    for (const spec of biconeSpecs) {
      const geo = createFacetedBiconeGeometry(spec.r, spec.h);
      geometries.push(geo);
      const crystal = new THREE.Mesh(geo, blackCrystalMat);
      crystal.castShadow = true;
      crystal.receiveShadow = true;

      const p = sampleDrapePoint(spec.t);
      const pNext = sampleDrapePoint(spec.t + 0.02);
      const tangent = pNext.clone().sub(p).normalize();
      crystal.position.copy(p);
      crystal.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      jewelryGroup.add(crystal);

      // Brushed gold collar ring framing each bicone crystal
      const collar = new THREE.Mesh(spacerRingGeo, brushedGoldMat);
      collar.position.copy(p).addScaledVector(tangent, spec.t > 0 ? spec.h * 0.92 : -spec.h * 0.92);
      collar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tangent);
      jewelryGroup.add(collar);
    }

    // 3. Hand-strung fine black crystal neck strands & screw barrel clasp
    addDrapeCord(0, 0);
    addBeadStrand(58, -0.97, 0.97, 0.054, 0, 0, 0.36);
    jewelryGroup.add(
      buildScrewBarrelClasp(brushedGoldMat, antiqueGoldMat, { geometries }, 1.29, -0.05),
    );
  } else if (profile === 'lotus-double-strand') {
    // Twin parallel black crystal bead strands
    addDrapeCord(-0.055, 0.015);
    addDrapeCord(0.055, -0.015);
    addBeadStrand(62, -0.97, 0.97, 0.046, -0.055, 0.015, 0.0);
    addBeadStrand(64, -0.97, 0.97, 0.046, 0.055, -0.015, 0.0);

    // Seven graduated antique-gold lotus drop motifs with crimson center stones
    const dropPositions = [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42];
    const bailGeo = new THREE.TorusGeometry(0.042, 0.01, 8, 18);
    const petalBaseGeo = new THREE.ConeGeometry(0.11, 0.24, 6);
    petalBaseGeo.rotateX(Math.PI);
    const stoneGeo = createFacetedBiconeGeometry(0.058, 0.068);
    const tipBeadGeo = new THREE.SphereGeometry(0.026, 12, 12);
    geometries.push(bailGeo, petalBaseGeo, stoneGeo, tipBeadGeo);

    dropPositions.forEach((tVal) => {
      const scale = 1 - Math.abs(tVal) * 0.55;
      const anchor = sampleDrapePoint(tVal, 0.07, 0.02);
      const drop = new THREE.Group();
      drop.position.copy(anchor);
      drop.scale.setScalar(scale);

      const bail = new THREE.Mesh(bailGeo, brushedGoldMat);
      bail.position.y = -0.02;
      drop.add(bail);

      const filigree = new THREE.Mesh(petalBaseGeo, etchedGoldMat);
      filigree.scale.set(1, 1, 0.42);
      filigree.position.y = -0.16;
      filigree.castShadow = true;
      drop.add(filigree);

      const crimsonStone = new THREE.Mesh(stoneGeo, crimsonCrystalMat);
      crimsonStone.position.set(0, -0.14, 0.045);
      crimsonStone.rotation.x = Math.PI / 2;
      drop.add(crimsonStone);

      const tip = new THREE.Mesh(tipBeadGeo, brushedGoldMat);
      tip.position.y = -0.3;
      drop.add(tip);

      jewelryGroup.add(drop);
    });

    jewelryGroup.add(
      buildScrewBarrelClasp(brushedGoldMat, antiqueGoldMat, { geometries }, 1.29, -0.05),
    );
  } else if (profile === 'aurelia-fluted-orb') {
    // Sculpted vertically fluted gold centerpiece
    const center = sampleDrapePoint(0);
    const flutedGroup = new THREE.Group();
    flutedGroup.position.copy(center);

    const coreGeo = new THREE.SphereGeometry(0.22, 24, 20);
    geometries.push(coreGeo);
    const core = new THREE.Mesh(coreGeo, antiqueGoldMat);
    flutedGroup.add(core);

    const ribGeo = new THREE.CapsuleGeometry(0.036, 0.24, 6, 12);
    geometries.push(ribGeo);
    for (let i = 0; i < 14; i += 1) {
      const theta = (i / 14) * Math.PI * 2;
      const rib = new THREE.Mesh(ribGeo, brushedGoldMat);
      rib.position.set(Math.cos(theta) * 0.19, 0, Math.sin(theta) * 0.19);
      rib.castShadow = true;
      flutedGroup.add(rib);
    }
    jewelryGroup.add(flutedGroup);

    // Graduated satin gold flanking beads
    const goldSpacerGeo = new THREE.SphereGeometry(0.072, 18, 16);
    geometries.push(goldSpacerGeo);
    for (const tVal of [-0.14, -0.22, 0.14, 0.22]) {
      const m = new THREE.Mesh(goldSpacerGeo, brushedGoldMat);
      m.position.copy(sampleDrapePoint(tVal));
      m.scale.setScalar(Math.abs(tVal) > 0.18 ? 0.78 : 1.0);
      jewelryGroup.add(m);
    }

    addDrapeCord(0, 0);
    addBeadStrand(64, -0.97, 0.97, 0.048, 0, 0, 0.25);
    jewelryGroup.add(
      buildScrewBarrelClasp(brushedGoldMat, antiqueGoldMat, { geometries }, 1.29, -0.05),
    );
  } else {
    // Solstice Minimal Crystal Necklace — rhythmic alternating gold micro-spheres
    addDrapeCord(0, 0);
    addBeadStrand(66, -0.97, 0.97, 0.043, 0, 0, 0.24);

    const goldMicroGeo = new THREE.SphereGeometry(0.064, 18, 16);
    const blackAccentGeo = createFacetedCrystalBeadGeometry(0.056);
    geometries.push(goldMicroGeo, blackAccentGeo);

    for (let i = -3; i <= 3; i += 1) {
      const tVal = i * 0.072;
      const goldBead = new THREE.Mesh(goldMicroGeo, brushedGoldMat);
      goldBead.position.copy(sampleDrapePoint(tVal));
      goldBead.castShadow = true;
      jewelryGroup.add(goldBead);

      if (i < 3) {
        const blackBetween = new THREE.Mesh(blackAccentGeo, blackCrystalMat);
        blackBetween.position.copy(sampleDrapePoint(tVal + 0.036));
        jewelryGroup.add(blackBetween);
      }
    }

    jewelryGroup.add(
      buildScrewBarrelClasp(brushedGoldMat, antiqueGoldMat, { geometries }, 1.29, -0.05),
    );
  }

  // Slight elegant gallery tilt & vertical centering inside the viewport
  jewelryGroup.rotation.x = -0.14;
  jewelryGroup.position.y = -0.1;

  // Soft studio contact shadow plane beneath the piece
  const shadowPlaneGeo = new THREE.CircleGeometry(1.45, 36);
  geometries.push(shadowPlaneGeo);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    opacity: 0.75,
    depthWrite: false,
  });
  materials.push(shadowPlaneMat);
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -1.28;
  root.add(shadowPlane);

  const dispose = () => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return { group: root, dispose };
}
