import React, { Component, Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, Sparkles } from '@react-three/drei';
import { useReducedMotion } from 'framer-motion';
import * as THREE from 'three';

/** Chapter-by-chapter pose for one continuous, re-framing sculpture. */
const DESK_POSES = [
  { x: 1.55, y: 0.02, z: 0, scale: 1.0, camZ: 5.6, camX: 0, glow: 0.6 },
  { x: -1.5, y: 0.0, z: 0.25, scale: 1.15, camZ: 5.15, camX: -0.12, glow: 0.95 },
  { x: 2.25, y: 0.14, z: -0.9, scale: 0.76, camZ: 5.45, camX: 0.1, glow: 0.3 },
  { x: 1.9, y: -0.32, z: -0.45, scale: 0.96, camZ: 5.3, camX: 0.06, glow: 0.65 },
  { x: 0, y: 0.04, z: -0.15, scale: 1.34, camZ: 5.05, camX: 0, glow: 1 },
];

const FLOW_POSES = [
  { x: 0.55, y: 0.25, z: -0.5, scale: 0.82, camZ: 5.6, camX: 0, glow: 0.55 },
  { x: -0.45, y: 0.25, z: -0.5, scale: 0.86, camZ: 5.6, camX: 0, glow: 0.65 },
  { x: 0.7, y: 0.35, z: -0.9, scale: 0.68, camZ: 5.6, camX: 0, glow: 0.35 },
  { x: 0.35, y: 0.3, z: -0.6, scale: 0.82, camZ: 5.6, camX: 0, glow: 0.55 },
  { x: 0, y: 0.1, z: -0.3, scale: 0.95, camZ: 5.5, camX: 0, glow: 0.85 },
];

function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1} background={false}>
      {/* Soft overhead key light panel */}
      <Lightformer
        form="rect"
        intensity={3.2}
        color="#f3f6fb"
        position={[0, 4.5, 1]}
        rotation={[Math.PI / 2, 0, 0]}
        scale={[7, 2.4, 1]}
      />
      {/* Warm champagne vertical strip */}
      <Lightformer
        form="rect"
        intensity={2.6}
        color="#e2c8a6"
        position={[-4.2, 0.6, 2.2]}
        rotation={[0, Math.PI / 2.4, 0]}
        scale={[1.5, 6, 1]}
      />
      {/* Cool titanium rim */}
      <Lightformer
        form="rect"
        intensity={2.1}
        color="#b9cde4"
        position={[4.5, -0.4, -1.2]}
        rotation={[0, -Math.PI / 2.2, 0]}
        scale={[1.3, 5, 1]}
      />
      {/* Crisp small specular highlight */}
      <Lightformer
        form="circle"
        intensity={5}
        color="#ffffff"
        position={[2.2, 2.6, 4]}
        scale={0.8}
      />
      {/* Ground bounce */}
      <Lightformer
        form="rect"
        intensity={0.65}
        color="#8e9aab"
        position={[0, -4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[8, 8, 1]}
      />
    </Environment>
  );
}

function Artifact({ chapter, deckMode, reduced, pointerRef }) {
  const root = useRef();
  const crystal = useRef();
  const core = useRef();
  const orbits = useRef();
  const ringA = useRef();
  const ringB = useRef();
  const ringC = useRef();

  const markerA = useMemo(() => new THREE.Vector3(1.52, 0, 0), []);
  const markerB = useMemo(() => new THREE.Vector3(-1.72, 0, 0), []);
  const lookTarget = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const pose = (deckMode ? DESK_POSES : FLOW_POSES)[chapter] || DESK_POSES[0];
    const px = reduced ? 0 : pointerRef.current.x;
    const py = reduced ? 0 : pointerRef.current.y;
    const damp = reduced ? 8 : 2.6;

    // Smoothly re-frame the sculpture between chapters.
    root.current.position.x = THREE.MathUtils.damp(root.current.position.x, pose.x, damp, dt);
    root.current.position.y = THREE.MathUtils.damp(
      root.current.position.y,
      pose.y + (reduced ? 0 : Math.sin(t * 0.62) * 0.055),
      damp,
      dt
    );
    root.current.position.z = THREE.MathUtils.damp(root.current.position.z, pose.z, damp, dt);
    const nextScale = THREE.MathUtils.damp(root.current.scale.x, pose.scale, damp, dt);
    root.current.scale.setScalar(nextScale);

    // Gentle idle rotation + pointer-responsive parallax tilt.
    root.current.rotation.y = THREE.MathUtils.damp(
      root.current.rotation.y,
      px * 0.34 + (reduced ? 0 : t * 0.1),
      reduced ? 8 : 2.2,
      dt
    );
    root.current.rotation.x = THREE.MathUtils.damp(
      root.current.rotation.x,
      py * 0.2 + (reduced ? 0 : Math.sin(t * 0.38) * 0.045),
      reduced ? 8 : 2.2,
      dt
    );
    root.current.rotation.z = THREE.MathUtils.damp(
      root.current.rotation.z,
      -px * 0.08,
      reduced ? 8 : 2.0,
      dt
    );

    if (!reduced) {
      crystal.current.rotation.y += dt * 0.08;
      core.current.rotation.y -= dt * 0.28;
      core.current.rotation.x += dt * 0.14;
      orbits.current.rotation.z -= dt * 0.055;
      ringA.current.rotation.x += dt * 0.11;
      ringB.current.rotation.y -= dt * 0.09;
      ringC.current.rotation.z += dt * 0.07;
    }

    // Subtle, damped camera drift layered over the chapter framing.
    const cam = state.camera;
    cam.position.x = THREE.MathUtils.damp(cam.position.x, pose.camX + px * 0.18, 2.2, dt);
    cam.position.y = THREE.MathUtils.damp(cam.position.y, py * 0.13, 2.2, dt);
    cam.position.z = THREE.MathUtils.damp(cam.position.z, pose.camZ, 2.2, dt);
    lookTarget.set(pose.x * 0.12, pose.y * 0.12, 0);
    cam.lookAt(lookTarget);
  });

  return (
    <group
      ref={root}
      position={[DESK_POSES[0].x, DESK_POSES[0].y, DESK_POSES[0].z]}
    >
      {/* Cut-crystal outer vessel */}
      <mesh ref={crystal}>
        <icosahedronGeometry args={[1.08, 1]} />
        <meshPhysicalMaterial
          color="#e9eef5"
          metalness={0}
          roughness={0.065}
          transmission={0.9}
          thickness={1.5}
          ior={1.47}
          attenuationColor="#9db0c6"
          attenuationDistance={2.6}
          clearcoat={1}
          clearcoatRoughness={0.05}
          envMapIntensity={1.55}
          flatShading
        />
      </mesh>

      {/* Suspended champagne-titanium core, refracted through the glass */}
      <mesh ref={core} rotation={[0.62, 0.2, 0.3]}>
        <torusGeometry args={[0.44, 0.052, 24, 112]} />
        <meshStandardMaterial
          color="#d8c2a4"
          metalness={1}
          roughness={0.18}
          envMapIntensity={2}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.135, 28, 24]} />
        <meshStandardMaterial
          color="#f0f2f5"
          metalness={1}
          roughness={0.12}
          envMapIntensity={1.8}
        />
      </mesh>

      {/* Precision orbital rings */}
      <group ref={orbits}>
        <group ref={ringA} rotation={[Math.PI / 2.5, 0.22, 0]}>
          <mesh>
            <torusGeometry args={[1.52, 0.009, 10, 150]} />
            <meshStandardMaterial color="#d6dbe3" metalness={0.95} roughness={0.2} envMapIntensity={1.8} />
          </mesh>
          <mesh position={markerA}>
            <sphereGeometry args={[0.028, 14, 14]} />
            <meshStandardMaterial color="#e8d5bc" metalness={1} roughness={0.15} />
          </mesh>
        </group>

        <group ref={ringB} rotation={[0.82, 1.08, 0.36]}>
          <mesh>
            <torusGeometry args={[1.72, 0.006, 8, 150]} />
            <meshStandardMaterial color="#c9b59b" metalness={0.95} roughness={0.25} envMapIntensity={1.7} />
          </mesh>
          <mesh position={markerB}>
            <sphereGeometry args={[0.022, 14, 14]} />
            <meshStandardMaterial color="#eef1f5" metalness={1} roughness={0.14} />
          </mesh>
        </group>

        <group ref={ringC} rotation={[1.28, -0.62, 0.85]}>
          <mesh>
            <torusGeometry args={[1.92, 0.0045, 8, 150]} />
            <meshStandardMaterial color="#9ba6b5" metalness={0.9} roughness={0.3} envMapIntensity={1.4} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

class StageBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) {
      return <div className="stage-fallback" aria-hidden="true"><span /></div>;
    }
    return this.props.children;
  }
}

export default function Stage({ chapter, deckMode }) {
  const reduced = Boolean(useReducedMotion());
  const pointerRef = useRef({ x: 0, y: 0 });
  const glow = (deckMode ? DESK_POSES : FLOW_POSES)[chapter]?.glow ?? 0.6;

  useEffect(() => {
    if (reduced) return undefined;
    const onPointerMove = (event) => {
      pointerRef.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = -((event.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, [reduced]);

  return (
    <div className="stage" data-gesture-ignore aria-label="Interactive floating glass sculpture" role="img">
      <div className="stage-halo" style={{ opacity: glow }} aria-hidden="true" />
      <StageBoundary>
        <Canvas
          className="stage-canvas"
          camera={{ position: [0, 0, 5.6], fov: 36, near: 0.1, far: 30 }}
          dpr={[1, reduced ? 1 : 1.35]}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
          }}
        >
          <ambientLight intensity={0.35} />
          <directionalLight position={[4, 5, 5]} intensity={1.6} color="#eff4fb" />
          <pointLight position={[-4, -1.5, 2.5]} intensity={10} color="#d8bfa0" distance={12} />
          <pointLight position={[3.5, -2.5, -2]} intensity={7} color="#8aa6c8" distance={12} />
          <Suspense fallback={null}>
            <StudioEnvironment />
            <Artifact chapter={chapter} deckMode={deckMode} reduced={reduced} pointerRef={pointerRef} />
            {!reduced && (
              <Sparkles
                count={42}
                scale={[7, 5, 4]}
                size={1.35}
                speed={0.18}
                opacity={0.3}
                color="#d8e0ea"
              />
            )}
          </Suspense>
        </Canvas>
      </StageBoundary>
    </div>
  );
}
