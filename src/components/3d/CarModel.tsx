import { useMemo, useRef, useState, useEffect, Suspense } from 'react';
import { useGLTF, Html, Line } from '@react-three/drei';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useAppStore } from '../../store';
import { getCar, findPart, modelOverride, CAR_PAINT, Part } from '../../lib/catalog';

// ─── Real mechanical models for the teardown stage ────────────────────────────
// When a matching part is torn down, the placeholder chunk is swapped for an
// actual engineering model so the drill-down shows real anatomy.

const KHRONOS = 'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0';

const COMPONENT_GLBS: { match: RegExp; reject?: RegExp; url: string }[] = [
  {
    match: /engine|powertrain|v8|v12|w16|turbo|cylinder/i,
    reject: /electric|battery|ev\b/i,
    url: `${KHRONOS}/2CylinderEngine/glTF-Binary/2CylinderEngine.glb`,
  },
  {
    match: /gearbox|transmission/i,
    url: `${KHRONOS}/GearboxAssy/glTF-Binary/GearboxAssy.glb`,
  },
];

function componentUrlFor(partName: string | undefined): string | null {
  if (!partName) return null;
  for (const { match, reject, url } of COMPONENT_GLBS) {
    if (match.test(partName) && !(reject && reject.test(partName))) return url;
  }
  return null;
}

/** Floating, slowly spinning mechanical model shown at the teardown position. */
function ComponentModel({ url, accent }: { url: string; accent: string }) {
  const { scene } = useGLTF(url);
  const spinRef = useRef<THREE.Group>(null);

  const model = useMemo(() => {
    const c = scene.clone(true);
    const box = new THREE.Box3().setFromObject(c);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    c.scale.multiplyScalar(1.7 / maxDim);
    box.setFromObject(c);
    const center = box.getCenter(new THREE.Vector3());
    c.position.sub(center);
    return c;
  }, [scene]);

  useFrame((_, delta) => {
    if (spinRef.current) spinRef.current.rotation.y += delta * 0.35;
  });

  return (
    <group position={[0, 1.1, 2.4]}>
      <group ref={spinRef}>
        <primitive object={model} />
      </group>
      <mesh position={[0, -1.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.6, 0.66, 64]} />
        <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function ringPositions(count: number, radius = 2.2, zBase = 2.4): [number, number, number][] {
  if (count === 0) return [];
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(angle) * radius, 0.15, Math.sin(angle) * radius + zBase];
  });
}

// ─── Sub-part node ─────────────────────────────────────────────────────────────

function SubPartNode({
  part,
  position,
  isSelected,
  accent,
  onClick,
}: {
  part: Part;
  position: [number, number, number];
  isSelected: boolean;
  accent: string;
  onClick: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const active = hovered || isSelected;

  return (
    <group position={position}>
      {/* Glowing gem */}
      <mesh
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = '';
        }}
      >
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={active ? 2.0 : 0.45}
          metalness={0.9}
          roughness={0.1}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Leader line */}
      <Line
        points={[[0, 0, 0], [0.38, 0.18, 0]]}
        color={accent}
        lineWidth={1}
        transparent
        opacity={0.5}
      />

      {/* HTML label */}
      <Html position={[0.42, 0.2, 0]} distanceFactor={9} style={{ pointerEvents: 'none' }}>
        <div className={`part-label${active ? ' part-label--active' : ''}`}>
          {part.name}
          {part.material && (
            <span className="part-label__material">{part.material}</span>
          )}
        </div>
      </Html>
    </group>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface CarModelProps {
  carId: string;
  accent?: string;
  disableExplode?: boolean;
}

const FERRARI_GLB =
  'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/ferrari.glb';

useGLTF.preload(FERRARI_GLB);

const CarModel = ({ carId, accent = '#D8FF3D', disableExplode = false }: CarModelProps) => {
  const car = getCar(carId);
  const override = modelOverride(carId);
  const modelUrl = override?.url ?? car?.modelUrl ?? FERRARI_GLB;
  const { scene } = useGLTF(modelUrl);
  const { explodePath, pushExplodePath, showLabels } = useAppStore();

  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [tooltipPos, setTooltipPos] = useState<[number, number, number]>([0, 2, 0]);

  const topExplodedId = !disableExplode && explodePath.length > 0 ? explodePath[0] : null;
  const deepFocusId =
    !disableExplode && explodePath.length > 1 ? explodePath[explodePath.length - 1] : null;

  // Real mechanical model shown in place of the pulled-out placeholder chunk
  const topPart = topExplodedId && car ? car.parts.find((p) => p.id === topExplodedId) : null;
  const componentUrl = componentUrlFor(topPart?.name);

  // ── Build part groups ──────────────────────────────────────────────────────
  const partGroups = useMemo(() => {
    if (!car) return [];

    const clone = scene.clone(true);

    // Apply car-specific paint colour to body mesh(es). Curated real models
    // keep their own paint unless the manifest opts back in.
    const repaint = !override || override.keepPaint === true;
    const paintHex = CAR_PAINT[carId] ?? '#CC0000';
    const paintColor = new THREE.Color(paintHex);
    if (repaint) clone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const n = mesh.name.toLowerCase();
      const isBodyMesh = n === 'body' || n.includes('body') || n.includes('hood') ||
                         n.includes('door') || n.includes('fender') || n.includes('bumper');
      if (isBodyMesh) {
        mesh.material = new THREE.MeshPhysicalMaterial({
          color: paintColor,
          metalness: 0.6,
          roughness: 0.22,
          clearcoat: 1.0,
          clearcoatRoughness: 0.06,
          envMapIntensity: 1.3,
        });
      }
    });

    // Normalize size to 4 units
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z);
    const sc = maxDim > 0 ? 4 / maxDim : 1;
    clone.scale.multiplyScalar(sc);

    // Re-center & seat on floor
    box.setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    clone.position.set(-center.x, -box.min.y, -center.z);
    clone.updateWorldMatrix(true, true);

    // Collect meshes; upgrade materials to MeshPhysicalMaterial for clearcoat
    const allMeshes: THREE.Mesh[] = [];
    clone.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        const wasArray = Array.isArray(mesh.material);
        const mats = wasArray
          ? (mesh.material as THREE.Material[])
          : [mesh.material as THREE.Material];

        // Manual property transfer: MeshPhysicalMaterial.copy() crashes when the
        // source is a plain standard/basic material (missing clearcoatNormalScale).
        const converted = mats.map((m) => {
          const src = m as THREE.MeshStandardMaterial;
          const phys = new THREE.MeshPhysicalMaterial({
            transparent: true,
            clearcoat: 0.55,
            clearcoatRoughness: 0.12,
          });
          // Preserve source translucency (glass, lights) and remember it as the
          // baseline so the explode fade scales it rather than overwriting it.
          phys.opacity = src.opacity ?? 1;
          phys.depthWrite = src.depthWrite ?? true;
          phys.userData.baseOpacity = phys.opacity;
          if (src.color) phys.color.copy(src.color);
          phys.map = src.map ?? null;
          phys.normalMap = src.normalMap ?? null;
          phys.roughnessMap = src.roughnessMap ?? null;
          phys.metalnessMap = src.metalnessMap ?? null;
          phys.aoMap = src.aoMap ?? null;
          phys.emissiveMap = src.emissiveMap ?? null;
          if (src.emissive) phys.emissive.copy(src.emissive);
          phys.emissiveIntensity = src.emissiveIntensity ?? 1;
          phys.metalness = Math.max(src.metalness ?? 0.2, 0.12);
          phys.roughness = Math.min(src.roughness ?? 0.5, 0.6);
          phys.envMapIntensity = src.envMapIntensity ?? 1;
          phys.side = src.side ?? THREE.FrontSide;
          phys.vertexColors = src.vertexColors ?? false;
          return phys;
        });
        // A material array without geometry.groups draws nothing, so only
        // meshes that already had an array keep one.
        mesh.material = wasArray ? converted : converted[0];
        allMeshes.push(mesh);
      }
    });

    return car.parts.map((part, partIndex) => {
      const group = new THREE.Group();
      group.name = `part-${part.id}`;

      let assigned: THREE.Mesh[] = [];
      if (part.meshNames?.length) {
        assigned = allMeshes.filter((m) => part.meshNames!.includes(m.name));
        if (!assigned.length) {
          console.warn(`[AutoVerse] No meshes matched for part "${part.name}" - falling back to round-robin`);
        }
      }
      if (!assigned.length) {
        assigned = allMeshes.filter((_, i) => i % car.parts.length === partIndex);
      }

      assigned.forEach((mesh) => {
        const wp = new THREE.Vector3();
        const wq = new THREE.Quaternion();
        const ws = new THREE.Vector3();
        mesh.getWorldPosition(wp);
        mesh.getWorldQuaternion(wq);
        mesh.getWorldScale(ws);
        mesh.parent?.remove(mesh);
        mesh.position.copy(wp);
        mesh.quaternion.copy(wq);
        mesh.scale.copy(ws);
        group.add(mesh);
        mesh.userData.partId = part.id;
      });

      return { group, partId: part.id };
    });
  }, [scene, car, carId]);

  // Dispose on unmount / car change
  useEffect(() => {
    return () => {
      partGroups.forEach(({ group }) => {
        group.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            const mats = Array.isArray(m.material)
              ? (m.material as THREE.Material[])
              : [m.material as THREE.Material];
            mats.forEach((mat) => mat.dispose());
            m.geometry.dispose();
          }
        });
      });
    };
  }, [partGroups]);

  // Entrance: rise onto the turntable. Clock-based easing so the car always
  // reaches its resting pose regardless of frame cadence.
  const rootRef = useRef<THREE.Group>(null);
  const introStart = useRef<number | null>(null);

  const _targetPos = useRef(new THREE.Vector3());
  const _targetScale = useRef(new THREE.Vector3());

  // ── Per-frame animation ────────────────────────────────────────────────────
  useFrame(({ clock }, delta) => {
    if (rootRef.current) {
      if (introStart.current === null) introStart.current = clock.elapsedTime;
      const t = Math.min((clock.elapsedTime - introStart.current) / 1.5, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      rootRef.current.position.y = -3.5 * (1 - eased);
    }

    // Clamp so a long frame gap cannot overshoot the target
    const k = Math.min(1, delta * 4.5);

    partGroups.forEach(({ group, partId }) => {
      const isTopExploded = partId === topExplodedId;
      const hasExplode = topExplodedId !== null;

      // When a real component model stands in, the placeholder chunk fades too
      const targetOpacity = hasExplode ? (isTopExploded && !componentUrl ? 1 : 0.04) : 1;

      _targetPos.current.set(0, isTopExploded ? 0.3 : 0, isTopExploded ? 2.4 : 0);
      const ts = isTopExploded ? 1.45 : 1;
      _targetScale.current.set(ts, ts, ts);

      group.position.lerp(_targetPos.current, k);
      group.scale.lerp(_targetScale.current, k);

      group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mats = Array.isArray((child as THREE.Mesh).material)
            ? ((child as THREE.Mesh).material as THREE.MeshPhysicalMaterial[])
            : [((child as THREE.Mesh).material as THREE.MeshPhysicalMaterial)];
          mats.forEach((mat) => {
            const base = (mat.userData.baseOpacity as number | undefined) ?? 1;
            mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity * base, k);
          });
        }
      });
    });
  });

  if (!car) return null;

  // Sub-part data
  const focusedPart = topExplodedId
    ? findPart(car.parts, explodePath[explodePath.length - 1])
    : null;
  const subParts = focusedPart?.children ?? [];
  const subPositions = ringPositions(subParts.length, 2.2, 2.4);

  const deepPart = deepFocusId ? findPart(car.parts, deepFocusId) : null;
  const deepSubs = deepPart?.children ?? [];
  const deepPositions = ringPositions(deepSubs.length, 1.4, 2.4);

  const hoveredPartName = hoveredPartId
    ? car.parts.find((p) => p.id === hoveredPartId)?.name ?? null
    : null;

  return (
    <group ref={rootRef} position-y={-3.5} rotation-y={override?.rotationY ?? 0}>
      {/* Mesh groups per part */}
      {partGroups.map(({ group, partId }) => (
        <group
          key={partId}
          onClick={(e: ThreeEvent<MouseEvent>) => {
            if (disableExplode) return;
            e.stopPropagation();
            if (!topExplodedId) pushExplodePath(partId);
          }}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            if (disableExplode || topExplodedId) return;
            e.stopPropagation();
            setHoveredPartId(partId);
            setTooltipPos([e.point.x, e.point.y + 0.45, e.point.z]);
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            if (disableExplode) return;
            setHoveredPartId(null);
            document.body.style.cursor = '';
          }}
        >
          <primitive object={group} dispose={null} />
        </group>
      ))}

      {/* Real mechanical model at the teardown position */}
      {topExplodedId && componentUrl && (
        <Suspense fallback={null}>
          <ComponentModel url={componentUrl} accent={accent} />
        </Suspense>
      )}

      {/* Hover tooltip */}
      {hoveredPartName && !topExplodedId && (
        <Html position={tooltipPos} distanceFactor={8} style={{ pointerEvents: 'none' }}>
          <div className="hover-tooltip">
            {hoveredPartName}
            <span className="hover-tooltip__sub">Click to tear down</span>
          </div>
        </Html>
      )}

      {/* Level-1 sub-part fan-out */}
      {topExplodedId && showLabels &&
        subParts.map((sp, i) => (
          <SubPartNode
            key={sp.id}
            part={sp}
            position={subPositions[i]}
            isSelected={deepFocusId === sp.id}
            accent={accent}
            onClick={() => pushExplodePath(sp.id)}
          />
        ))}

      {/* Level-2 sub-sub-part ring */}
      {deepFocusId && showLabels &&
        deepSubs.map((dsp, i) => (
          <SubPartNode
            key={dsp.id}
            part={dsp}
            position={deepPositions[i]}
            isSelected={false}
            accent={accent}
            onClick={() => {}}
          />
        ))}
    </group>
  );
};

export default CarModel;
