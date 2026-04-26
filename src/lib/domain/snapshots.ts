import { db } from '@/lib/db';

export async function createSnapshot(
  workspaceId: string,
  label: string,
  data: Record<string, unknown>,
) {
  return db.snapshot.create({
    data: {
      workspaceId,
      label,
      data: JSON.stringify(data),
    },
  });
}

export async function listSnapshots(workspaceId: string) {
  return db.snapshot.findMany({
    where: { workspaceId },
    orderBy: { createdAt: 'desc' },
  });
}

export async function getSnapshot(id: string) {
  const snapshot = await db.snapshot.findUnique({
    where: { id },
  });

  if (!snapshot) return null;

  return {
    ...snapshot,
    data: JSON.parse(snapshot.data),
  };
}
