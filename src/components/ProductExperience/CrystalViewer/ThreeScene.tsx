import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  clampViewerZoomDistance,
  type ViewerAssetConfig,
} from '../../../services/viewerAssetService';
import { loadNormalizedGLBModel } from './GLBModelLoader';
import { buildProceduralCrystalJewelry } from './proceduralCrystalBuilder';
import { STUDIO_LIGHTING_PRESETS, type StudioLightingPreset } from './viewerConfig';

export interface ThreeSceneHandle {
  zoomBy: (delta: number) => void;
  resetView: () => void;
  nudgeRotate: (radians?: number) => void;
}

interface ThreeSceneProps {
  assetConfig: ViewerAssetConfig;
  lightingPreset: StudioLightingPreset;
  autoRotate: boolean;
  isVisible: boolean;
  isSoftwareGl: boolean;
  reducedMotion: boolean;
  onProgress: (percent: number) => void;
  onReady: (productId: string) => void;
  onError: (message: string) => void;
}

const _camDir = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _defaultCenter = new THREE.Vector3(0, 0.02, 0);

export const ThreeScene = forwardRef<ThreeSceneHandle, ThreeSceneProps>(function ThreeScene(
  {
    assetConfig,
    lightingPreset,
    autoRotate,
    isVisible,
    isSoftwareGl,
    reducedMotion,
    onProgress,
    onReady,
    onError,
  },
  ref,
) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // Persistent engine references so switching pieces NEVER tears down the WebGL context
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const subjectRootRef = useRef<THREE.Group | null>(null);
  const disposeSubjectRef = useRef<(() => void) | null>(null);

  // Mutable refs for live state without triggering renderer teardown
  const autoRotateRef = useRef(autoRotate && !reducedMotion && !isSoftwareGl);
  const isVisibleRef = useRef(isVisible);
  const lightingPresetRef = useRef<StudioLightingPreset>(lightingPreset);
  const cameraConfigRef = useRef(assetConfig.camera);
  cameraConfigRef.current = assetConfig.camera;

  const callbacksRef = useRef({ onProgress, onReady, onError });
  callbacksRef.current = { onProgress, onReady, onError };

  const requestRenderRef = useRef<(force?: boolean) => void>(() => {});
  const applyLightingRef = useRef<(preset: StudioLightingPreset) => void>(() => {});
  const transitionTargetRef = useRef<{
    distance: number | null;
    reset: boolean;
    nudgeAngle: number;
  }>({ distance: null, reset: false, nudgeAngle: 0 });

  useEffect(() => {
    autoRotateRef.current = autoRotate && !reducedMotion && !isSoftwareGl;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotateRef.current;
    }
    requestRenderRef.current(true);
  }, [autoRotate, reducedMotion, isSoftwareGl]);

  useEffect(() => {
    isVisibleRef.current = isVisible;
    if (isVisible) {
      requestRenderRef.current(true);
    }
  }, [isVisible]);

  useEffect(() => {
    lightingPresetRef.current = lightingPreset;
    applyLightingRef.current(lightingPreset);
    requestRenderRef.current(true);
  }, [lightingPreset]);

  useImperativeHandle(
    ref,
    () => ({
      zoomBy: (delta: number) => {
        const camera = cameraRef.current;
        const controls = controlsRef.current;
        if (!camera || !controls) return;
        const currentDist = camera.position.distanceTo(controls.target);
        const nextDist = clampViewerZoomDistance(
          currentDist + delta,
          cameraConfigRef.current.minDistance,
          cameraConfigRef.current.maxDistance,
        );
        transitionTargetRef.current = { distance: nextDist, reset: false, nudgeAngle: 0 };
        requestRenderRef.current(true);
      },
      resetView: () => {
        transitionTargetRef.current = {
          distance: cameraConfigRef.current.initialDistance,
          reset: true,
          nudgeAngle: 0,
        };
        requestRenderRef.current(true);
      },
      nudgeRotate: (radians = Math.PI * 0.35) => {
        transitionTargetRef.current = {
          distance: null,
          reset: false,
          nudgeAngle: radians,
        };
        requestRenderRef.current(true);
      },
    }),
    [],
  );

  // ---------------------------------------------------------------------------
  // Effect 1: Mount WebGLRenderer, Studio Environment, Lighting & Controls ONCE
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const mount = canvasMountRef.current;
    if (!mount) return;

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let lastTimeMs = performance.now();

    const width = Math.max(mount.clientWidth || 640, 280);
    const height = Math.max(mount.clientHeight || 460, 260);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      callbacksRef.current.onError('WebGL rendering is unavailable on this browser.');
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = STUDIO_LIGHTING_PRESETS[lightingPresetRef.current].exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.replaceChildren(renderer.domElement);
    rendererRef.current = renderer;

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      if (!disposed) {
        callbacksRef.current.onError(
          'Your browser paused 3D graphics rendering. Displaying studio photography instead.',
        );
      }
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    const initialLight = STUDIO_LIGHTING_PRESETS[lightingPresetRef.current];
    scene.background = new THREE.Color(initialLight.backgroundHex);
    sceneRef.current = scene;

    // Dedicated container for the active jewelry model
    const subjectRoot = new THREE.Group();
    scene.add(subjectRoot);
    subjectRootRef.current = subjectRoot;

    // Studio IBL via PMREMGenerator + RoomEnvironment (safely guarded for restricted mobile GPUs)
    let envTarget: THREE.WebGLRenderTarget | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
      scene.environment = envTarget.texture;
      pmremGenerator.dispose();
    } catch {
      envTarget = null;
    }

    const initialCam = cameraConfigRef.current;
    const camera = new THREE.PerspectiveCamera(initialCam.fov, width / height, 0.1, 40);
    camera.position.set(0, 0.25, initialCam.initialDistance);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.85;
    controls.zoomSpeed = 0.8;
    controls.minDistance = initialCam.minDistance;
    controls.maxDistance = initialCam.maxDistance;
    controls.minPolarAngle = Math.PI * 0.16;
    controls.maxPolarAngle = Math.PI * 0.84;
    controls.autoRotate = autoRotateRef.current;
    controls.autoRotateSpeed = 1.15;
    controls.target.copy(_defaultCenter);
    controls.update();
    controlsRef.current = controls;

    // 3-Point Studio Lighting Rig
    const keyLight = new THREE.DirectionalLight(initialLight.keyColor, initialLight.keyIntensity);
    keyLight.position.set(...initialLight.keyPosition);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 0.5;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.4;
      keyLight.shadow.camera.right = 2.4;
      keyLight.shadow.camera.top = 2.4;
      keyLight.shadow.camera.bottom = -2.4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(
      initialLight.fillSkyColor,
      initialLight.fillGroundColor,
      initialLight.fillIntensity,
    );
    scene.add(hemiLight);

    const rimLight = new THREE.DirectionalLight(initialLight.rimColor, initialLight.rimIntensity);
    rimLight.position.set(...initialLight.rimPosition);
    scene.add(rimLight);

    let softboxLeft: THREE.RectAreaLight | null = null;
    let softboxRight: THREE.RectAreaLight | null = null;
    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      softboxLeft = new THREE.RectAreaLight(0xfffaf0, 1.8, 3.2, 1.8);
      softboxLeft.position.set(-2.8, 2.2, 2.4);
      softboxLeft.lookAt(0, 0, 0);
      scene.add(softboxLeft);

      softboxRight = new THREE.RectAreaLight(0xf3f6fc, 1.3, 2.8, 1.6);
      softboxRight.position.set(2.8, 1.8, 2.2);
      softboxRight.lookAt(0, 0, 0);
      scene.add(softboxRight);
    }

    applyLightingRef.current = (presetId: StudioLightingPreset) => {
      const cfg = STUDIO_LIGHTING_PRESETS[presetId];
      scene.background = new THREE.Color(cfg.backgroundHex);
      renderer.toneMappingExposure = cfg.exposure;
      keyLight.color.setHex(cfg.keyColor);
      keyLight.intensity = cfg.keyIntensity;
      keyLight.position.set(...cfg.keyPosition);
      hemiLight.color.setHex(cfg.fillSkyColor);
      hemiLight.groundColor.setHex(cfg.fillGroundColor);
      hemiLight.intensity = cfg.fillIntensity;
      rimLight.color.setHex(cfg.rimColor);
      rimLight.intensity = cfg.rimIntensity;
      rimLight.position.set(...cfg.rimPosition);
    };

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const requestRender = (force = false) => {
      if (disposed || (!force && !isVisibleRef.current)) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const nowMs = performance.now();
        const delta = Math.min(Math.max((nowMs - lastTimeMs) / 1000, 0.001), 0.1);
        lastTimeMs = nowMs;

        let keepAnimating = autoRotateRef.current;

        const trans = transitionTargetRef.current;
        if (trans.reset) {
          _targetPos.set(0, 0.25, cameraConfigRef.current.initialDistance);
          const alpha = isSoftwareGl ? 1 : 1 - Math.exp(-8 * delta);
          camera.position.lerp(_targetPos, alpha);
          controls.target.lerp(_defaultCenter, alpha);
          if (camera.position.distanceTo(_targetPos) < 0.015) {
            camera.position.copy(_targetPos);
            controls.target.copy(_defaultCenter);
            trans.reset = false;
            trans.distance = null;
          } else {
            keepAnimating = true;
          }
        } else if (trans.distance !== null) {
          _camDir.copy(camera.position).sub(controls.target);
          const curDist = _camDir.length();
          const nextDist = isSoftwareGl
            ? trans.distance
            : THREE.MathUtils.damp(curDist, trans.distance, 9, delta);
          _camDir.normalize().multiplyScalar(nextDist);
          camera.position.copy(controls.target).add(_camDir);
          if (Math.abs(nextDist - trans.distance) < 0.01) {
            trans.distance = null;
          } else {
            keepAnimating = true;
          }
        } else if (Math.abs(trans.nudgeAngle) > 0.005) {
          const sign = Math.sign(trans.nudgeAngle);
          const remaining = Math.abs(trans.nudgeAngle);
          const stepMag = isSoftwareGl
            ? remaining
            : Math.min(remaining, Math.max(0.02, remaining * (1 - Math.exp(-8 * delta))));
          const step = sign * stepMag;
          _camDir.copy(camera.position).sub(controls.target);
          _camDir.applyAxisAngle(THREE.Object3D.DEFAULT_UP, step);
          camera.position.copy(controls.target).add(_camDir);
          trans.nudgeAngle -= step;
          if (Math.abs(trans.nudgeAngle) <= 0.005) {
            trans.nudgeAngle = 0;
          } else {
            keepAnimating = true;
          }
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (!disposed && (renderDirty || (keepAnimating && isVisibleRef.current))) {
            requestRender();
          }
        };

        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    requestRenderRef.current = requestRender;

    const handleControlStart = () => {
      transitionTargetRef.current = { distance: null, reset: false, nudgeAngle: 0 };
      requestRender(true);
    };
    const handleControlChange = () => {
      requestRender(true);
    };
    controls.addEventListener('start', handleControlStart);
    controls.addEventListener('change', handleControlChange);

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      const entry = entries[0];
      if (!entry) return;
      const nextW = Math.max(Math.floor(entry.contentRect.width), 280);
      const nextH = Math.max(Math.floor(entry.contentRect.height), 260);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH, false);
      requestRender(true);
    });
    resizeObserver.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.removeEventListener('start', handleControlStart);
      controls.removeEventListener('change', handleControlChange);
      controls.dispose();

      disposeSubjectRef.current?.();
      disposeSubjectRef.current = null;
      subjectRoot.clear();
      subjectRootRef.current = null;

      envTarget?.dispose();
      if (softboxLeft) scene.remove(softboxLeft);
      if (softboxRight) scene.remove(softboxRight);

      controlsRef.current = null;
      cameraRef.current = null;
      sceneRef.current = null;
      rendererRef.current = null;
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [isSoftwareGl]);

  // ---------------------------------------------------------------------------
  // Effect 2: Swap ONLY the jewelry subject when switching between the 4 pieces
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const renderer = rendererRef.current;
    const scene = sceneRef.current;
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    const subjectRoot = subjectRootRef.current;

    if (!renderer || !scene || !camera || !controls || !subjectRoot) {
      return;
    }

    let cancelled = false;
    const abortController = new AbortController();

    // Update camera constraints & gently re-center for the newly chosen piece
    camera.fov = assetConfig.camera.fov;
    camera.updateProjectionMatrix();
    controls.minDistance = assetConfig.camera.minDistance;
    controls.maxDistance = assetConfig.camera.maxDistance;
    camera.position.set(0, 0.25, assetConfig.camera.initialDistance);
    controls.target.copy(_defaultCenter);
    controls.update();
    transitionTargetRef.current = { distance: null, reset: false, nudgeAngle: 0 };

    const swapSubject = async () => {
      try {
        if (assetConfig.mode === 'glb' && assetConfig.modelUrl) {
          callbacksRef.current.onProgress(20);
          const loaded = await loadNormalizedGLBModel(assetConfig.modelUrl, {
            onProgress: (pct) => callbacksRef.current.onProgress(pct),
            signal: abortController.signal,
          });
          if (cancelled) {
            loaded.dispose();
            return;
          }
          disposeSubjectRef.current?.();
          subjectRoot.clear();
          subjectRoot.add(loaded.group);
          disposeSubjectRef.current = loaded.dispose;
        } else {
          const built = buildProceduralCrystalJewelry(assetConfig.profile, {
            isSoftwareGl,
            maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
          });
          if (cancelled) {
            built.dispose();
            return;
          }
          disposeSubjectRef.current?.();
          subjectRoot.clear();
          subjectRoot.add(built.group);
          disposeSubjectRef.current = built.dispose;
        }

        if (!isSoftwareGl) {
          renderer.compile(scene, camera);
        }

        // Paint immediately and notify parent with the exact loaded product ID
        renderer.render(scene, camera);
        callbacksRef.current.onProgress(100);
        callbacksRef.current.onReady(assetConfig.productId);
        requestRenderRef.current(true);
      } catch (err) {
        if (!cancelled && !abortController.signal.aborted) {
          callbacksRef.current.onError(
            err instanceof Error ? err.message : 'Unable to initialize 3D crystal model.',
          );
        }
      }
    };

    void swapSubject();

    return () => {
      cancelled = true;
      abortController.abort();
    };
  }, [assetConfig, isSoftwareGl]);

  return (
    <div
      ref={canvasMountRef}
      data-testid="crystal-3d-canvas-host"
      aria-label={`Interactive 360-degree 3D viewer for ${assetConfig.productName}`}
      className="w-full h-full cursor-grab active:cursor-grabbing select-none"
    />
  );
});
