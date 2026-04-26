import { db } from '@/lib/db';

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
  return db.artifact.create({
    data: {
      workspaceId,
      type: 'snippet',
      title: data.title,
      language: data.language,
      currentCode: data.code,
      tags: data.tags ?? '',
      summary: data.summary ?? '',
      sourceMessageId: data.sourceMessageId ?? null,
      versions: {
        create: {
          version: 1,
          code: data.code,
          diff: '',
          message: 'Initial version',
        },
      },
    },
    include: { versions: true },
  });
}

export async function createFileArtifact(
  workspaceId: string,
  data: {
    title: string;
    language: string;
    code: string;
  },
) {
  return db.artifact.create({
    data: {
      workspaceId,
      type: 'file',
      title: data.title,
      language: data.language,
      currentCode: data.code,
      versions: {
        create: {
          version: 1,
          code: data.code,
          diff: '',
          message: 'Initial version',
        },
      },
    },
    include: { versions: true },
  });
}

export async function getArtifact(id: string) {
  return db.artifact.findUnique({
    where: { id },
    include: {
      versions: { orderBy: { version: 'desc' } },
      runs: { orderBy: { createdAt: 'desc' } },
    },
  });
}

export async function listArtifacts(
  workspaceId: string,
  options?: { type?: string },
) {
  return db.artifact.findMany({
    where: {
      workspaceId,
      ...(options?.type ? { type: options.type } : {}),
    },
    orderBy: { updatedAt: 'desc' },
    include: {
      versions: { orderBy: { version: 'desc' }, take: 1 },
    },
  });
}
