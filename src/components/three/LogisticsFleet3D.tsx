import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { ChevronDown, ChevronUp, Layers, Plane, Ship, Box } from 'lucide-react';
import {
  afterDraw,
  createCorrugatedContainerTexture,
  createStudioEnvironment,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from './threeUtils';
import { MEDIA_ASSETS } from '../../data/companyData';

type FleetModelType = 'vessel' | 'freighter' | 'container';

export default function LogisticsFleet3D() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeModel, setActiveModel] = useState<FleetModelType>('vessel');
  const [exploded, setExploded] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);

  const activeModelRef = useRef<FleetModelType>(activeModel);
  const explodedRef = useRef<boolean>(exploded);
  const requestRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    activeModelRef.current = activeModel;
    requestRenderRef.current?.();
  }, [activeModel]);

  useEffect(() => {
    explodedRef.current = exploded;
    requestRenderRef.current?.();
  }, [exploded]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setFallbackActive(true);
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x050b18);
    scene.fog = new THREE.FogExp2(0x050b18, 0.032);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 120);
    camera.position.set(7.2, 4.2, 8.6);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallbackActive(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const envMap = createStudioEnvironment(renderer, scene);
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    // Orbit Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.target.set(0, 0.8, 0);

    // 3-Point Studio & Maritime Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x091326, 0.7);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 2.2);
    keyLight.position.set(8, 12, 7);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -8;
    keyLight.shadow.camera.right = 8;
    keyLight.shadow.camera.top = 8;
    keyLight.shadow.camera.bottom = -8;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22d3ee, 1.3);
    rimLight.position.set(-7, 4, -8);
    scene.add(rimLight);

    // Ground / Ocean Grid Platform (contact grounding)
    const groundGeo = new THREE.CircleGeometry(18, 64);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x071326,
      roughness: 0.25,
      metalness: 0.72,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.receiveShadow = true;
    groundMesh.position.y = -0.02;
    scene.add(groundMesh);

    const polarGrid = new THREE.PolarGridHelper(12, 12, 6, 64, 0x0ea5e9, 0x164e63);
    polarGrid.position.y = 0.0;
    (polarGrid.material as THREE.Material).transparent = true;
    (polarGrid.material as THREE.Material).opacity = 0.25;
    scene.add(polarGrid);

    // Track disposable geometries & materials
    const disposables: Array<{ dispose: () => void }> = [];

    // Shared Container PBR Texture
    const containerTexNavy = createCorrugatedContainerTexture('#0f294a', '#22d3ee', 'SLLU 482019', maxAnisotropy);
    const containerTexCyan = createCorrugatedContainerTexture('#0e7490', '#f8fafc', 'SLLU 719304', maxAnisotropy);
    const containerTexRust = createCorrugatedContainerTexture('#7c2d12', '#fbbf24', 'SLLU 305912', maxAnisotropy);
    disposables.push(
      containerTexNavy.map,
      containerTexNavy.bumpMap,
      containerTexCyan.map,
      containerTexCyan.bumpMap,
      containerTexRust.map,
      containerTexRust.bumpMap
    );

    // =========================================================================
    // MODEL 1: Composite Container Vessel Group (10+ Distinct Parts)
    // =========================================================================
    const vesselGroup = new THREE.Group();
    scene.add(vesselGroup);

    // 1.1 Sculpted Ship Hull via ExtrudeGeometry
    const hullShape = new THREE.Shape();
    hullShape.moveTo(-4.2, -0.78);
    hullShape.lineTo(2.4, -0.78);
    hullShape.quadraticCurveTo(3.8, -0.68, 4.5, 0);
    hullShape.quadraticCurveTo(3.8, 0.68, 2.4, 0.78);
    hullShape.lineTo(-4.2, 0.78);
    hullShape.quadraticCurveTo(-4.45, 0.4, -4.45, 0);
    hullShape.quadraticCurveTo(-4.45, -0.4, -4.2, -0.78);

    const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.12,
      bevelSegments: 3,
    });
    hullGeo.rotateX(-Math.PI / 2);
    hullGeo.translate(0, 0.14, 0);
    const hullMat = new THREE.MeshStandardMaterial({
      color: 0x0b162a,
      roughness: 0.42,
      metalness: 0.65,
    });
    const hullMesh = new THREE.Mesh(hullGeo, hullMat);
    hullMesh.castShadow = true;
    hullMesh.receiveShadow = true;
    vesselGroup.add(hullMesh);

    // 1.2 Anti-fouling Waterline Boot Stripe
    const bootGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.22,
      bevelEnabled: false,
    });
    bootGeo.rotateX(-Math.PI / 2);
    bootGeo.scale(1.01, 1, 1.01);
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x991b1b,
      roughness: 0.68,
      metalness: 0.15,
    });
    const bootMesh = new THREE.Mesh(bootGeo, bootMat);
    vesselGroup.add(bootMesh);

    // 1.3 Main Weather Deck
    const deckGeo = new THREE.ExtrudeGeometry(hullShape, {
      depth: 0.06,
      bevelEnabled: false,
    });
    deckGeo.rotateX(-Math.PI / 2);
    deckGeo.scale(0.95, 1, 0.92);
    deckGeo.translate(0, 1.15, 0);
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
      metalness: 0.2,
    });
    const deckMesh = new THREE.Mesh(deckGeo, deckMat);
    deckMesh.receiveShadow = true;
    vesselGroup.add(deckMesh);

    // 1.4 Bridge Superstructure (Movable in exploded inspection)
    const bridgeGroup = new THREE.Group();
    vesselGroup.add(bridgeGroup);

    const towerMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.45,
      metalness: 0.15,
    });
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0ea5e9,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1.0,
    });

    const towerGeo = new THREE.BoxGeometry(0.95, 1.45, 1.32);
    const towerMesh = new THREE.Mesh(towerGeo, towerMat);
    towerMesh.position.set(-2.95, 1.9, 0);
    towerMesh.castShadow = true;
    bridgeGroup.add(towerMesh);

    const bridgeWingGeo = new THREE.BoxGeometry(0.45, 0.22, 1.88);
    const bridgeWingMesh = new THREE.Mesh(bridgeWingGeo, towerMat);
    bridgeWingMesh.position.set(-2.85, 2.52, 0);
    bridgeWingMesh.castShadow = true;
    bridgeGroup.add(bridgeWingMesh);

    const bridgeGlassGeo = new THREE.BoxGeometry(0.48, 0.14, 1.72);
    const bridgeGlassMesh = new THREE.Mesh(bridgeGlassGeo, glassMat);
    bridgeGlassMesh.position.set(-2.83, 2.54, 0);
    bridgeGroup.add(bridgeGlassMesh);

    // Funnel + Radar Mast
    const funnelGeo = new THREE.CylinderGeometry(0.18, 0.24, 0.65, 16);
    const funnelMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      roughness: 0.35,
      metalness: 0.5,
    });
    const funnelMesh = new THREE.Mesh(funnelGeo, funnelMat);
    funnelMesh.position.set(-3.4, 2.15, 0);
    bridgeGroup.add(funnelMesh);

    const mastGeo = new THREE.CylinderGeometry(0.03, 0.05, 0.75, 8);
    const mastMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.2 });
    const mastMesh = new THREE.Mesh(mastGeo, mastMat);
    mastMesh.position.set(-2.85, 2.98, 0);
    bridgeGroup.add(mastMesh);

    // 1.5 Cargo Container Bays (InstancedMesh on Vessel)
    const bayBoxGeo = new THREE.BoxGeometry(0.68, 0.28, 0.28);
    const bayBoxMat = new THREE.MeshStandardMaterial({
      map: containerTexNavy.map,
      bumpMap: containerTexNavy.bumpMap,
      bumpScale: 0.02,
      roughness: 0.5,
      metalness: 0.35,
    });
    const rows = 7;
    const cols = 4;
    const tiers = 3;
    const shipContainerCount = rows * cols * tiers;
    const shipContainers = new THREE.InstancedMesh(bayBoxGeo, bayBoxMat, shipContainerCount);
    shipContainers.castShadow = true;
    shipContainers.receiveShadow = true;
    const dummy = new THREE.Object3D();
    const palette = [
      new THREE.Color('#0e7490'),
      new THREE.Color('#1d4ed8'),
      new THREE.Color('#0369a1'),
      new THREE.Color('#c2410c'),
      new THREE.Color('#334155'),
    ];
    let idx = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        for (let t = 0; t < tiers; t++) {
          const x = -2.0 + r * 0.76;
          const z = -0.46 + c * 0.31;
          const y = 1.35 + t * 0.3;
          dummy.position.set(x, y, z);
          dummy.updateMatrix();
          shipContainers.setMatrixAt(idx, dummy.matrix);
          shipContainers.setColorAt(idx, palette[(r + c * 2 + t) % palette.length]);
          idx++;
        }
      }
    }
    shipContainers.instanceMatrix.needsUpdate = true;
    if (shipContainers.instanceColor) shipContainers.instanceColor.needsUpdate = true;
    shipContainers.computeBoundingSphere();
    vesselGroup.add(shipContainers);

    disposables.push(hullGeo, hullMat, bootGeo, bootMat, deckGeo, deckMat, towerGeo, towerMat, bridgeWingGeo, bridgeGlassGeo, glassMat, funnelGeo, funnelMat, mastGeo, mastMat, bayBoxGeo, bayBoxMat);

    // =========================================================================
    // MODEL 2: Wide-Body Cargo Freighter Group (8+ Distinct Parts)
    // =========================================================================
    const freighterGroup = new THREE.Group();
    freighterGroup.visible = false;
    scene.add(freighterGroup);

    // 2.1 Fuselage via LatheGeometry
    const fusePts = [
      new THREE.Vector2(0.0, -3.9),
      new THREE.Vector2(0.28, -3.5),
      new THREE.Vector2(0.54, -2.5),
      new THREE.Vector2(0.58, 0.8),
      new THREE.Vector2(0.52, 2.3),
      new THREE.Vector2(0.32, 3.2),
      new THREE.Vector2(0.14, 3.65),
      new THREE.Vector2(0.0, 3.85),
    ];
    const fuseGeo = new THREE.LatheGeometry(fusePts, 28);
    fuseGeo.rotateZ(-Math.PI / 2);
    const fuseMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.25,
      metalness: 0.55,
    });
    const fuseMesh = new THREE.Mesh(fuseGeo, fuseMat);
    fuseMesh.position.y = 1.65;
    fuseMesh.castShadow = true;
    freighterGroup.add(fuseMesh);

    // Belly Navy Fairing
    const bellyGeo = new THREE.BoxGeometry(3.8, 0.35, 0.92);
    const bellyMat = new THREE.MeshStandardMaterial({ color: 0x0b162a, roughness: 0.35, metalness: 0.6 });
    const bellyMesh = new THREE.Mesh(bellyGeo, bellyMat);
    bellyMesh.position.set(0.1, 1.24, 0);
    freighterGroup.add(bellyMesh);

    // 2.2 Swept Main Wings (ExtrudeGeometry)
    const wingShape = new THREE.Shape();
    wingShape.moveTo(0.8, 0.35);
    wingShape.lineTo(-1.35, 3.6);
    wingShape.lineTo(-1.85, 3.6);
    wingShape.lineTo(-0.7, 0.35);
    wingShape.closePath();

    const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    wingGeo.rotateX(Math.PI / 2);
    const wingMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      roughness: 0.3,
      metalness: 0.72,
    });

    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    rightWing.position.set(0.2, 1.48, 0);
    rightWing.castShadow = true;
    freighterGroup.add(rightWing);

    const leftWing = new THREE.Mesh(wingGeo, wingMat);
    leftWing.position.set(0.2, 1.48, 0);
    leftWing.scale.z = -1;
    leftWing.castShadow = true;
    freighterGroup.add(leftWing);

    // 2.3 Vertical Tail Fin
    const tailShape = new THREE.Shape();
    tailShape.moveTo(-2.3, 0);
    tailShape.lineTo(-3.4, 1.35);
    tailShape.lineTo(-3.9, 1.35);
    tailShape.lineTo(-3.4, 0);
    tailShape.closePath();
    const tailGeo = new THREE.ExtrudeGeometry(tailShape, { depth: 0.07, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 });
    tailGeo.translate(0, 0, -0.035);
    const tailMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.35, metalness: 0.45 });
    const tailFin = new THREE.Mesh(tailGeo, tailMat);
    tailFin.position.set(0, 2.05, 0);
    tailFin.castShadow = true;
    freighterGroup.add(tailFin);

    // 2.4 Twin Turbofan Engines
    const nacelleGeo = new THREE.CylinderGeometry(0.26, 0.22, 0.95, 20);
    nacelleGeo.rotateZ(Math.PI / 2);
    const nacelleMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.85 });
    const engineR = new THREE.Mesh(nacelleGeo, nacelleMat);
    engineR.position.set(0.45, 1.24, 1.45);
    const engineL = new THREE.Mesh(nacelleGeo, nacelleMat);
    engineL.position.set(0.45, 1.24, -1.45);
    freighterGroup.add(engineR, engineL);

    // Cockpit Window & Cargo Nose Accent
    const cockpitGeo = new THREE.BoxGeometry(0.42, 0.16, 0.48);
    const cockpitMesh = new THREE.Mesh(cockpitGeo, glassMat);
    cockpitMesh.position.set(3.05, 1.84, 0);
    freighterGroup.add(cockpitMesh);

    // Air Cargo Pallets inside/underneath (movable in exploded mode)
    const palletGroup = new THREE.Group();
    const palletGeo = new THREE.BoxGeometry(0.85, 0.55, 0.65);
    const palletMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.45, metalness: 0.3 });
    for (let i = -1; i <= 1; i++) {
      const p = new THREE.Mesh(palletGeo, palletMat);
      p.position.set(i * 1.15, 0.42, 0);
      p.castShadow = true;
      palletGroup.add(p);
    }
    freighterGroup.add(palletGroup);

    disposables.push(fuseGeo, fuseMat, bellyGeo, bellyMat, wingGeo, wingMat, tailGeo, tailMat, nacelleGeo, nacelleMat, cockpitGeo, palletGeo, palletMat);

    // =========================================================================
    // MODEL 3: Detailed ISO Container Unit (Exploded Cutaway Inspection)
    // =========================================================================
    const containerGroup = new THREE.Group();
    containerGroup.visible = false;
    scene.add(containerGroup);

    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.85 });
    const wallMat = new THREE.MeshStandardMaterial({
      map: containerTexCyan.map,
      bumpMap: containerTexCyan.bumpMap,
      bumpScale: 0.04,
      roughness: 0.48,
      metalness: 0.45,
    });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.85, metalness: 0.05 });

    // Container Base Deck
    const cBaseGeo = new THREE.BoxGeometry(4.8, 0.18, 2.0);
    const cBase = new THREE.Mesh(cBaseGeo, floorMat);
    cBase.position.y = 0.14;
    cBase.castShadow = true;
    cBase.receiveShadow = true;
    containerGroup.add(cBase);

    // Side & End Walls (separate for exploded view)
    const sideWallGeo = new THREE.BoxGeometry(4.76, 2.05, 0.08);
    const sideWallFront = new THREE.Mesh(sideWallGeo, wallMat);
    sideWallFront.position.set(0, 1.24, 0.96);
    sideWallFront.castShadow = true;

    const sideWallBack = new THREE.Mesh(sideWallGeo, wallMat);
    sideWallBack.position.set(0, 1.24, -0.96);
    sideWallBack.castShadow = true;

    const roofGeo = new THREE.BoxGeometry(4.8, 0.1, 2.0);
    const roofMesh = new THREE.Mesh(roofGeo, wallMat);
    roofMesh.position.set(0, 2.32, 0);
    roofMesh.castShadow = true;

    const endWallGeo = new THREE.BoxGeometry(0.08, 2.05, 1.92);
    const endWall = new THREE.Mesh(endWallGeo, wallMat);
    endWall.position.set(-2.36, 1.24, 0);
    endWall.castShadow = true;

    // Corner Post Castings
    const postGeo = new THREE.BoxGeometry(0.14, 2.28, 0.14);
    const postCoords: Array<[number, number]> = [
      [-2.35, -0.95],
      [-2.35, 0.95],
      [2.35, -0.95],
      [2.35, 0.95],
    ];
    postCoords.forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, frameMat);
      post.position.set(px, 1.18, pz);
      post.castShadow = true;
      containerGroup.add(post);
    });

    // Interior Cargo Crates revealed when exploded
    const crateGeo = new THREE.BoxGeometry(1.1, 0.85, 1.1);
    const crateMat = new THREE.MeshStandardMaterial({
      map: containerTexRust.map,
      roughness: 0.65,
      metalness: 0.15,
    });
    for (let i = -1; i <= 1; i++) {
      const crate = new THREE.Mesh(crateGeo, crateMat);
      crate.position.set(i * 1.35, 0.68, 0);
      crate.castShadow = true;
      containerGroup.add(crate);
    }

    containerGroup.add(sideWallFront, sideWallBack, roofMesh, endWall);
    disposables.push(frameMat, wallMat, floorMat, cBaseGeo, sideWallGeo, roofGeo, endWallGeo, postGeo, crateGeo, crateMat);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Coalesced / Continuous Damped Animation Loop
    const clock = new THREE.Clock();
    let frameId = 0;
    const timers: number[] = [];
    let disposed = false;
    let explodeFactor = 0;
    let contextLost = false;

    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 800;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      if (!contextLost) {
        const mode = activeModelRef.current;
        vesselGroup.visible = mode === 'vessel';
        freighterGroup.visible = mode === 'freighter';
        containerGroup.visible = mode === 'container';

        const targetExplode = explodedRef.current ? 1 : 0;
        explodeFactor = THREE.MathUtils.damp(explodeFactor, targetExplode, 5, delta);

        // Gentle idle motion
        vesselGroup.position.y = Math.sin(elapsed * 1.1) * 0.04;
        vesselGroup.rotation.z = Math.sin(elapsed * 0.7) * 0.015;
        shipContainers.position.y = explodeFactor * 0.85;
        bridgeGroup.position.x = -explodeFactor * 0.75;

        freighterGroup.position.y = Math.sin(elapsed * 1.4) * 0.08;
        palletGroup.position.y = -explodeFactor * 0.55;
        tailFin.position.y = 2.05 + explodeFactor * 0.45;

        // Container exploded inspection
        sideWallFront.position.z = 0.96 + explodeFactor * 1.15;
        sideWallBack.position.z = -0.96 - explodeFactor * 1.15;
        roofMesh.position.y = 2.32 + explodeFactor * 1.1;
        endWall.position.x = -2.36 - explodeFactor * 0.8;

        controls.update();
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => timers.push(id));
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    requestRenderRef.current = () => {
      // Continuously damped loop already picks up ref changes seamlessly
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      timers.forEach((id) => clearTimeout(id));
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      disposables.forEach((d) => d.dispose());
      groundGeo.dispose();
      groundMat.dispose();
      polarGrid.dispose();
      envMap.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="relative h-[460px] w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#050b18]">
        <img
          src={MEDIA_ASSETS.cardExports}
          alt="SMART LINK LOGISTICS Container Fleet"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover opacity-80"
        />
      </div>
    );
  }

  return (
    <div className="relative h-[480px] md:h-[540px] w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-[#050b18]">
      {/* Isolated WebGL Mount Container */}
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing touch-none" />

      {/* Top-Left Minimal Spec Label */}
      <div className="pointer-events-none absolute top-4 left-5 z-10">
        <p className="text-xs font-medium tracking-wider text-cyan-400">
          Interactive 3D Asset Inspection
        </p>
        <p className="text-xs text-slate-400">Drag to orbit · Scroll to zoom</p>
      </div>

      {/* Collapsible Bottom Control Dock (no backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex flex-col items-center px-4">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className="pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-700/80 bg-[#081022]/95 px-3 py-1 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors cursor-pointer"
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Controls</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#081022]/95 px-3 py-2 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveModel('vessel')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeModel === 'vessel'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Ship className="h-3.5 w-3.5" />
              <span>Container Vessel</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModel('freighter')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeModel === 'freighter'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Plane className="h-3.5 w-3.5" />
              <span>Cargo Freighter</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveModel('container')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeModel === 'container'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Box className="h-3.5 w-3.5" />
              <span>ISO Container</span>
            </button>

            <div className="mx-1 h-4 w-px bg-slate-700" aria-hidden="true" />

            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                exploded
                  ? 'bg-slate-100 text-slate-950'
                  : 'border border-slate-700 text-slate-200 hover:border-cyan-400/60'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{exploded ? 'Assemble View' : 'Exploded View'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
