import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { completeRun } from '@/lib/domain/runs';

const completeRunSchema = z.object({
  stdout: z.string(),
  stderr: z.string(),
  exitCode: z.number(),
  status: z.string(),
  durationMs: z.number(),
});

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ runId: string }> },
) {
  try {
    const { runId } = await params;
    const body = await request.json();
    const validated = completeRunSchema.parse(body);
    const run = await completeRun(runId, validated);
    return NextResponse.json(run, { status: 200 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to complete run' },
      { status: 400 },
    );
  }
}
