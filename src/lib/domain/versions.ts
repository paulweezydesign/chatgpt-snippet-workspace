import { artifacts, artifactVersions, ObjectId, serialize, serializeMany } from '@/lib/db';

export async function applyTrackedChange(
  artifactId: string,
  data: {
    code: string;
    diff: string;
    message: string;
  },
) {
  let oid: ObjectId;
  try { oid = new ObjectId(artifactId); } catch { throw new Error('Invalid artifact ID'); }

  const artifact = await artifacts().findOne({ _id: oid });
  if (!artifact) throw new Error('Artifact not found');

  const latestVersion = await artifactVersions()
    .find({ artifactId })
    .sort({ version: -1 })
    .limit(1)
    .toArray();

  const nextVersion = (latestVersion[0]?.version ?? 0) + 1;

  const versionDoc = {
    artifactId,
    version: nextVersion,
    code: data.code,
    diff: data.diff,
    message: data.message,
    createdAt: new Date(),
  };

  const result = await artifactVersions().insertOne(versionDoc);

  await artifacts().updateOne(
    { _id: oid },
    { $set: { currentCode: data.code, updatedAt: new Date() } },
  );

  return { id: result.insertedId.toHexString(), ...versionDoc };
}

export async function getVersionHistory(artifactId: string) {
  const docs = await artifactVersions()
    .find({ artifactId })
    .sort({ version: -1 })
    .toArray();
  return serializeMany(docs);
}
