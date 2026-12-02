/** Which symmetries keep the label of a scene, and which occur in the data. Angles in degrees. */
export type Scene = 'food' | 'shelf' | 'fall'
export type Verdict = { label: string; changed: boolean; occurs: boolean; advice: string }

const norm = (a: number) => ((a % 360) + 360) % 360

/** Posture from the body axis angle relative to the image vertical: 0 is head up. */
export function posture(theta: number): string {
  const a = norm(theta)
  if (a < 45 || a >= 315) return 'standing'
  if (a < 135 || a >= 225) return 'lying'
  return 'upside down'
}

export function verdict(scene: Scene, theta: number, flip: boolean): Verdict {
  const a = norm(theta)
  const turned = a > 1 && a < 359
  if (scene === 'food') {
    return {
      label: 'carbonara, label unchanged',
      changed: false,
      occurs: true,
      advice: 'A plate photographed from above has no canonical up, so every rotation and flip is a real view. Build rotation equivariance in.',
    }
  }
  if (scene === 'shelf') {
    const near = a <= 10 || a >= 350
    return {
      label: 'cans on a shelf, count unchanged',
      changed: false,
      occurs: near,
      advice: near
        ? flip
          ? 'A mirrored shelf is a plausible view (the label text is mirrored, so do not flip for reading text). Flip augmentation is fine.'
          : 'Small tilts of a few degrees happen in handheld photos. A little rotation augmentation covers them.'
        : 'Shelves are upright: this view never occurs. Equivariance to large rotations would spend capacity on views you never see.',
    }
  }
  const lab = posture(theta)
  return {
    label: `${lab}${turned || flip ? '' : ' (original)'}`,
    changed: lab !== 'standing',
    occurs: lab !== 'upside down',
    advice:
      lab === 'standing'
        ? 'Still standing, so mirroring and small tilts keep the label.'
        : lab === 'lying'
          ? 'The same body is now lying down. A rotation-invariant model could not tell a fall from a person standing, so do not build rotation invariance in.'
          : 'A person seen upside down is not a normal view for this camera.',
  }
}
