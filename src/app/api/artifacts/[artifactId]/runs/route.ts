import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { listRuns, buildQueuedRun } from '@/lib/domain/runs';
import { getSession } from '@/lib/auth-server';

const queueRunSchema = z.object({
  artifactVersionId: z.string(),
  language: z.string(),
  command: z.string(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  const { artifactId } = await params;
  const runs = await listRuns(artifactId);
  return NextResponse.json(runs, { status: 200 });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  try {
    const { artifactId } = await params;
    const body = await request.json();
    const validated = queueRunSchema.parse(body);
    const run = await buildQueuedRun(artifactId, validated.artifactVersionId, {
      language: validated.language,
      command: validated.command,
    });
    return NextResponse.json(run, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to queue run' },
      { status: 400 },
    );
  }
}
