import { Component, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import InnovationCoreFallback from './InnovationCoreFallback';

function isWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <InnovationCoreFallback />;
    }
    return this.props.children;
  }
}

function TechCoreMesh() {
  const groupRef = useRef(null);
  const outerLatticeRef = useRef(null);
  const innerCoreRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);

  const nodePositions = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.75, 1);
    const posAttr = geo.attributes.position;
    const unique = [];
    const seen = new Set();
    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      const key = `${x.toFixed(2)},${y.toFixed(2)},${z.toFixed(2)}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push([x, y, z]);
      }
    }
    geo.dispose();
    return unique;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const targetX = state.pointer.y * 0.28;
    const targetY = state.pointer.x * 0.4;

    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, 0.05);
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetY + t * 0.12, 0.05);
    }
    if (outerLatticeRef.current) {
      outerLatticeRef.current.rotation.y += delta * 0.14;
      outerLatticeRef.current.rotation.z -= delta * 0.08;
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * 0.35;
      innerCoreRef.current.rotation.x += delta * 0.22;
      const pulse = 1 + Math.sin(t * 1.8) * 0.04;
      innerCoreRef.current.scale.setScalar(pulse);
    }
    if (ringARef.current) {
      ringARef.current.rotation.z += delta * 0.24;
    }
    if (ringBRef.current) {
      ringBRef.current.rotation.z -= delta * 0.18;
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.25} floatIntensity={0.45}>
      <group ref={groupRef}>
        {/* Inner glowing energy core */}
        <mesh ref={innerCoreRef}>
          <octahedronGeometry args={[0.88, 1]} />
          <meshStandardMaterial
            color="#4285FF"
            emissive="#5B6EFF"
            emissiveIntensity={1.1}
            roughness={0.18}
            metalness={0.85}
          />
        </mesh>

        {/* Translucent geometric shell */}
        <mesh>
          <icosahedronGeometry args={[1.32, 0]} />
          <meshPhysicalMaterial
            color="#8B5CF6"
            emissive="#4285FF"
            emissiveIntensity={0.22}
            roughness={0.12}
            metalness={0.25}
            transparent
            opacity={0.26}
            wireframe={false}
          />
        </mesh>

        {/* Outer geodesic wireframe lattice + glowing vertex nodes */}
        <group ref={outerLatticeRef}>
          <mesh>
            <icosahedronGeometry args={[1.75, 1]} />
            <meshBasicMaterial color="#4285FF" wireframe transparent opacity={0.34} />
          </mesh>
          {nodePositions.map((pos, idx) => (
            <mesh key={idx} position={pos}>
              <sphereGeometry args={[0.04, 10, 10]} />
              <meshBasicMaterial color={idx % 2 === 0 ? '#60A5FA' : '#A78BFA'} />
            </mesh>
          ))}
        </group>

        {/* Orbital rings */}
        <mesh ref={ringARef} rotation={[Math.PI / 2.4, 0.35, 0]}>
          <torusGeometry args={[2.25, 0.016, 16, 100]} />
          <meshBasicMaterial color="#4285FF" transparent opacity={0.55} />
        </mesh>

        <mesh ref={ringBRef} rotation={[-Math.PI / 3, -0.45, 0]}>
          <torusGeometry args={[2.55, 0.014, 16, 100]} />
          <meshBasicMaterial color="#8B5CF6" transparent opacity={0.45} />
        </mesh>

        {/* Ambient floating particles */}
        <Sparkles count={65} scale={5.5} size={2.2} speed={0.35} opacity={0.65} color="#7BB0FF" />
      </group>
    </Float>
  );
}

export default function InnovationCoreCanvas() {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !isWebGLAvailable()) {
    return <InnovationCoreFallback />;
  }

  return (
    <WebGLErrorBoundary>
      <Canvas
        camera={{ position: [0, 0, 6.2], fov: 44 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ width: '100%', height: '100%' }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[5, 5, 5]} intensity={2.2} color="#4285FF" />
        <pointLight position={[-5, -4, 3]} intensity={1.8} color="#8B5CF6" />
        <directionalLight position={[0, 4, 4]} intensity={0.9} color="#FFFFFF" />
        <TechCoreMesh />
      </Canvas>
    </WebGLErrorBoundary>
  );
}
