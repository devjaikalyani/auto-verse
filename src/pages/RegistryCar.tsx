import React, { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGLTF } from '@react-three/drei';
import { ArrowLeft, ArrowRight, FileQuestion, Wrench } from 'lucide-react';
import * as THREE from 'three';
import { slugify, registryAccent, registryPaint } from '../lib/slug';
import { allCars } from '../lib/catalog';
import GarageStage from '../components/3d/GarageStage';
import StageBoundary from '../components/3d/StageBoundary';
import { loadModels } from './Registry';

const PLACEHOLDER_GLB =
  'https://raw.githubusercontent.com/mrdoob/three.js/master/examples/models/gltf/ferrari.glb';

/** Placeholder silhouette painted in the record's deterministic colour. */
const RegistryModel: React.FC<{ paint: string }> = ({ paint }) => {
  const { scene } = useGLTF(PLACEHOLDER_GLB);

  const model = useMemo(() => {
    const clone = scene.clone(true);
    const paintColor = new THREE.Color(paint);
    clone.traverse((child) => {
      if (!(child as THREE.Mesh).isMesh) return;
      const mesh = child as THREE.Mesh;
      const n = mesh.name.toLowerCase();
      if (n.includes('body') || n.includes('hood') || n.includes('door') ||
          n.includes('fender') || n.includes('bumper')) {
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
    const box = new THREE.Box3().setFromObject(clone);
    const size = box.getSize(new THREE.Vector3());
    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    clone.scale.multiplyScalar(4 / maxDim);
    box.setFromObject(clone);
    const center = box.getCenter(new THREE.Vector3());
    clone.position.set(-center.x, -box.min.y, -center.z);
    return clone;
  }, [scene, paint]);

  return <primitive object={model} />;
};

const RegistryCar: React.FC = () => {
  const { makeSlug = '', modelSlug = '' } = useParams();
  const [makeName, setMakeName] = useState<string | null>(null);
  const [modelName, setModelName] = useState<string | null>(null);

  const seed = `${makeSlug}/${modelSlug}`;
  const accent = registryAccent(seed);
  const paint = registryPaint(seed);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const makes: { name: string; slug: string }[] = await (await fetch('/registry/makes.json')).json();
        const make = makes.find(m => m.slug === makeSlug);
        if (alive) setMakeName(make?.name ?? makeSlug.replace(/-/g, ' '));
        const models = await loadModels(makeSlug);
        const model = models.find(m => slugify(m) === modelSlug);
        if (alive) setModelName(model ?? modelSlug.replace(/-/g, ' '));
      } catch {
        if (alive) {
          setMakeName(makeSlug.replace(/-/g, ' '));
          setModelName(modelSlug.replace(/-/g, ' '));
        }
      }
    })();
    return () => { alive = false; };
  }, [makeSlug, modelSlug]);

  useEffect(() => {
    if (makeName && modelName) document.title = `${makeName} ${modelName} - AutoVerse Registry`;
  }, [makeName, modelName]);

  // A curated fleet car for the same machine, if one exists
  const curated = useMemo(() => {
    const mk = (makeName ?? '').toLowerCase();
    const md = (modelName ?? '').toLowerCase();
    return allCars().find(c => {
      if (c.brand.toLowerCase() !== mk && !mk.includes(c.brand.toLowerCase())) return false;
      const n = c.name.toLowerCase();
      return n.includes(md) || md.includes(n) || md.split(/\s+/).some(t => t.length > 2 && n.includes(t));
    });
  }, [makeName, modelName]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="fixed inset-0 overflow-hidden"
      style={{ '--car-accent': accent } as React.CSSProperties}
    >
      <StageBoundary>
        <GarageStage accent={accent} autoRotate rotateSpeed={0.5}>
          <RegistryModel paint={paint} />
        </GarageStage>
      </StageBoundary>

      {/* Top HUD */}
      <div className="absolute top-16 inset-x-0 z-30 pointer-events-none">
        <div className="flex items-center justify-between px-4 md:px-6 pt-4">
          <Link
            to="/registry"
            className="pointer-events-auto flex items-center gap-2 px-3 py-2.5 border border-[color:var(--line-strong)] bg-carbon-950/60 backdrop-blur-md text-[color:var(--text-lo)] hover:text-paper hover:border-paper/40 transition-all font-mono text-[10px] uppercase tracking-[0.2em]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Registry
          </Link>
          <span
            className="font-mono text-[9px] font-semibold uppercase tracking-[0.2em] px-2.5 py-1 border backdrop-blur-md bg-carbon-950/60"
            style={{ color: accent, borderColor: accent }}
          >
            Registry record
          </span>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="absolute bottom-0 inset-x-0 z-30 pointer-events-none">
        <div className="bg-gradient-to-t from-carbon-950 via-carbon-950/70 to-transparent px-4 md:px-6 pb-6 pt-16 flex flex-col md:flex-row md:items-end gap-5">
          <div className="pointer-events-auto min-w-0">
            <p className="font-mono text-[10px] uppercase tracking-[0.38em] text-[color:var(--text-lo)] mb-1 capitalize">
              {makeName ?? '...'}
            </p>
            <h1 className="display-type text-[clamp(1.7rem,4vw,3.1rem)] text-paper leading-none capitalize">
              {modelName ?? '...'}
            </h1>
          </div>

          <div className="flex-1" />

          <div className="pointer-events-auto max-w-md panel bg-carbon-950/70 backdrop-blur-md p-4">
            {curated ? (
              <>
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-volt mb-2">
                  <Wrench className="w-3.5 h-3.5" /> Full garage available
                </p>
                <p className="text-xs text-[color:var(--text-lo)] leading-relaxed mb-3">
                  This machine has the complete AutoVerse treatment: real 3D,
                  verified telemetry, and a component teardown.
                </p>
                <Link
                  to={`/car/${curated.id}`}
                  className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-volt w-fit hover:gap-3 transition-all"
                >
                  Enter the garage <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            ) : (
              <>
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[color:var(--text-lo)] mb-2">
                  <FileQuestion className="w-3.5 h-3.5" /> Awaiting garage treatment
                </p>
                <p className="text-xs text-[color:var(--text-lo)] leading-relaxed">
                  On record, silhouette only. Verified specs, a real scan, and
                  the component teardown arrive when this machine is promoted
                  to the <Link to="/" className="text-volt hover:underline">fleet</Link>.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default RegistryCar;
