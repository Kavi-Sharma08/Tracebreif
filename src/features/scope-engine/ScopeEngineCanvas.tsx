import { useEffect, useMemo, useRef, useState } from 'react';
import { Html, Line } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ScopeEngineChapter, ScopeNodeItem } from './types';

interface ScopeEngineCanvasProps {
  chapter: ScopeEngineChapter;
  nodes: ReadonlyArray<ScopeNodeItem>;
  selectedId: string | null;
  onSelectNode: (node: ScopeNodeItem) => void;
  isVisible: boolean;
  isMobile: boolean;
  reducedMotion: boolean;
  onContextLost: () => void;
}

const STATUS_COLOR: Record<ScopeNodeItem['status'], string> = {
  Confirmed: '#2dd4bf',
  Unclear: '#f59e0b',
  Missing: '#fb7185',
};

function getChapterNodePosition(
  node: ScopeNodeItem,
  index: number,
  chapter: ScopeEngineChapter,
): [number, number, number] {
  const [bx, by, bz] = node.position;
  switch (chapter) {
    case 'request':
      return [bx * 1.28, by * 1.25 + (index % 2 === 0 ? 0.22 : -0.22), bz * 1.3];
    case 'evidence':
      return [bx * 1.02, by * 1.02, bz];
    case 'decisions': {
      const groupX =
        node.status === 'Confirmed' ? -1.15 : node.status === 'Unclear' ? 1.15 : 0;
      const groupY = node.status === 'Missing' ? 1.15 : (index % 2 === 0 ? 0.35 : -0.45);
      return [groupX, groupY, bz * 0.6];
    }
    case 'blueprint':
      return [bx * 0.88, by * 0.82, bz * 0.45];
    case 'approval':
      return [bx * 0.92, by * 0.9, bz * 0.35];
  }
}

function BlueprintCore({
  chapter,
  reducedMotion,
}: {
  chapter: ScopeEngineChapter;
  reducedMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const targetSpread = chapter === 'request' ? 0.28 : chapter === 'blueprint' || chapter === 'approval' ? 0.08 : 0.16;

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = Math.sin(t * 0.8) * 0.05;
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      chapter === 'request' ? -0.06 : 0,
      Math.min(1, delta * 3),
    );
  });

  return (
    <group ref={groupRef}>
      {/* Matte base sheet */}
      <mesh position={[0, 0, -targetSpread]}>
        <boxGeometry args={[1.65, 1.15, 0.03]} />
        <meshStandardMaterial color="#111c3a" roughness={0.7} metalness={0.15} />
      </mesh>

      {/* Mid technical sheet */}
      <mesh position={[0.04, -0.03, 0]}>
        <boxGeometry args={[1.62, 1.12, 0.025]} />
        <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.25} />
      </mesh>

      {/* Translucent glass-like top sheet */}
      <mesh position={[0, 0, targetSpread]}>
        <boxGeometry args={[1.68, 1.18, 0.02]} />
        <meshPhysicalMaterial
          color="#0b132b"
          transparent
          opacity={0.78}
          roughness={0.25}
          metalness={0.1}
        />
      </mesh>

      {/* Technical accent bars on blueprint */}
      <mesh position={[-0.18, 0.28, targetSpread + 0.02]}>
        <boxGeometry args={[0.92, 0.045, 0.01]} />
        <meshStandardMaterial
          color="#2dd4bf"
          emissive="#2dd4bf"
          emissiveIntensity={0.65}
        />
      </mesh>
      <mesh position={[-0.28, 0.08, targetSpread + 0.02]}>
        <boxGeometry args={[0.72, 0.035, 0.01]} />
        <meshStandardMaterial color="#faf8f5" opacity={0.65} transparent />
      </mesh>
      <mesh position={[-0.12, -0.12, targetSpread + 0.02]}>
        <boxGeometry args={[1.02, 0.035, 0.01]} />
        <meshStandardMaterial color="#faf8f5" opacity={0.35} transparent />
      </mesh>

      {/* Architectural grid & technical crosshairs */}
      <Line
        points={[
          [-0.95, 0, targetSpread + 0.015],
          [0.95, 0, targetSpread + 0.015],
        ]}
        color="#2dd4bf"
        lineWidth={0.5}
        transparent
        opacity={0.22}
      />
      <Line
        points={[
          [0, -0.68, targetSpread + 0.015],
          [0, 0.68, targetSpread + 0.015],
        ]}
        color="#2dd4bf"
        lineWidth={0.5}
        transparent
        opacity={0.22}
      />
    </group>
  );
}

function DecisionNode({
  node,
  index,
  chapter,
  isSelected,
  onSelect,
  reducedMotion,
}: {
  node: ScopeNodeItem;
  index: number;
  chapter: ScopeEngineChapter;
  isSelected: boolean;
  onSelect: (node: ScopeNodeItem) => void;
  reducedMotion: boolean;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const targetPos = useMemo(
    () => getChapterNodePosition(node, index, chapter),
    [node, index, chapter],
  );
  const color = node.excluded ? '#64748b' : STATUS_COLOR[node.status];
  const isMissing = node.status === 'Missing';

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    const t = state.clock.elapsedTime;
    const bob = reducedMotion ? 0 : Math.sin(t * 1.1 + index * 1.3) * 0.05;
    meshRef.current.position.x = THREE.MathUtils.lerp(
      meshRef.current.position.x,
      targetPos[0],
      Math.min(1, delta * 4),
    );
    meshRef.current.position.y = THREE.MathUtils.lerp(
      meshRef.current.position.y,
      targetPos[1] + bob,
      Math.min(1, delta * 4),
    );
    meshRef.current.position.z = THREE.MathUtils.lerp(
      meshRef.current.position.z,
      targetPos[2],
      Math.min(1, delta * 4),
    );

    const targetScale = hovered || isSelected ? 1.32 : 1;
    meshRef.current.scale.setScalar(
      THREE.MathUtils.lerp(meshRef.current.scale.x, targetScale, Math.min(1, delta * 8)),
    );
  });

  const showLine = chapter !== 'request' || hovered || isSelected;

  return (
    <group>
      {showLine && (
        <Line
          points={[
            [0, 0, 0],
            targetPos,
          ]}
          color={color}
          lineWidth={hovered || isSelected ? 1.8 : 0.9}
          transparent
          opacity={hovered || isSelected ? 0.85 : 0.32}
        />
      )}

      <mesh
        ref={meshRef}
        position={targetPos}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(node);
        }}
      >
        {isMissing ? (
          <octahedronGeometry args={[0.13, 0]} />
        ) : (
          <sphereGeometry args={[0.115, 20, 20]} />
        )}
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered || isSelected ? 1.1 : 0.45}
          wireframe={isMissing}
          roughness={0.3}
          metalness={0.2}
        />

        {(hovered || isSelected) && (
          <Html
            distanceFactor={6}
            position={[0, 0.24, 0]}
            center
            style={{ pointerEvents: 'none' }}
          >
            <div className="whitespace-nowrap rounded border border-white/20 bg-midnight/95 px-2.5 py-1 font-mono text-[11px] text-surface shadow-lg">
              <span
                className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: color }}
              />
              {node.label}
            </div>
          </Html>
        )}
      </mesh>
    </group>
  );
}

function AmbientParticles({ count }: { count: number }) {
  const geometry = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const radius = 1.6 + (i % 5) * 0.28;
      arr[i * 3] = Math.cos(angle) * radius;
      arr[i * 3 + 1] = ((i % 7) - 3) * 0.38;
      arr[i * 3 + 2] = Math.sin(angle) * radius * 0.6;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    return geo;
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <points geometry={geometry}>
      <pointsMaterial
        color="#2dd4bf"
        size={0.03}
        transparent
        opacity={0.45}
        sizeAttenuation
      />
    </points>
  );
}

function ScopeSceneContent({
  chapter,
  nodes,
  selectedId,
  onSelectNode,
  isMobile,
  reducedMotion,
}: Omit<ScopeEngineCanvasProps, 'isVisible' | 'onContextLost'>) {
  const rigRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!rigRef.current || reducedMotion) return;
    const targetRotY = state.pointer.x * 0.22 + state.clock.elapsedTime * 0.06;
    const targetRotX = -state.pointer.y * 0.14;
    rigRef.current.rotation.y = THREE.MathUtils.lerp(
      rigRef.current.rotation.y,
      targetRotY,
      Math.min(1, delta * 2.5),
    );
    rigRef.current.rotation.x = THREE.MathUtils.lerp(
      rigRef.current.rotation.x,
      targetRotX,
      Math.min(1, delta * 2.5),
    );
  });

  return (
    <>
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 5, 4]} intensity={1.1} color="#faf8f5" />
      <pointLight position={[-3, -2, 3]} intensity={0.6} color="#2dd4bf" />

      <group ref={rigRef}>
        <BlueprintCore chapter={chapter} reducedMotion={reducedMotion} />

        {/* Orbital technical rings */}
        <mesh rotation={[Math.PI / 2.4, 0.2, 0]}>
          <torusGeometry args={[1.62, 0.008, 8, 72]} />
          <meshBasicMaterial color="#2dd4bf" transparent opacity={0.28} />
        </mesh>
        {!isMobile && (
          <mesh rotation={[-Math.PI / 3, 0.4, 0.2]}>
            <torusGeometry args={[1.92, 0.006, 8, 72]} />
            <meshBasicMaterial color="#faf8f5" transparent opacity={0.14} />
          </mesh>
        )}

        {nodes.map((node, index) => (
          <DecisionNode
            key={node.id}
            node={node}
            index={index}
            chapter={chapter}
            isSelected={selectedId === node.id}
            onSelect={onSelectNode}
            reducedMotion={reducedMotion}
          />
        ))}

        <AmbientParticles count={isMobile ? 16 : 36} />
      </group>
    </>
  );
}

export function ScopeEngineCanvas({
  chapter,
  nodes,
  selectedId,
  onSelectNode,
  isVisible,
  isMobile,
  reducedMotion,
  onContextLost,
}: ScopeEngineCanvasProps) {
  const cleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      cleanupRef.current?.();
      document.body.style.cursor = 'auto';
    };
  }, []);

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.5]}
      camera={{ position: [0, 0.15, 4.35], fov: 42 }}
      frameloop={isVisible && !reducedMotion ? 'always' : 'demand'}
      gl={{ antialias: !isMobile, powerPreference: 'high-performance' }}
      onCreated={({ gl }) => {
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };
        gl.domElement.addEventListener('webglcontextlost', handleLost, false);
        cleanupRef.current = () => {
          gl.domElement.removeEventListener('webglcontextlost', handleLost, false);
        };
      }}
      aria-hidden="true"
    >
      <ScopeSceneContent
        chapter={chapter}
        nodes={nodes}
        selectedId={selectedId}
        onSelectNode={onSelectNode}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
    </Canvas>
  );
}
