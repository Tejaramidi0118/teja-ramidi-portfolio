import type { NexusControllerState } from './NexusController';
import type { CompanionState } from './NexusStateMachine';

export interface AnimationInputs {
  state: CompanionState;
  pointerX: number; // -1..1
  pointerY: number; // -1..1
  pointerNear: boolean;
  dragVx: number;
  reducedMotion: boolean;
}

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export function stepCompanionAnimation(
  ctrl: NexusControllerState,
  inputs: AnimationInputs,
  elapsed: number,
  delta: number,
) {
  const dt = Math.min(0.05, Math.max(0.001, delta));
  const { state, pointerX, pointerY, pointerNear, dragVx, reducedMotion } = inputs;

  if (ctrl.spinAngle > 0.001) {
    ctrl.spinAngle = Math.max(0, ctrl.spinAngle - dt * Math.PI * 3.2);
  }
  if (ctrl.danceTimer > 0) {
    ctrl.danceTimer = Math.max(0, ctrl.danceTimer - dt);
  }

  // Target values derived from state machine
  let targetHover = reducedMotion ? 0 : Math.sin(elapsed * 1.7) * 0.055; // ~4px subtle bob
  let targetYaw = -0.18;
  let targetPitch = 0;
  let targetRoll = 0;
  let targetHeadYaw = 0;
  let targetHeadPitch = 0;
  let targetEyeY = 1;
  let targetEyeX = 1;
  let targetLeftEyeTilt = 0;
  let targetRightEyeTilt = 0;
  let targetThruster = 1.2 + Math.sin(elapsed * 4.2) * 0.15;
  let targetLeftArm = 0.28;
  let targetRightArm = -0.28;
  let targetWave = 0;

  // Natural randomized-feel blink every ~4.3s
  const blinkPhase = elapsed % 4.3;
  const blinking = blinkPhase > 4.14;

  switch (state) {
    case 'entering': {
      ctrl.entranceProgress = Math.min(1, ctrl.entranceProgress + dt * 1.4);
      targetHover = (1 - ctrl.entranceProgress) * -0.9 + Math.sin(elapsed * 2) * 0.04;
      targetYaw = -0.18 + (1 - ctrl.entranceProgress) * 1.4;
      targetRightArm = 2.1; // Raised wave
      targetWave = Math.sin(elapsed * 13) * 0.45;
      targetThruster = 1.8;
      break;
    }
    case 'greeting':
    case 'happy': {
      targetWave = Math.sin(elapsed * 13) * 0.5;
      targetRightArm = 2.15; // Clear overhead wave from shoulder pivot
      targetHover = 0.08 + Math.sin(elapsed * 5) * 0.04;
      targetEyeY = 0.68; // Cheerful happy squint
      targetEyeX = 1.18;
      targetLeftEyeTilt = 0.18;
      targetRightEyeTilt = -0.18;
      targetThruster = 1.65;
      break;
    }
    case 'celebrating': {
      targetHover = 0.14 + Math.abs(Math.sin(elapsed * 8)) * 0.12;
      targetLeftArm = -2.1;
      targetRightArm = 2.1;
      targetWave = Math.sin(elapsed * 14) * 0.45;
      targetEyeY = 0.65;
      targetEyeX = 1.22;
      targetLeftEyeTilt = 0.22;
      targetRightEyeTilt = -0.22;
      targetThruster = 2.0;
      break;
    }
    case 'thinking': {
      targetRoll = 0.22;
      targetHeadPitch = -0.15;
      targetEyeY = 0.58;
      targetLeftEyeTilt = -0.16;
      targetRightEyeTilt = 0.22;
      targetRightArm = 1.1; // Hand raised near chin
      targetThruster = 1.1;
      break;
    }
    case 'curious': {
      targetHeadYaw = pointerX * 0.38;
      targetHeadPitch = pointerY * 0.24;
      targetRoll = -pointerX * 0.16;
      targetHover = 0.09 + Math.sin(elapsed * 2.2) * 0.04;
      targetEyeY = 1.24;
      targetEyeX = 1.15;
      targetLeftEyeTilt = 0.1;
      targetRightEyeTilt = 0.1;
      targetThruster = 1.65;
      break;
    }
    case 'looking': {
      targetHeadYaw = pointerX * 0.3;
      targetHeadPitch = pointerY * 0.18;
      targetYaw = -0.18 + pointerX * 0.22;
      targetRoll = -pointerX * 0.08;
      break;
    }
    case 'sleeping': {
      targetHover = Math.sin(elapsed * 0.85) * 0.025 - 0.08;
      targetPitch = 0.22;
      targetHeadPitch = 0.18;
      targetEyeY = 0.08;
      targetThruster = 0.45;
      break;
    }
    case 'waking': {
      targetHover = 0.1;
      targetPitch = -0.08;
      targetEyeY = 1.15;
      targetThruster = 1.5;
      break;
    }
    case 'dragged': {
      targetEyeY = 1.28;
      targetEyeX = 1.15;
      targetRoll = Math.max(-0.42, Math.min(0.42, -dragVx * 0.025));
      targetLeftArm = 0.65;
      targetRightArm = -0.65;
      targetThruster = 1.8;
      break;
    }
    case 'returning': {
      targetHover = Math.sin(elapsed * 3) * 0.05;
      targetThruster = 1.35;
      break;
    }
    case 'portal': {
      ctrl.portalProgress = Math.min(1, ctrl.portalProgress + dt * 1.4);
      targetHover = 0.2 * ctrl.portalProgress;
      targetThruster = 2.4;
      break;
    }
    default: {
      // Idle with gentle pointer awareness if nearby
      if (pointerNear) {
        targetHeadYaw = pointerX * 0.32;
        targetHeadPitch = pointerY * 0.2;
        targetHover += 0.05;
        targetEyeY = 1.12;
        targetThruster = 1.45;
      } else {
        targetHeadYaw = pointerX * 0.2 + Math.sin(elapsed * 0.45) * 0.08;
        targetHeadPitch = pointerY * 0.12;
      }
      break;
    }
  }

  if (blinking && state !== 'sleeping' && state !== 'dragged') {
    targetEyeY = 0.1;
  }

  if (ctrl.danceTimer > 0) {
    targetYaw += Math.sin(elapsed * 14) * 0.48;
    targetHover += Math.abs(Math.sin(elapsed * 10)) * 0.14;
    targetLeftArm = 0.65 + Math.sin(elapsed * 12) * 0.35;
    targetRightArm = -0.65 - Math.sin(elapsed * 12) * 0.35;
  }

  ctrl.hoverY = damp(ctrl.hoverY, targetHover, 7, dt);
  ctrl.bodyYaw = damp(ctrl.bodyYaw, targetYaw, 8, dt) + ctrl.spinAngle;
  ctrl.bodyPitch = damp(ctrl.bodyPitch, targetPitch, 8, dt);
  ctrl.bodyRoll = damp(ctrl.bodyRoll, targetRoll, 9, dt);
  ctrl.headYaw = damp(ctrl.headYaw, targetHeadYaw, 10, dt);
  ctrl.headPitch = damp(ctrl.headPitch, targetHeadPitch, 10, dt);
  ctrl.eyeScaleY = damp(ctrl.eyeScaleY, targetEyeY, 16, dt);
  ctrl.eyeScaleX = damp(ctrl.eyeScaleX, targetEyeX, 12, dt);
  ctrl.leftEyeTilt = damp(ctrl.leftEyeTilt, targetLeftEyeTilt, 12, dt);
  ctrl.rightEyeTilt = damp(ctrl.rightEyeTilt, targetRightEyeTilt, 12, dt);
  ctrl.thrusterIntensity = damp(ctrl.thrusterIntensity, targetThruster, 8, dt);
  ctrl.leftArmZ = damp(ctrl.leftArmZ, targetLeftArm, 10, dt);
  ctrl.rightArmZ = damp(ctrl.rightArmZ, targetRightArm, 10, dt);
  ctrl.rightArmWave = damp(ctrl.rightArmWave, targetWave, 14, dt);
  ctrl.antennaZ = damp(ctrl.antennaZ, Math.sin(elapsed * 2.6) * 0.11 - ctrl.bodyRoll * 0.45, 10, dt);
}
