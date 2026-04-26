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

const moveSnippetSchema = z.object({
  snippetId: z.string(),
  folderId: z.string().nullable(),
});

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = moveSnippetSchema.parse(body);
    const snippet = await db.artifact.update({
      where: { id: validated.snippetId },
      data: { folderId: validated.folderId },
    });
    return NextResponse.json(snippet);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to move snippet' }, { status: 400 });
  }
}
