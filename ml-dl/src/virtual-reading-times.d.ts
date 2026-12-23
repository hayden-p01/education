declare module 'virtual:reading-times' {
  /** Route path -> estimated minutes, computed at build time by scripts/readingTime.ts. */
  const minutes: Record<string, number>
  export default minutes
}
