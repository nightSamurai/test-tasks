'use client';

import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { Group, MathUtils } from 'three';
import gsap from 'gsap';

export function HeroModel() {
    const groupRef = useRef<Group>(null);
    const { scene } = useGLTF('/models/hero.glb');

    const scrollRotation = useRef(0);
    const introFinished = useRef(false);

    useEffect(() => {
        const model = groupRef.current;

        if (!model) {
            return;
        }

        const finalRotationX = 0.2;
        const finalRotationY = -0.7;
        const finalRotationZ = 0.1;
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        model.position.set(.5, -.25, -20);

        model.rotation.set(
            finalRotationX,
            finalRotationY - Math.PI * 2.5,
            0,
        );

        model.scale.setScalar(0.05);

        if (reducedMotion) {
            model.position.set(.5, -.25, 0);
            model.rotation.set(finalRotationX, 0.55, finalRotationZ);
            model.scale.setScalar(1.75);
            introFinished.current = true;
            return;
        }

        const timeline = gsap.timeline({
            onComplete: () => {
                introFinished.current = true;
            },
        });

        timeline.to(
            model.position,
            {
                z: 0,
                duration: 2.4,
                ease: 'power4.out',
            },
            0,
        );

        timeline.to(
            model.scale,
            {
                x: 1.75,
                y: 1.75,
                z: 1.75,
                duration: 2.4,
                ease: 'power4.out',
            },
            0,
        );

        timeline.to(
            model.rotation,
            {
                x: finalRotationX,
                y: 0.55,
                z: 0,
                duration: 2.8,
                ease: 'power3.out',
            },
            0,
        );

        const handleScroll = () => {
            scrollRotation.current =
                0.55 + window.scrollY * 0.002;
        };

        window.addEventListener('scroll', handleScroll);

        return () => {
            timeline.kill();
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    useFrame(() => {
        const model = groupRef.current;

        if (!model || !introFinished.current) {
            return;
        }

        model.rotation.y = MathUtils.lerp(
            model.rotation.y,
            scrollRotation.current,
            0.08,
        );
    });

    return (
        <group ref={groupRef}>
            <primitive object={scene} />
        </group>
    );
}

useGLTF.preload('/models/hero.glb');
