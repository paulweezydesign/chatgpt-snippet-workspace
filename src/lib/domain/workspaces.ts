import { db } from '@/lib/db';
import { normalizeProjectContext } from '@/lib/domain/project-context';

export async function createWorkspace(
  name: string,
  projectContext?: { label: string; rootPath: string } | null,
) {
  const normalizedProject = projectContext
    ? normalizeProjectContext(projectContext)
    : null;

  return db.workspace.create({
    data: {
      name,
      ...(normalizedProject
        ? {
            projectLabel: normalizedProject.label,
            projectRootPath: normalizedProject.rootPath,
          }
        : {}),
    },
    select: {
      id: true,
      name: true,
      projectLabel: true,
      projectRootPath: true,
      createdAt: true,
    },
  });
}

export async function listWorkspaces() {
  return db.workspace.findMany({
    orderBy: { updatedAt: 'desc' },
  });
}

export async function getWorkspace(id: string) {
  const workspace = await db.workspace.findUnique({
    where: { id },
    include: {
      _count: {
        select: { artifacts: true },
      },
    },
  });

  if (!workspace) return null;

  return {
    ...workspace,
    artifactsCount: workspace._count.artifacts,
  };
}
