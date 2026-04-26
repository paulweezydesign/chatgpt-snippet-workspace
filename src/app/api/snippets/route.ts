import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get('folderId');

  const snippets = await db.artifact.findMany({
    where: {
      type: 'snippet',
      ...(folderId === 'null' || folderId === ''
        ? { folderId: null }
        : folderId
          ? { folderId }
          : {}),
    },
    orderBy: { updatedAt: 'desc' },
    select: {
      id: true,
      title: true,
      language: true,
      currentCode: true,
      tags: true,
      summary: true,
      workspaceId: true,
      folderId: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  return NextResponse.json(snippets);
}

const patchSnippetSchema = z.object({
  snippetId: z.string(),
  folderId: z.string().nullable().optional(),
  title: z.string().min(1).max(200).optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = patchSnippetSchema.parse(body);
    const data: Record<string, unknown> = {};
    if (validated.folderId !== undefined) data.folderId = validated.folderId;
    if (validated.title !== undefined) data.title = validated.title;
    const snippet = await db.artifact.update({
      where: { id: validated.snippetId },
      data,
    });
    return NextResponse.json(snippet);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update snippet' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const snippetId = searchParams.get('id');
    if (!snippetId) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    // Delete associated records first
    await db.run.deleteMany({ where: { artifactId: snippetId } });
    await db.artifactVersion.deleteMany({ where: { artifactId: snippetId } });
    await db.artifact.delete({ where: { id: snippetId } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete snippet' }, { status: 400 });
  }
}
