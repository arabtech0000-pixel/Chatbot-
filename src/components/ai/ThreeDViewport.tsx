import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Camera, Grid, Layers, RotateCcw } from 'lucide-react';
import type { Scene3DBlueprint, Scene3DPart } from '../../types/app';

interface ThreeDViewportProps {
  blueprint: Scene3DBlueprint | null;
  onCaptureReady?: (captureFn: () => string | null) => void;
}

function createGeometryForPart(part: Scene3DPart): THREE.BufferGeometry {
  switch (part.shape) {
    case 'cylinder':
      return new THREE.CylinderGeometry(0.5, 0.5, 1, 24);
    case 'sphere':
      return new THREE.SphereGeometry(0.5, 24, 18);
    case 'cone':
      return new THREE.ConeGeometry(0.5, 1, 24);
    case 'torus':
      return new THREE.TorusGeometry(0.45, 0.16, 16, 32);
    case 'capsule':
      return new THREE.CapsuleGeometry(0.35, 0.6, 8, 16);
    case 'box':
    default:
      return new THREE.BoxGeometry(1, 1, 1);
  }
}

export const ThreeDViewport: React.FC<ThreeDViewportProps> = ({
  blueprint,
  onCaptureReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [wireframe, setWireframe] = useState(false);
  const [exploded, setExploded] = useState(false);
  const [showGrid, setShowGrid] = useState(true);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const groupRef = useRef<THREE.Group | null>(null);
  const gridRef = useRef<THREE.GridHelper | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const onCaptureReadyRef = useRef(onCaptureReady);
  const blueprintRef = useRef<Scene3DBlueprint | null>(blueprint);
  const explodedRef = useRef(exploded);
  const wireframeRef = useRef(wireframe);

  onCaptureReadyRef.current = onCaptureReady;
  blueprintRef.current = blueprint;
  explodedRef.current = exploded;
  wireframeRef.current = wireframe;

  useEffect(() => {
    const mount = containerRef.current;
    if (!mount) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = mount.clientWidth || 640;
    const height = mount.clientHeight || 420;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mount.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0c0d10');
    scene.fog = new THREE.Fog('#0c0d10', 12, 32);
    sceneRef.current = scene;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(4.2, 3.1, 4.8);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(0, 0.9, 0);
    controls.minDistance = 1.6;
    controls.maxDistance = 18;
    controlsRef.current = controls;

    // Warm key + cool hemisphere fill + rim light
    const hemi = new THREE.HemisphereLight(0xaad0ff, 0x1e222b, 1.0);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1e0, 2.0);
    keyLight.position.set(6, 9, 5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x268aff, 1.1);
    rimLight.position.set(-5, 4, -6);
    scene.add(rimLight);

    // Subtle ground stage & grid
    const grid = new THREE.GridHelper(12, 24, 0x268aff, 0x24262d);
    grid.position.y = 0;
    scene.add(grid);
    gridRef.current = grid;

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);
    groupRef.current = modelGroup;

    let rafId = 0;
    let timerId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        timerId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 80);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      rafId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        controls.update();
        renderer.render(scene, camera);
        const done = () => {
          renderBusy = false;
          if (!disposed && renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    requestRenderRef.current = requestRender;
    controls.addEventListener('change', requestRender);

    const onResize = () => {
      if (!mount || disposed) return;
      const w = mount.clientWidth || 640;
      const h = mount.clientHeight || 420;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(mount);

    if (onCaptureReadyRef.current) {
      onCaptureReadyRef.current(() => {
        renderer.render(scene, camera);
        return renderer.domElement.toDataURL('image/png');
      });
    }

    requestRender();

    return () => {
      disposed = true;
      resizeObserver.disconnect();
      controls.removeEventListener('change', requestRender);
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      controls.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Rebuild meshes when blueprint, wireframe, or exploded changes
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      child.geometry?.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach((m) => m.dispose());
      } else {
        child.material?.dispose();
      }
      group.remove(child);
    }

    const activeParts: Scene3DPart[] =
      blueprint && blueprint.parts.length > 0
        ? blueprint.parts
        : [
            {
              name: 'Studio Pedestal',
              shape: 'cylinder',
              position: [0, 0.15, 0],
              rotation: [0, 0, 0],
              scale: [2.2, 0.3, 2.2],
              color: '#1b2029',
              metalness: 0.7,
              roughness: 0.35,
            },
            {
              name: 'Core Orb',
              shape: 'sphere',
              position: [0, 1.1, 0],
              rotation: [0, 0, 0],
              scale: [1.1, 1.1, 1.1],
              color: '#268AFF',
              metalness: 0.3,
              roughness: 0.2,
            },
            {
              name: 'Orbital Ring',
              shape: 'torus',
              position: [0, 1.1, 0],
              rotation: [Math.PI / 3, 0.3, 0],
              scale: [1.8, 1.8, 1.8],
              color: '#c8d6e5',
              metalness: 0.9,
              roughness: 0.18,
            },
          ];

    activeParts.forEach((part, idx) => {
      const geo = createGeometryForPart(part);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(part.color),
        metalness: part.metalness,
        roughness: part.roughness,
        wireframe,
      });
      const mesh = new THREE.Mesh(geo, mat);
      const explodeFactor = exploded ? 1.45 : 1.0;
      mesh.position.set(
        part.position[0] * explodeFactor,
        part.position[1] + (exploded ? idx * 0.18 : 0),
        part.position[2] * explodeFactor
      );
      mesh.rotation.set(part.rotation[0], part.rotation[1], part.rotation[2]);
      mesh.scale.set(part.scale[0], part.scale[1], part.scale[2]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    });

    requestRenderRef.current();
  }, [blueprint, wireframe, exploded]);

  useEffect(() => {
    if (gridRef.current) {
      gridRef.current.visible = showGrid;
      requestRenderRef.current();
    }
  }, [showGrid]);

  const handleResetCamera = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.set(4.5, 3.4, 5.2);
    controlsRef.current.target.set(0, 0.9, 0);
    controlsRef.current.update();
    requestRenderRef.current();
  };

  return (
    <div className="relative w-full h-full min-h-[340px] rounded-2xl overflow-hidden border border-[rgba(220,220,220,0.18)] bg-[#0c0d10]">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={containerRef}
        data-testid="three-viewport"
        className="w-full h-full min-h-[340px]"
      />

      {/* Top-Left Title Badge */}
      <div className="pointer-events-none absolute top-3 left-3 rounded-xl bg-[#101012]/85 border border-white/[0.14] px-3 py-1.5">
        <p className="text-xs font-medium text-[#E8E8E8]">
          {blueprint ? blueprint.title : 'Chatbot 3D Studio Preview'}
        </p>
        <p className="text-[11px] text-[#999999] tabular-nums">
          {blueprint ? `${blueprint.parts.length} parts · ${blueprint.styleTag}` : 'Drag to orbit · Scroll to zoom'}
        </p>
      </div>

      {/* Bottom Dock Controls (solid/rgba surface over WebGL, no backdrop-filter) */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full bg-[#141418]/92 border border-[rgba(220,220,220,0.2)] px-2.5 py-1.5 shadow-xl">
        <button
          type="button"
          onClick={() => setWireframe((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
            wireframe ? 'bg-[#268AFF] text-white' : 'text-[#CCCCCC] hover:bg-white/[0.08]'
          }`}
        >
          <Grid className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Wireframe</span>
        </button>

        <button
          type="button"
          onClick={() => setExploded((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
            exploded ? 'bg-[#268AFF] text-white' : 'text-[#CCCCCC] hover:bg-white/[0.08]'
          }`}
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Explode</span>
        </button>

        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
            showGrid ? 'bg-white/[0.12] text-white' : 'text-[#999999] hover:bg-white/[0.08]'
          }`}
        >
          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Grid</span>
        </button>

        <button
          type="button"
          onClick={handleResetCamera}
          aria-label="Reset 3D camera"
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#CCCCCC] hover:bg-white/[0.08] cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>
    </div>
  );
};
