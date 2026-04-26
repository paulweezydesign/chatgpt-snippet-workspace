import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { artifacts, artifactVersions, runs, workspaces, ObjectId, serialize, serializeMany } from '@/lib/db';
import { getSession } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const folderId = searchParams.get('folderId');

  // Get user's workspace IDs
  const userWorkspaces = await workspaces()
    .find({ userId: new ObjectId(session.user.id) })
    .project({ _id: 1 })
    .toArray();
  const wsIds = userWorkspaces.map((w) => w._id.toHexString());

  const filter: Record<string, unknown> = {
    type: 'snippet',
    workspaceId: { $in: wsIds },
  };
  if (folderId === 'null' || folderId === '') {
    filter.folderId = null;
  } else if (folderId) {
    filter.folderId = folderId;
  }

  const docs = await artifacts()
    .find(filter)
    .sort({ updatedAt: -1 })
    .toArray();

  return NextResponse.json(serializeMany(docs));
}

const patchSnippetSchema = z.object({
  snippetId: z.string(),
  folderId: z.string().nullable().optional(),
  title: z.string().min(1).max(200).optional(),
});

export async function PATCH(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const validated = patchSnippetSchema.parse(body);
    let oid: ObjectId;
    try { oid = new ObjectId(validated.snippetId); } catch { return NextResponse.json({ error: 'Invalid ID' }, { status: 400 }); }

    const update: Record<string, unknown> = { updatedAt: new Date() };
    if (validated.folderId !== undefined) update.folderId = validated.folderId;
    if (validated.title !== undefined) update.title = validated.title;

    await artifacts().updateOne({ _id: oid }, { $set: update });
    const updated = await artifacts().findOne({ _id: oid });
    return NextResponse.json(updated ? serialize(updated) : null);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update snippet' }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { searchParams } = new URL(request.url);
    const snippetId = searchParams.get('id');
    if (!snippetId) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }
    let oid: ObjectId;
    try { oid = new ObjectId(snippetId); } catch { return NextResponse.json({ error: 'Invalid ID' }, { status: 400 }); }

    await runs().deleteMany({ artifactId: snippetId });
    await artifactVersions().deleteMany({ artifactId: snippetId });
    await artifacts().deleteOne({ _id: oid });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Failed to delete snippet' }, { status: 400 });
  }
}
