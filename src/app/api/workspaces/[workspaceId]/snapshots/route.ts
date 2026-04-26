import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSnapshot, listSnapshots } from '@/lib/domain/snapshots';
import { getSession } from '@/lib/auth-server';
import { getWorkspace } from '@/lib/domain/workspaces';

const createSnapshotSchema = z.object({
  label: z.string(),
  data: z.record(z.string(), z.unknown()),
});

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { workspaceId } = await params;
  const ws = await getWorkspace(workspaceId, session.user.id);
  if (!ws) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const snapshots = await listSnapshots(workspaceId);
  return NextResponse.json(snapshots, { status: 200 });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { workspaceId } = await params;
    const ws = await getWorkspace(workspaceId, session.user.id);
    if (!ws) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    const body = await request.json();
    const validated = createSnapshotSchema.parse(body);
    const snapshot = await createSnapshot(
      workspaceId,
      validated.label,
      validated.data,
    );
    return NextResponse.json(snapshot, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json(
      { error: 'Failed to create snapshot' },
      { status: 400 },
    );
  }
}
