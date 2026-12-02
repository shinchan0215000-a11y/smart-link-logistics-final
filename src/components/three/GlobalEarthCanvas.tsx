import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  afterDraw,
  createEarthTextures,
  createStudioEnvironment,
  detectSoftwareWebGL,
  isWebGLAvailable,
  latLonToVector3,
} from './threeUtils';
import { MEDIA_ASSETS } from '../../data/companyData';

interface GlobalEarthCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
}

const GLOBAL_ROUTES: Array<{ from: [number, number]; to: [number, number] }> = [
  { from: [13.08, 80.27], to: [1.35, 103.82] }, // Chennai -> Singapore
  { from: [13.08, 80.27], to: [25.2, 55.27] }, // Chennai -> Dubai
  { from: [13.08, 80.27], to: [51.92, 4.48] }, // Chennai -> Rotterdam
  { from: [13.08, 80.27], to: [31.23, 121.47] }, // Chennai -> Shanghai
  { from: [13.08, 80.27], to: [35.65, 139.77] }, // Chennai -> Tokyo
  { from: [13.08, 80.27], to: [40.71, -74.0] }, // Chennai -> New York
  { from: [13.08, 80.27], to: [-33.92, 18.42] }, // Chennai -> Cape Town
  { from: [13.08, 80.27], to: [-33.87, 151.21] }, // Chennai -> Sydney
  { from: [25.2, 55.27], to: [51.92, 4.48] }, // Dubai -> Rotterdam
  { from: [1.35, 103.82], to: [33.74, -118.24] }, // Singapore -> Los Angeles
];

const _vStart = new THREE.Vector3();
const _vEnd = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _vTemp = new THREE.Vector3();
const _dummy = new THREE.Object3D();

export default function GlobalEarthCanvas({ scrollProgressRef }: GlobalEarthCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x040814, 0.02);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.35, 5.1);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const envMap = createStudioEnvironment(renderer, scene);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x050b1a, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xe0f2fe, 2.0);
    keyLight.position.set(6, 4, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 1.45);
    rimLight.position.set(-6, -2, -5);
    scene.add(rimLight);

    const globeGroup = new THREE.Group();
    const baseLonRot = -THREE.MathUtils.degToRad(80.27 + 90);
    globeGroup.rotation.y = baseLonRot;
    globeGroup.rotation.x = THREE.MathUtils.degToRad(14);
    scene.add(globeGroup);

    const RADIUS = 1.72;
    const earthTextures = createEarthTextures(maxAnisotropy);

    // Earth Sphere
    const earthGeo = new THREE.SphereGeometry(RADIUS, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      map: earthTextures.albedo,
      roughnessMap: earthTextures.roughness,
      roughness: 0.72,
      metalness: 0.2,
      emissive: new THREE.Color(0x0ea5e9),
      emissiveMap: earthTextures.emissive,
      emissiveIntensity: 1.4,
    });
    globeGroup.add(new THREE.Mesh(earthGeo, earthMat));

    // Subtle Geodesic Wireframe
    const cageGeo = new THREE.IcosahedronGeometry(RADIUS * 1.012, 3);
    const cageWire = new THREE.WireframeGeometry(cageGeo);
    const cageMat = new THREE.LineBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.08,
    });
    globeGroup.add(new THREE.LineSegments(cageWire, cageMat));

    // Atmospheric Fresnel Glow
    const atmoGeo = new THREE.SphereGeometry(RADIUS * 1.07, 48, 48);
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: { glowColor: { value: new THREE.Color(0x22d3ee) } },
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vViewPos = -mvPos.xyz;
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: `
        uniform vec3 glowColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float fresnel = pow(1.0 - max(dot(normalize(vNormal), normalize(vViewPos)), 0.0), 3.1);
          gl_FragColor = vec4(glowColor, fresnel * 0.42);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    // Orbital Rings
    const ringGeo = new THREE.TorusGeometry(RADIUS * 1.24, 0.004, 8, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.24,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2.25;
    globeGroup.add(ring1);

    // Glowing Logistics Route Arcs
    const curves: THREE.QuadraticBezierCurve3[] = [];
    const routeGeos: THREE.BufferGeometry[] = [];
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.62,
    });

    GLOBAL_ROUTES.forEach((route) => {
      latLonToVector3(route.from[0], route.from[1], RADIUS * 1.005, _vStart);
      latLonToVector3(route.to[0], route.to[1], RADIUS * 1.005, _vEnd);
      _vMid.addVectors(_vStart, _vEnd).multiplyScalar(0.5);
      const dist = _vStart.distanceTo(_vEnd);
      _vMid.normalize().multiplyScalar(RADIUS + dist * 0.26);

      const curve = new THREE.QuadraticBezierCurve3(
        _vStart.clone(),
        _vMid.clone(),
        _vEnd.clone()
      );
      curves.push(curve);

      const tubeGeo = new THREE.TubeGeometry(curve, 36, 0.006, 6, false);
      routeGeos.push(tubeGeo);
      globeGroup.add(new THREE.Mesh(tubeGeo, arcMat));
    });

    // Animated Route Pulse Nodes
    const pulseGeo = new THREE.SphereGeometry(0.025, 10, 10);
    const pulseMat = new THREE.MeshBasicMaterial({ color: 0xa5f3fc });
    const pulseCount = curves.length * 2;
    const pulseMesh = new THREE.InstancedMesh(pulseGeo, pulseMat, pulseCount);
    pulseMesh.frustumCulled = false;
    globeGroup.add(pulseMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer Drag Orbit Inspection
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetYawOffset = 0;
    let targetPitchOffset = 0;
    let currentYawOffset = 0;
    let currentPitchOffset = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetYawOffset += dx * 0.0055;
      targetPitchOffset = THREE.MathUtils.clamp(targetPitchOffset + dy * 0.0045, -0.45, 0.45);
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvasEl.addEventListener('webglcontextlost', onContextLost);
    canvasEl.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 720;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clock = new THREE.Clock();
    let frameId = 0;
    const timers: number[] = [];
    let disposed = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!contextLost) {
        const scrollP = scrollProgressRef.current;

        currentYawOffset = THREE.MathUtils.damp(currentYawOffset, targetYawOffset, 5, delta);
        currentPitchOffset = THREE.MathUtils.damp(currentPitchOffset, targetPitchOffset, 5, delta);

        const spin = prefersReducedMotion ? 0 : elapsed * 0.085;
        globeGroup.rotation.y = baseLonRot + spin + currentYawOffset + scrollP * 0.85;
        globeGroup.rotation.x = THREE.MathUtils.degToRad(14) + currentPitchOffset + scrollP * 0.14;

        // Scroll-based camera movement (gentle approach)
        const targetCamZ = 5.25 - scrollP * 0.75;
        const targetCamY = 0.45 - scrollP * 0.25;
        camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 4, delta);
        camera.lookAt(0, 0, 0);

        ring1.rotation.z = elapsed * 0.06;

        for (let i = 0; i < pulseCount; i++) {
          const curve = curves[i % curves.length];
          const offset = i >= curves.length ? 0.5 : 0;
          const t = ((elapsed * 0.16 + offset + (i % 5) * 0.14) % 1 + 1) % 1;
          curve.getPoint(t, _vTemp);
          _dummy.position.copy(_vTemp);
          _dummy.quaternion.identity();
          const pulseScale = 0.8 + Math.sin(elapsed * 3.5 + i) * 0.2;
          _dummy.scale.setScalar(pulseScale);
          _dummy.updateMatrix();
          pulseMesh.setMatrixAt(i, _dummy.matrix);
        }
        pulseMesh.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => timers.push(id));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener('resize', onResize);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('webglcontextlost', onContextLost);
      canvasEl.removeEventListener('webglcontextrestored', onContextRestored);

      earthGeo.dispose();
      earthMat.dispose();
      earthTextures.albedo.dispose();
      earthTextures.roughness.dispose();
      earthTextures.emissive.dispose();
      cageGeo.dispose();
      cageWire.dispose();
      cageMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      routeGeos.forEach((g) => g.dispose());
      arcMat.dispose();
      pulseGeo.dispose();
      pulseMat.dispose();
      envMap.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [scrollProgressRef]);

  if (fallbackActive) {
    return (
      <div className="relative h-full w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#050b18]">
        <img
          src={MEDIA_ASSETS.cardExports}
          alt="Global ocean shipping corridors"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-75"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="h-full w-full cursor-grab active:cursor-grabbing touch-pan-y"
      aria-label="Interactive 3D Earth showing global logistics route lines"
    />
  );
}
