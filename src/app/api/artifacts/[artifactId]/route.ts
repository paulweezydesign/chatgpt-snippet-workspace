import { NextRequest, NextResponse } from 'next/server';
import { getArtifact } from '@/lib/domain/artifacts';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ artifactId: string }> },
) {
  const { artifactId } = await params;
  const artifact = await getArtifact(artifactId);

  if (!artifact) {
    return NextResponse.json({ error: 'Artifact not found' }, { status: 404 });
  }

  return NextResponse.json(artifact, { status: 200 });
}
