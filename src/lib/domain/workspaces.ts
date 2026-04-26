import { workspaces, artifacts, ObjectId, serialize, serializeMany } from '@/lib/db';
import { normalizeProjectContext } from '@/lib/domain/project-context';

export async function createWorkspace(
  userId: string,
  name: string,
  projectContext?: { label: string; rootPath: string } | null,
) {
  const normalizedProject = projectContext
    ? normalizeProjectContext(projectContext)
    : null;

  const doc = {
    name,
    userId: new ObjectId(userId),
    projectLabel: normalizedProject?.label ?? null,
    projectRootPath: normalizedProject?.rootPath ?? null,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await workspaces().insertOne(doc);
  return {
    id: result.insertedId.toHexString(),
    name: doc.name,
    projectLabel: doc.projectLabel,
    projectRootPath: doc.projectRootPath,
    createdAt: doc.createdAt,
  };
}

export async function listWorkspaces(userId: string) {
  const docs = await workspaces()
    .find({ userId: new ObjectId(userId) })
    .sort({ updatedAt: -1 })
    .toArray();
  return serializeMany(docs);
}

export async function getWorkspace(id: string, userId: string) {
  let oid: ObjectId;
  try { oid = new ObjectId(id); } catch { return null; }

  const workspace = await workspaces().findOne({
    _id: oid,
    userId: new ObjectId(userId),
  });

  if (!workspace) return null;

  const artifactsCount = await artifacts().countDocuments({
    workspaceId: oid.toHexString(),
  });

  return { ...serialize(workspace), artifactsCount };
}
