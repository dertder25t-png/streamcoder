function compareSemverCore(a: string, b: string): -1 | 0 | 1 {
  const semverRegex = /^(v?)(\d+)\.(\d+)\.(\d+)$/;

  if (!semverRegex.test(a) || !semverRegex.test(b)) {
    throw new Error("Malformed version string");
  }

  const [, , aMajor, aMinor, aPatch] = a.match(semverRegex) as string[];
  const [, , bMajor, bMinor, bPatch] = b.match(semverRegex) as string[];

  const major = parseInt(aMajor, 10);
  const minor = parseInt(aMinor, 10);
  const patch = parseInt(aPatch, 10);

  const bMajorInt = parseInt(bMajor, 10);
  const bMinorInt = parseInt(bMinor, 10);
  const bPatchInt = parseInt(bPatch, 10);

  if (major !== bMajorInt) return major > bMajorInt ? 1 : -1;
  if (minor !== bMinorInt) return minor > bMinorInt ? 1 : -1;
  if (patch !== bPatchInt) return patch > bPatchInt ? 1 : -1;

  return 0;
}

export { compareSemverCore };
