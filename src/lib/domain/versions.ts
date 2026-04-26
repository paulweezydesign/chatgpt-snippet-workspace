import { db } from '@/lib/db';

export async function applyTrackedChange(
  artifactId: string,
  data: {
    code: string;
    diff: string;
    message: string;
  },
) {
  const artifact = await db.artifact.findUnique({
    where: { id: artifactId },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
  });

  if (!artifact) throw new Error('Artifact not found');

  const nextVersion = (artifact.versions[0]?.version ?? 0) + 1;

  const version = await db.artifactVersion.create({
    data: {
      artifactId,
      version: nextVersion,
      code: data.code,
      diff: data.diff,
      message: data.message,
    },
  });

  await db.artifact.update({
    where: { id: artifactId },
    data: { currentCode: data.code },
  });

  return version;
}

export async function getVersionHistory(artifactId: string) {
  return db.artifactVersion.findMany({
    where: { artifactId },
    orderBy: { version: 'desc' },
  });
}
