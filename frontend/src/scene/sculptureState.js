// Scroll-driven pose targets for the hero sculpture.
// Written by GSAP scrub tweens in Home.jsx, read every frame by HomeScene.jsx.
export const POSE_KF = {
  hero: { x: 2.1, y: -0.1, rotX: 0.12, rotY: 0.55, scale: 1 },
  checker: { x: 0.4, y: 0.2, rotX: -0.05, rotY: 1.7, scale: 0.92 },
  modules: { x: -0.6, y: 0.4, rotX: 0.1, rotY: 2.6, scale: 0.88 },
  how: { x: -2.3, y: 0, rotX: -0.1, rotY: 3.6, scale: 1.12 },
  awareness: { x: 1.6, y: 0.3, rotX: 0.15, rotY: 4.6, scale: 0.95 },
  emergency: { x: 0, y: -2.6, rotX: 0.3, rotY: 5.4, scale: 0.8 },
}

export const pose = { ...POSE_KF.hero }
