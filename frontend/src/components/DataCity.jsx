import React, { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Html, Environment, Stars } from '@react-three/drei';

// A single "Building" representing one data point
const DataBuilding = ({ position, height, color, label, value, onClick }) => {
  const mesh = useRef();
  const [hovered, setHover] = useState(false);

  // Animation: Gentle pulse on hover
  useFrame((state) => {
    if (hovered) {
      mesh.current.scale.x = 1.1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
      mesh.current.scale.z = 1.1 + Math.sin(state.clock.elapsedTime * 2) * 0.05;
    } else {
      mesh.current.scale.x = 1;
      mesh.current.scale.z = 1;
    }
  });

  return (
    <group position={position}>
      {/* The Building Block */}
      <mesh
        ref={mesh}
        position={[0, height / 2, 0]}
        onPointerOver={(e) => { e.stopPropagation(); setHover(true); }}
        onPointerOut={() => setHover(false)}
        onClick={(e) => { e.stopPropagation(); onClick(); }}
      >
        <boxGeometry args={[0.8, height, 0.8]} />
        <meshStandardMaterial
          color={hovered ? "#ffff00" : color}
          emissive={hovered ? "#ff0000" : color}
          emissiveIntensity={hovered ? 2 : 0.5}
          roughness={0.2}
          metalness={0.8}
        />
      </mesh>

      {/* Floating Tooltip (Visible on Hover) */}
      {hovered && (
        <Html position={[0, height + 0.5, 0]} center distanceFactor={10}>
          <div className="bg-black/80 text-cyan-400 p-2 rounded border border-cyan-500 text-xs font-mono whitespace-nowrap backdrop-blur-md shadow-[0_0_10px_rgba(0,255,255,0.5)]">
            <strong>{label}</strong><br />
            <span className="text-white">${value}</span>
          </div>
        </Html>
      )}

      {/* Base Glow Ring */}
      <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.5, 0.7, 32]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} />
      </mesh>
    </group>
  );
};

const DataCity = ({ data }) => {
  if (!data || data.length === 0) return null;

  // 1. Normalize Logic
  const values = data.map(d => parseFloat(Object.values(d).find(v => typeof v === 'number') || 0));
  const maxVal = Math.max(...values) || 1;

  // 2. Grid Logic
  const gridSize = Math.ceil(Math.sqrt(data.length)); // Make a square grid
  const gap = 1.5; // Spacing between buildings

  // Center the grid
  const offsetX = (gridSize * gap) / 2 - gap / 2;
  const offsetZ = (gridSize * gap) / 2 - gap / 2;

  // Colors Palette (Neon Cyberpunk)
  const colors = ["#ef4444", "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899", "#06b6d4"];

  return (
    <div className="h-[500px] w-full bg-slate-950 rounded-2xl border border-gray-800 overflow-hidden relative shadow-2xl">

      {/* Overlay Title */}
      <div className="absolute top-4 left-4 z-10 pointer-events-none">
        <h3 className="text-cyan-400 text-sm font-bold tracking-[0.2em] uppercase drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">
          // 3D_DATA_MATRIX_LOADED
        </h3>
      </div>

      <Canvas shadows camera={{ position: [10, 10, 10], fov: 45 }}>
        <fog attach="fog" args={['#020617', 5, 30]} />

        {/* Lights */}
        <ambientLight intensity={0.2} />
        <pointLight position={[10, 10, 10]} intensity={1.5} color="#00ffff" />
        <pointLight position={[-10, 5, -10]} intensity={1} color="#ff00ff" />

        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <Environment preset="night" />
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2.2} // Prevents going below ground
          autoRotate
          autoRotateSpeed={0.5}
        />

        <group position={[0, -1, 0]}>
          {data.map((row, i) => {
            const label = Object.values(row).find(v => typeof v === 'string') || `Item ${i}`;
            const value = parseFloat(Object.values(row).find(v => typeof v === 'number') || 0);

            // Normalize Height: Max Value = 10 units high
            const height = (value / maxVal) * 10;

            // Grid Position
            const rowIdx = Math.floor(i / gridSize);
            const colIdx = i % gridSize;
            const xPos = colIdx * gap - offsetX;
            const zPos = rowIdx * gap - offsetZ;

            return (
              <DataBuilding
                key={i}
                position={[xPos, 0, zPos]}
                height={Math.max(0.1, height)} // Min height 0.1 
                color={colors[i % colors.length]}
                label={label}
                value={value}
                onClick={() => console.log("🏗️ Building Data:", row)}
              />
            );
          })}

          {/* Cyberpunk Grid Floor */}
          <gridHelper args={[40, 40, "#1e293b", "#0f172a"]} position={[0, 0, 0]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
            <planeGeometry args={[40, 40]} />
            <meshBasicMaterial color="#020617" />
          </mesh>
        </group>
      </Canvas>
    </div>
  );
};

export default DataCity;