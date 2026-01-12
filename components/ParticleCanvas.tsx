
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ParticleState } from '../types';
import { generatePoints } from '../utils/geometry';

interface ParticleCanvasProps {
  state: ParticleState;
}

const ParticleCanvas: React.FC<ParticleCanvasProps> = ({ state }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const pointsRef = useRef<THREE.Points | null>(null);
  const targetPositionsRef = useRef<Float32Array | null>(null);
  const currentTensionRef = useRef(1.0);

  useEffect(() => {
    if (!containerRef.current) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Particles Initial
    const initialPoints = generatePoints(state.template);
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(initialPoints.length * 3);
    const velocities = new Float32Array(initialPoints.length * 3);
    
    initialPoints.forEach((p, i) => {
      positions[i * 3] = p.x;
      positions[i * 3 + 1] = p.y;
      positions[i * 3 + 2] = p.z;
    });

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const material = new THREE.PointsMaterial({
      color: state.color,
      size: 0.05,
      transparent: true,
      blending: THREE.AdditiveBlending,
      opacity: 0.8,
    });

    const points = new THREE.Points(geometry, material);
    scene.add(points);
    pointsRef.current = points;

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);

      if (pointsRef.current && targetPositionsRef.current) {
        const positions = pointsRef.current.geometry.attributes.position.array as Float32Array;
        const targets = targetPositionsRef.current;
        
        // Lerp tension
        currentTensionRef.current += (state.tension - currentTensionRef.current) * 0.1;
        const scale = 1.0 + currentTensionRef.current * 2.0;

        for (let i = 0; i < positions.length; i++) {
          positions[i] += (targets[i] * scale - positions[i]) * 0.05;
        }
        pointsRef.current.geometry.attributes.position.needsUpdate = true;
        pointsRef.current.rotation.y += 0.005;
        pointsRef.current.rotation.x += 0.002;
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = window.innerWidth / window.innerHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (containerRef.current) containerRef.current.removeChild(renderer.domElement);
    };
  }, []);

  // Update target points on template change
  useEffect(() => {
    const newPoints = generatePoints(state.template);
    const targets = new Float32Array(newPoints.length * 3);
    newPoints.forEach((p, i) => {
      targets[i * 3] = p.x;
      targets[i * 3 + 1] = p.y;
      targets[i * 3 + 2] = p.z;
    });
    targetPositionsRef.current = targets;
  }, [state.template]);

  // Update color
  useEffect(() => {
    if (pointsRef.current) {
      (pointsRef.current.material as THREE.PointsMaterial).color.set(state.color);
    }
  }, [state.color]);

  return <div ref={containerRef} className="fixed inset-0 z-0 pointer-events-none" />;
};

export default ParticleCanvas;
