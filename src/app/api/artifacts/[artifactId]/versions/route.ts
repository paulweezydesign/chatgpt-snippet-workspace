import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getVersionHistory, applyTrackedChange } from '@/lib/domain/versions';
import { getSession } from '@/lib/auth-server';

const applyChangeSchema = z.object({
  code: z.string(),
  diff: z.string(),
  message: z.string(),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { artifactId } = await params;
  const versions = await getVersionHistory(artifactId);
  return NextResponse.json(versions, { status: 200 });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  try {
    const { artifactId } = await params;
    const body = await request.json();
    const validated = applyChangeSchema.parse(body);
    const version = await applyTrackedChange(artifactId, validated);
    return NextResponse.json(version, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to apply change' },
      { status: 400 },
    );
  }
}
