import { NextRequest, NextResponse } from 'next/server';
import { getWorkspace } from '@/lib/domain/workspaces';
import { getSession } from '@/lib/auth-server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ workspaceId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { workspaceId } = await params;
  const workspace = await getWorkspace(workspaceId, session.user.id);

  if (!workspace) {
    return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
  }

  return NextResponse.json(workspace, { status: 200 });
}
