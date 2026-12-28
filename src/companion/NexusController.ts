export interface NexusControllerState {
  hoverY: number;
  bodyPitch: number;
  bodyRoll: number;
  bodyYaw: number;
  headYaw: number;
  headPitch: number;
  eyeScaleY: number;
  eyeScaleX: number;
  leftEyeTilt: number;
  rightEyeTilt: number;
  thrusterIntensity: number;
  leftArmZ: number;
  rightArmZ: number;
  rightArmWave: number;
  antennaZ: number;
  spinAngle: number;
  danceTimer: number;
  entranceProgress: number;
  portalProgress: number;
}

export function createNexusController(): NexusControllerState {
  return {
    hoverY: 0,
    bodyPitch: 0,
    bodyRoll: 0,
    bodyYaw: 0,
    headYaw: 0,
    headPitch: 0,
    eyeScaleY: 1,
    eyeScaleX: 1,
    leftEyeTilt: 0,
    rightEyeTilt: 0,
    thrusterIntensity: 1.2,
    leftArmZ: 0.28,
    rightArmZ: -0.28,
    rightArmWave: 0,
    antennaZ: 0,
    spinAngle: 0,
    danceTimer: 0,
    entranceProgress: 0,
    portalProgress: 0,
  };
}
