import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  const { folderId } = await params;
  const folder = await db.folder.findUnique({
    where: { id: folderId },
    include: {
      children: {
        orderBy: { name: 'asc' },
        include: { _count: { select: { artifacts: true, children: true } } },
      },
      artifacts: {
        where: { type: 'snippet' },
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true,
          title: true,
          language: true,
          currentCode: true,
          tags: true,
          summary: true,
          workspaceId: true,
          createdAt: true,
        },
      },
    },
  });
  if (!folder) {
    return NextResponse.json({ error: 'Folder not found' }, { status: 404 });
  }
  return NextResponse.json(folder);
}

const updateFolderSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  parentId: z.string().nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  try {
    const { folderId } = await params;
    const body = await request.json();
    const validated = updateFolderSchema.parse(body);
    const folder = await db.folder.update({
      where: { id: folderId },
      data: validated,
    });
    return NextResponse.json(folder);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update folder' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  const { folderId } = await params;
  await db.artifact.updateMany({
    where: { folderId },
    data: { folderId: null },
  });
  await db.folder.deleteMany({ where: { parentId: folderId } });
  await db.folder.delete({ where: { id: folderId } });
  return NextResponse.json({ ok: true });
}
