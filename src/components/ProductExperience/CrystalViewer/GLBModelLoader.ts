import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export interface LoadedGLBResult {
  group: THREE.Group;
  dispose: () => void;
}

export function loadNormalizedGLBModel(
  url: string,
  options: {
    targetSize?: number;
    onProgress?: (percent: number) => void;
    signal?: AbortSignal;
  } = {},
): Promise<LoadedGLBResult> {
  const { targetSize = 2.1, onProgress, signal } = options;

  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new Error('Model loading cancelled.'));
      return;
    }

    const loader = new GLTFLoader();
    const onAbort = () => reject(new Error('Model loading cancelled.'));
    signal?.addEventListener('abort', onAbort, { once: true });

    loader.load(
      url,
      (gltf) => {
        signal?.removeEventListener('abort', onAbort);
        if (signal?.aborted) {
          disposeObjectHierarchy(gltf.scene);
          reject(new Error('Model loading cancelled.'));
          return;
        }

        const root = new THREE.Group();
        const model = gltf.scene;
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const scale = targetSize / maxDim;
        model.scale.setScalar(scale);
        model.position.set(-center.x * scale, -center.y * scale, -center.z * scale);

        model.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        root.add(model);
        onProgress?.(100);

        resolve({
          group: root,
          dispose: () => disposeObjectHierarchy(root),
        });
      },
      (event) => {
        if (event.total > 0) {
          const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
          onProgress?.(pct);
        }
      },
      (error) => {
        signal?.removeEventListener('abort', onAbort);
        reject(error instanceof Error ? error : new Error('Failed to load 3D model asset.'));
      },
    );
  });
}

export function disposeObjectHierarchy(object: THREE.Object3D): void {
  object.traverse((node) => {
    if (node instanceof THREE.Mesh || node instanceof THREE.InstancedMesh) {
      node.geometry?.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const mat of materials) {
        if (!mat) continue;
        for (const value of Object.values(mat)) {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        mat.dispose();
      }
    }
  });
}
