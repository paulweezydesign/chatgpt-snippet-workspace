import { runs, ObjectId, serialize, serializeMany } from '@/lib/db';

export async function buildQueuedRun(
  artifactId: string,
  artifactVersionId: string,
  data: {
    language: string;
    command: string;
  },
) {
  const doc = {
    artifactId,
    artifactVersionId,
    language: data.language,
    command: data.command,
    stdout: '',
    stderr: '',
    exitCode: null as number | null,
    status: 'queued',
    durationMs: null as number | null,
    createdAt: new Date(),
  };
  const result = await runs().insertOne(doc);
  return { id: result.insertedId.toHexString(), ...doc };
}

export async function completeRun(
  runId: string,
  data: {
    stdout: string;
    stderr: string;
    exitCode: number;
    status: string;
    durationMs: number;
  },
) {
  let oid: ObjectId;
  try { oid = new ObjectId(runId); } catch { throw new Error('Invalid run ID'); }

  await runs().updateOne(
    { _id: oid },
    { $set: data },
  );

  const updated = await runs().findOne({ _id: oid });
  return updated ? serialize(updated) : null;
}

export async function listRuns(artifactId: string) {
  const docs = await runs()
    .find({ artifactId })
    .sort({ createdAt: -1 })
    .toArray();
  return serializeMany(docs);
}
