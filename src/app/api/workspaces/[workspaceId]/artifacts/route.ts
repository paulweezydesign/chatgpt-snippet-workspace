import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createSnippetArtifact,
  createFileArtifact,
  listArtifacts,
} from '@/lib/domain/artifacts';

const createArtifactSchema = z.object({
  type: z.enum(['snippet', 'file']),
  title: z.string().min(1),
  language: z.string().min(1),
  code: z.string(),
  tags: z.string().optional(),
  summary: z.string().optional(),
  sourceMessageId: z.string().optional(),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  const { workspaceId } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type') ?? undefined;
  const artifacts = await listArtifacts(workspaceId, { type });
  return NextResponse.json(artifacts, { status: 200 });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  try {
    const { workspaceId } = await params;
    const body = await request.json();
    const validated = createArtifactSchema.parse(body);

    const artifact =
      validated.type === 'snippet'
        ? await createSnippetArtifact(workspaceId, validated)
        : await createFileArtifact(workspaceId, validated);

    return NextResponse.json(artifact, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to create artifact' },
      { status: 400 },
    );
  }
}
