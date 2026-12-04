import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const _targetRot = new THREE.Vector2(0, 0);
const _dummyMatrix = new THREE.Matrix4();
const _dummyPos = new THREE.Vector3();
const _dummyQuat = new THREE.Quaternion();
const _dummyScale = new THREE.Vector3(1, 1, 1);

function detectSoftwareGl(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const HeroSculptureCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#1A1A1A');
    scene.fog = new THREE.FogExp2('#1A1A1A', 0.065);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.35, 7.6);
    camera.lookAt(0, 0.2, 0);

    // Studio warm/cool contrast lighting rig
    const hemiLight = new THREE.HemisphereLight('#C6D4E5', '#211E1A', 0.9);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#FFE5BF', 2.85);
    keyLight.position.set(4.5, 6.5, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#D98E2B', 2.15);
    rimLight.position.set(-5, 2.5, -4);
    scene.add(rimLight);

    // Materials with varied roughness/metalness
    const darkObsidianMat = new THREE.MeshStandardMaterial({
      color: '#232220',
      roughness: 0.78,
      metalness: 0.18,
    });
    const warmStoneMat = new THREE.MeshStandardMaterial({
      color: '#3A3631',
      roughness: 0.62,
      metalness: 0.22,
    });
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: '#D98E2B',
      roughness: 0.22,
      metalness: 0.92,
      anisotropy: 0.8,
      clearcoat: 0.4,
    });
    const champagneAccentMat = new THREE.MeshStandardMaterial({
      color: '#E7C386',
      roughness: 0.34,
      metalness: 0.85,
    });
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: '#F7F3EC',
      roughness: 0.08,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 1,
      ior: 1.65,
      thickness: 1.2,
      clearcoat: 1.0,
    });

    // Composite 9-part procedural architectural sculpture group
    const sculpture = new THREE.Group();
    sculpture.position.set(0.25, -0.35, 0);
    scene.add(sculpture);

    const geometries: THREE.BufferGeometry[] = [];
    const registerGeo = <T extends THREE.BufferGeometry>(g: T): T => {
      geometries.push(g);
      return g;
    };

    // Part 1: Beveled hexagonal plinth base (ExtrudeGeometry)
    const hexShape = new THREE.Shape();
    const baseRadius = 1.65;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const px = Math.cos(a) * baseRadius;
      const py = Math.sin(a) * baseRadius;
      if (i === 0) hexShape.moveTo(px, py);
      else hexShape.lineTo(px, py);
    }
    hexShape.closePath();
    const plinthGeo = registerGeo(
      new THREE.ExtrudeGeometry(hexShape, {
        depth: 0.28,
        bevelEnabled: true,
        bevelThickness: 0.06,
        bevelSize: 0.06,
        bevelSegments: 2,
      })
    );
    plinthGeo.rotateX(Math.PI / 2);
    const plinthMesh = new THREE.Mesh(plinthGeo, darkObsidianMat);
    plinthMesh.position.y = 0.28;
    plinthMesh.castShadow = !isSoftwareGl;
    plinthMesh.receiveShadow = !isSoftwareGl;
    sculpture.add(plinthMesh);

    // Part 2: Upper stone tier
    const tierGeo = registerGeo(new THREE.CylinderGeometry(1.12, 1.28, 0.22, 6));
    const tierMesh = new THREE.Mesh(tierGeo, warmStoneMat);
    tierMesh.position.y = 0.42;
    sculpture.add(tierMesh);

    // Part 3: Brushed gold precision collar
    const collarGeo = registerGeo(new THREE.CylinderGeometry(0.84, 0.88, 0.1, 24));
    const collarMesh = new THREE.Mesh(collarGeo, brushedGoldMat);
    collarMesh.position.y = 0.58;
    sculpture.add(collarMesh);

    // Part 4: Faceted architectural spine / prism column
    const spineGeo = registerGeo(new THREE.CylinderGeometry(0.28, 0.44, 1.6, 6));
    const spineMesh = new THREE.Mesh(spineGeo, darkObsidianMat);
    spineMesh.position.y = 1.42;
    spineMesh.castShadow = !isSoftwareGl;
    sculpture.add(spineMesh);

    // Part 5: Optical faceted crystal core suspended in cradle
    const coreGeo = registerGeo(new THREE.OctahedronGeometry(0.56, 0));
    const coreMesh = new THREE.Mesh(coreGeo, crystalMat);
    coreMesh.position.y = 2.15;
    sculpture.add(coreMesh);

    // Part 6, 7, 8: Three nested calibrated astrolabe rings
    const ringOuterGeo = registerGeo(new THREE.TorusGeometry(1.95, 0.032, 12, 64));
    const ringOuter = new THREE.Mesh(ringOuterGeo, brushedGoldMat);
    ringOuter.position.y = 2.05;
    ringOuter.rotation.set(0.45, 0.2, 0.15);
    sculpture.add(ringOuter);

    const ringMidGeo = registerGeo(new THREE.TorusGeometry(1.48, 0.024, 12, 56));
    const ringMid = new THREE.Mesh(ringMidGeo, champagneAccentMat);
    ringMid.position.y = 2.05;
    ringMid.rotation.set(-0.6, 0.5, 0.2);
    sculpture.add(ringMid);

    const ringInnerGeo = registerGeo(new THREE.TorusGeometry(1.06, 0.018, 10, 48));
    const ringInner = new THREE.Mesh(ringInnerGeo, brushedGoldMat);
    ringInner.position.y = 2.05;
    ringInner.rotation.set(0.95, -0.35, 0.1);
    sculpture.add(ringInner);

    // Part 9: Instanced golden degree markers around the base ring (36 instances)
    const tickCount = 36;
    const tickGeo = registerGeo(new THREE.BoxGeometry(0.035, 0.05, 0.12));
    const tickInstanced = new THREE.InstancedMesh(tickGeo, brushedGoldMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      const r = 1.42;
      _dummyPos.set(Math.cos(angle) * r, 0.38, Math.sin(angle) * r);
      _dummyQuat.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, -angle);
      _dummyMatrix.compose(_dummyPos, _dummyQuat, _dummyScale);
      tickInstanced.setMatrixAt(i, _dummyMatrix);
    }
    tickInstanced.instanceMatrix.needsUpdate = true;
    tickInstanced.computeBoundingSphere();
    sculpture.add(tickInstanced);

    // Soft radial contact grounding plane under sculpture
    const groundGeo = registerGeo(new THREE.CircleGeometry(3.2, 48));
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: '#141312',
      roughness: 0.92,
      metalness: 0.05,
    });
    const groundMesh = new THREE.Mesh(groundGeo, groundMat);
    groundMesh.position.y = -0.36;
    groundMesh.receiveShadow = !isSoftwareGl;
    scene.add(groundMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      _targetRot.set(nx * 0.28, ny * 0.14);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (!reducedMotion) {
        sculpture.rotation.y = THREE.MathUtils.damp(
          sculpture.rotation.y,
          _targetRot.x + elapsed * 0.14,
          4.5,
          dt
        );
        sculpture.rotation.x = THREE.MathUtils.damp(
          sculpture.rotation.x,
          _targetRot.y * 0.35,
          4.5,
          dt
        );
        ringOuter.rotation.z += dt * 0.22;
        ringMid.rotation.x -= dt * 0.3;
        ringInner.rotation.y += dt * 0.38;
        coreMesh.rotation.y -= dt * 0.4;
        coreMesh.position.y = 2.15 + Math.sin(elapsed * 1.4) * 0.06;
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);

      geometries.forEach((g) => g.dispose());
      darkObsidianMat.dispose();
      warmStoneMat.dispose();
      brushedGoldMat.dispose();
      champagneAccentMat.dispose();
      crystalMat.dispose();
      groundMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      data-testid="hero-three-canvas"
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
