import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  const snippets = await db.artifact.findMany({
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
      updatedAt: true,
    },
  });
  return NextResponse.json(snippets, { status: 200 });
}
