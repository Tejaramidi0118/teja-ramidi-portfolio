import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { RobotPhysicsState } from '../physics/HoverPhysics';

interface LabCameraRigProps {
  physicsRef: React.MutableRefObject<RobotPhysicsState>;
  cameraYawRef: React.MutableRefObject<number>;
  zoomRef: React.MutableRefObject<number>;
  focusedTarget: [number, number, number] | null;
}

export function LabCameraRig({
  physicsRef,
  cameraYawRef,
  zoomRef,
  focusedTarget,
}: LabCameraRigProps) {
  const { camera, gl } = useThree();
  const lookAtRef = useRef(new THREE.Vector3(0, 0.8, 0));
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2 || e.button === 1 || e.shiftKey) {
        draggingRef.current = true;
        lastXRef.current = e.clientX;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastXRef.current;
      lastXRef.current = e.clientX;
      cameraYawRef.current -= dx * 0.006;
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      zoomRef.current = Math.max(8, Math.min(24, zoomRef.current + e.deltaY * 0.01));
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl.domElement, cameraYawRef, zoomRef]);

  useFrame((_, delta) => {
    const p = physicsRef.current;
    const dist = zoomRef.current;
    const yaw = cameraYawRef.current;

    const targetX = focusedTarget ? focusedTarget[0] : p.x;
    const targetZ = focusedTarget ? focusedTarget[2] : p.z;

    const desiredPos = new THREE.Vector3(
      targetX + Math.sin(yaw) * dist * 0.72,
      (focusedTarget ? 5.5 : 8.2) + dist * 0.25,
      targetZ + Math.cos(yaw) * dist * 0.72,
    );

    camera.position.lerp(desiredPos, 1 - Math.exp(-5.5 * Math.min(delta, 0.05)));

    const desiredLook = new THREE.Vector3(targetX, 0.85, targetZ);
    lookAtRef.current.lerp(desiredLook, 1 - Math.exp(-7 * Math.min(delta, 0.05)));
    camera.lookAt(lookAtRef.current);
  });

  return null;
}
