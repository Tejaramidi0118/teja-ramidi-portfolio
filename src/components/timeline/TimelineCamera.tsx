import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';

interface TimelineCameraProps {
  targetPosition: [number, number, number];
}

export function TimelineCamera({ targetPosition }: TimelineCameraProps) {
  const { camera } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, 0, -2));

  useFrame((state) => {
    const [tx, ty, tz] = targetPosition;
    const desiredCam = new THREE.Vector3(
      tx * 0.55 + state.pointer.x * 0.45,
      ty + 0.45 + state.pointer.y * 0.3,
      tz + 5.2,
    );
    camera.position.lerp(desiredCam, 0.06);

    const desiredLook = new THREE.Vector3(tx * 0.7, ty, tz - 1.5);
    lookTarget.current.lerp(desiredLook, 0.08);
    camera.lookAt(lookTarget.current);
  });

  return null;
}
