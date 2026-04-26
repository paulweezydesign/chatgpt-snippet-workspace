import { artifacts, artifactVersions, runs, ObjectId, serialize, serializeMany } from '@/lib/db';

export async function createSnippetArtifact(
  workspaceId: string,
  data: {
    title: string;
    language: string;
    code: string;
    tags?: string;
    summary?: string;
    sourceMessageId?: string;
  },
) {
  const artifactId = new ObjectId();
  const versionId = new ObjectId();
  const now = new Date();

  const artifactDoc = {
    _id: artifactId,
    workspaceId,
    type: 'snippet',
    title: data.title,
    language: data.language,
    currentCode: data.code,
    tags: data.tags ?? '',
    summary: data.summary ?? '',
    sourceMessageId: data.sourceMessageId ?? null,
    folderId: null,
    createdAt: now,
    updatedAt: now,
  };

  const versionDoc = {
    _id: versionId,
    artifactId: artifactId.toHexString(),
    code: data.code,
    diff: '',
    message: 'Initial version',
    version: 1,
    createdAt: now,
  };

  await artifacts().insertOne(artifactDoc);
  await artifactVersions().insertOne(versionDoc);

  return {
    ...serialize(artifactDoc),
    versions: [{ ...serialize(versionDoc) }],
  };
}

export async function createFileArtifact(
  workspaceId: string,
  data: {
    title: string;
    language: string;
    code: string;
  },
) {
  const artifactId = new ObjectId();
  const versionId = new ObjectId();
  const now = new Date();

  const artifactDoc = {
    _id: artifactId,
    workspaceId,
    type: 'file',
    title: data.title,
    language: data.language,
    currentCode: data.code,
    tags: '',
    summary: '',
    sourceMessageId: null,
    folderId: null,
    createdAt: now,
    updatedAt: now,
  };

  const versionDoc = {
    _id: versionId,
    artifactId: artifactId.toHexString(),
    code: data.code,
    diff: '',
    message: 'Initial version',
    version: 1,
    createdAt: now,
  };

  await artifacts().insertOne(artifactDoc);
  await artifactVersions().insertOne(versionDoc);

  return {
    ...serialize(artifactDoc),
    versions: [{ ...serialize(versionDoc) }],
  };
}

export async function getArtifact(id: string) {
  let oid: ObjectId;
  try { oid = new ObjectId(id); } catch { return null; }

  const artifact = await artifacts().findOne({ _id: oid });
  if (!artifact) return null;

  const versions = await artifactVersions()
    .find({ artifactId: id })
    .sort({ version: -1 })
    .toArray();

  const runDocs = await runs()
    .find({ artifactId: id })
    .sort({ createdAt: -1 })
    .toArray();

  return {
    ...serialize(artifact),
    versions: serializeMany(versions),
    runs: serializeMany(runDocs),
  };
}

export async function listArtifacts(
  workspaceId: string,
  options?: { type?: string },
) {
  const filter: Record<string, unknown> = { workspaceId };
  if (options?.type) filter.type = options.type;

  const docs = await artifacts()
    .find(filter)
    .sort({ updatedAt: -1 })
    .toArray();

  // Get latest version for each artifact
  const result = [];
  for (const doc of docs) {
    const latestVersion = await artifactVersions()
      .find({ artifactId: doc._id.toHexString() })
      .sort({ version: -1 })
      .limit(1)
      .toArray();
    result.push({
      ...serialize(doc),
      versions: serializeMany(latestVersion),
    });
  }
  return result;
}
