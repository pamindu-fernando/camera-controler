
import { Point, TemplateType } from '../types';

const PARTICLE_COUNT = 5000;

export const generatePoints = (type: TemplateType): Point[] => {
  const points: Point[] = [];

  switch (type) {
    case 'heart':
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const t = Math.random() * 2 * Math.PI;
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        const z = (Math.random() - 0.5) * 5;
        points.push({ x: x * 0.1, y: y * 0.1, z: z * 0.1 });
      }
      break;

    case 'flower':
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI * 2;
        const r = 2 * Math.cos(4 * theta); // 8-petal rose
        const x = r * Math.cos(theta) * Math.sin(phi);
        const y = r * Math.sin(theta) * Math.sin(phi);
        const z = r * Math.cos(phi) * 0.2;
        points.push({ x, y, z });
      }
      break;

    case 'saturn':
      // Sphere
      for (let i = 0; i < 3000; i++) {
        const phi = Math.acos(-1 + (2 * i) / 3000);
        const theta = Math.sqrt(3000 * Math.PI) * phi;
        const x = Math.cos(theta) * Math.sin(phi);
        const y = Math.sin(theta) * Math.sin(phi);
        const z = Math.cos(phi);
        points.push({ x, y, z });
      }
      // Rings
      for (let i = 0; i < 2000; i++) {
        const r = 1.5 + Math.random() * 0.5;
        const angle = Math.random() * Math.PI * 2;
        const x = r * Math.cos(angle);
        const z = r * Math.sin(angle);
        const y = (Math.random() - 0.5) * 0.05;
        points.push({ x, y, z });
      }
      break;

    case 'buddha':
      // Abstract meditating silhouette using layers of ellipsoids
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const rand = Math.random();
        let x, y, z;
        if (rand < 0.3) { // Head
          x = (Math.random() - 0.5) * 0.4;
          y = 1.0 + (Math.random() - 0.5) * 0.4;
          z = (Math.random() - 0.5) * 0.4;
        } else if (rand < 0.7) { // Body/Torso
          x = (Math.random() - 0.5) * 0.8;
          y = (Math.random() - 0.5) * 1.2;
          z = (Math.random() - 0.5) * 0.6;
        } else { // Crossed Legs (Flat Base)
          const angle = Math.random() * Math.PI * 2;
          const r = Math.random() * 1.2;
          x = r * Math.cos(angle);
          y = -1.0 + (Math.random() - 0.5) * 0.3;
          z = r * Math.sin(angle);
        }
        points.push({ x, y: y + 0.5, z });
      }
      break;

    case 'fireworks':
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const r = Math.pow(Math.random(), 0.5) * 2;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.random() * Math.PI;
        const x = r * Math.sin(phi) * Math.cos(theta);
        const y = r * Math.sin(phi) * Math.sin(theta);
        const z = r * Math.cos(phi);
        points.push({ x, y, z });
      }
      break;

    default:
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        points.push({ 
          x: (Math.random() - 0.5) * 2, 
          y: (Math.random() - 0.5) * 2, 
          z: (Math.random() - 0.5) * 2 
        });
      }
  }

  // Pad to PARTICLE_COUNT
  while (points.length < PARTICLE_COUNT) {
    points.push({ x: 0, y: 0, z: 0 });
  }

  return points;
};
