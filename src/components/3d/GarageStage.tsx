import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  OrbitControls, Environment, MeshReflectorMaterial,
  ContactShadows, Html, useProgress, SpotLight, Text,
} from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, ChromaticAberration } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import { Vector2 } from 'three';
import Particles from './Particles';

const MAGENTA = '#FF2D78';

interface GarageStageProps {
  children?: React.ReactNode;
  /** Per-car accent used for the neon ring, sign, and rim light. */
  accent?: string;
  autoRotate?: boolean;
  rotateSpeed?: number;
  /** 'full' adds volumetric cones, neon sign, and heavy post. 'lite' for dual-canvas pages. */
  quality?: 'full' | 'lite';
  cameraPosition?: [number, number, number];
  fov?: number;
}

const Loader = () => {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-3 panel px-8 py-5">
        <div className="w-9 h-9 rounded-full border-2 border-volt/25 border-t-volt animate-spin" />
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[color:var(--text-lo)] tabular-nums">
          {progress.toFixed(0)}%
        </span>
        <span className="tele-label">Rolling in</span>
      </div>
    </Html>
  );
};

/** Neon tube: a thin emissive bar that blooms. */
const NeonTube: React.FC<{
  position: [number, number, number];
  rotation?: [number, number, number];
  length?: number;
  color: string;
  thickness?: number;
}> = ({ position, rotation = [0, 0, 0], length = 10, color, thickness = 0.035 }) => (
  <mesh position={position} rotation={rotation}>
    <boxGeometry args={[length, thickness, thickness]} />
    <meshBasicMaterial color={color} toneMapped={false} />
  </mesh>
);

/** The stylized garage: walls, neon set, reflective floor, dust, turntable ring. */
const GarageEnvironment: React.FC<{ accent: string; quality: 'full' | 'lite' }> = ({
  accent, quality,
}) => (
  <>
    <Environment preset="night" background={false} />

    {/* Key, fill, rim, bounce */}
    <directionalLight
      castShadow intensity={2.0} position={[5, 9, 6]} color="#FFF2E0"
      shadow-mapSize-width={2048} shadow-mapSize-height={2048}
      shadow-camera-far={50} shadow-camera-left={-8} shadow-camera-right={8}
      shadow-camera-top={8} shadow-camera-bottom={-8}
    />
    <directionalLight intensity={0.55} position={[-6, 5, 3]} color="#7A9BE0" />
    <directionalLight intensity={1.2} position={[0, 4, -9]} color={accent} />
    <directionalLight intensity={0.28} position={[0, -3, 0]} color={MAGENTA} />
    <ambientLight intensity={0.14} />

    {/* Volumetric ceiling cones */}
    {quality === 'full' && (
      <>
        <SpotLight
          position={[-2.6, 6.4, 2.2]} target-position={[0, 0, 0]}
          angle={0.5} distance={11} attenuation={4.5} anglePower={6}
          intensity={0.65} color="#CFE0FF" castShadow={false}
        />
        <SpotLight
          position={[3.0, 6.2, -1.6]} target-position={[0, 0, 0]}
          angle={0.45} distance={11} attenuation={4} anglePower={6}
          intensity={0.5} color={accent} castShadow={false}
        />
      </>
    )}

    {/* Back wall + side walls */}
    <mesh position={[0, 5, -11]}>
      <planeGeometry args={[46, 14]} />
      <meshStandardMaterial color="#0A0B10" roughness={0.92} metalness={0.15} />
    </mesh>
    <mesh position={[-15, 5, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[34, 14]} />
      <meshStandardMaterial color="#090A0E" roughness={0.95} metalness={0.1} />
    </mesh>
    <mesh position={[15, 5, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[34, 14]} />
      <meshStandardMaterial color="#090A0E" roughness={0.95} metalness={0.1} />
    </mesh>

    {/* Neon set: horizon tubes on the back wall, magenta + accent */}
    <NeonTube position={[0, 4.6, -10.9]} length={19} color={MAGENTA} />
    <NeonTube position={[0, 4.35, -10.9]} length={13} color={accent} thickness={0.022} />
    <NeonTube
      position={[-14.9, 3.6, -2]} rotation={[0, Math.PI / 2, 0]}
      length={12} color={MAGENTA} thickness={0.024}
    />
    <NeonTube
      position={[14.9, 3.6, -2]} rotation={[0, Math.PI / 2, 0]}
      length={12} color="#2D9BFF" thickness={0.024}
    />

    {/* Neon sign */}
    {quality === 'full' && (
      <Text
        position={[0, 3.4, -10.8]}
        fontSize={1.05}
        letterSpacing={0.32}
        anchorX="center"
        anchorY="middle"
        color={accent}
      >
        AUTOVERSE
        <meshBasicMaterial color={accent} toneMapped={false} />
      </Text>
    )}

    {/* Wet-look reflective floor */}
    <mesh position={[0, -0.015, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[70, 70]} />
      <MeshReflectorMaterial
        blur={[480, 120]} resolution={quality === 'full' ? 1024 : 512}
        mixBlur={1.1} mixStrength={52}
        roughness={0.82} depthScale={1.3} minDepthThreshold={0.4}
        maxDepthThreshold={1.4} color="#0A0A0E" metalness={0.55} mirror={0.6}
      />
    </mesh>

    {/* Turntable ring under the car */}
    <mesh position={[0, 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[2.62, 2.68, 96]} />
      <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.55} />
    </mesh>
    <mesh position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[2.68, 3.1, 96]} />
      <meshBasicMaterial color={accent} transparent opacity={0.05} />
    </mesh>

    <ContactShadows resolution={1024} scale={22} blur={2.4} opacity={0.6} far={10} color="#000000" />

    {quality === 'full' && <Particles color="#9BA3B0" count={170} opacity={0.32} />}
  </>
);

/**
 * GarageStage: the shared cinematic 3D stage. Wraps any car model in the
 * neon garage with orbit controls and filmic post-processing.
 */
const GarageStage: React.FC<GarageStageProps> = ({
  children,
  accent = '#D8FF3D',
  autoRotate = true,
  rotateSpeed = 0.55,
  quality = 'full',
  cameraPosition = [4.6, 1.7, 6.6],
  fov = 38,
}) => (
  <Canvas
    shadows
    camera={{ position: cameraPosition, fov }}
    gl={{ antialias: true, toneMapping: 3 /* ACESFilmic */ }}
    dpr={[1, 2]}
    className="absolute inset-0"
  >
    <color attach="background" args={['#070708']} />
    <fog attach="fog" args={['#070708', 20, 52]} />

    <Suspense fallback={<Loader />}>
      <GarageEnvironment accent={accent} quality={quality} />
      {children}

      <EffectComposer>
        <Bloom
          intensity={quality === 'full' ? 0.7 : 0.45}
          luminanceThreshold={0.58}
          luminanceSmoothing={0.82}
          blendFunction={BlendFunction.ADD}
        />
        {quality === 'full' ? (
          <ChromaticAberration
            blendFunction={BlendFunction.NORMAL}
            offset={new Vector2(0.0007, 0.0007)}
            radialModulation={false}
            modulationOffset={0.15}
          />
        ) : <></>}
        <Vignette offset={0.28} darkness={0.68} blendFunction={BlendFunction.NORMAL} />
      </EffectComposer>
    </Suspense>

    <OrbitControls
      makeDefault enableDamping dampingFactor={0.07}
      autoRotate={autoRotate} autoRotateSpeed={rotateSpeed}
      minDistance={3.2} maxDistance={14}
      maxPolarAngle={Math.PI / 2 - 0.02}
      enablePan={false}
    />
  </Canvas>
);

export default GarageStage;
