// The angle is measured from the front of the statue, in radians.
export const MAX_YAW = Math.PI / 12;
export const boundYaw = angle => Math.max(-MAX_YAW, Math.min(MAX_YAW, angle));
export const yawPhase = angle => Math.asin(boundYaw(angle) / MAX_YAW);
export const orbitYaw = phase => MAX_YAW * Math.sin(phase);
export const ORBIT_SPEED = 0.32;
