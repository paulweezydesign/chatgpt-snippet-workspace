import { snapshots, ObjectId, serialize, serializeMany } from '@/lib/db';

export async function createSnapshot(
  workspaceId: string,
  label: string,
  data: Record<string, unknown>,
) {
  const doc = {
    workspaceId,
    label,
    data: JSON.stringify(data),
    createdAt: new Date(),
  };
  const result = await snapshots().insertOne(doc);
  return { id: result.insertedId.toHexString(), ...doc };
}

export async function listSnapshots(workspaceId: string) {
  const docs = await snapshots()
    .find({ workspaceId })
    .sort({ createdAt: -1 })
    .toArray();
  return serializeMany(docs);
}

export async function getSnapshot(id: string) {
  let oid: ObjectId;
  try { oid = new ObjectId(id); } catch { return null; }

  const snapshot = await snapshots().findOne({ _id: oid });
  if (!snapshot) return null;

  return {
    ...serialize(snapshot),
    data: JSON.parse(snapshot.data as string),
  };
}
