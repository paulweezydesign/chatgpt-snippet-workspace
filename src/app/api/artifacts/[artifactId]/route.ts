import { NextRequest, NextResponse } from 'next/server';
import { getArtifact } from '@/lib/domain/artifacts';
import { getSession } from '@/lib/auth-server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { artifactId } = await params;
  const artifact = await getArtifact(artifactId);

  if (!artifact) {
    return NextResponse.json({ error: 'Artifact not found' }, { status: 404 });
  }

  return NextResponse.json(artifact, { status: 200 });
}
