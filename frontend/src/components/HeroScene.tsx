'use client';

import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei';
import { HeroModel } from './HeroModel';

export function HeroScene() {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none" aria-hidden="true">
            <Canvas camera={{ position: [0, 0, 5], fov: 15 }} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: 'high-performance' }}>
                <ambientLight intensity={1} />

                <directionalLight
                    position={[5, 5, 5]}
                    intensity={2}
                />

                <HeroModel />

                <Environment preset="city" />
            </Canvas>
        </div>
    );
}

export default HeroScene;
