import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { folders, artifacts, ObjectId, serialize, serializeMany } from '@/lib/db';
import { getSession } from '@/lib/auth-server';

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { folderId } = await params;
  let oid: ObjectId;
  try { oid = new ObjectId(folderId); } catch { return NextResponse.json({ error: 'Invalid ID' }, { status: 400 }); }

  const folder = await folders().findOne({ _id: oid, userId: session.user.id });
  if (!folder) return NextResponse.json({ error: 'Folder not found' }, { status: 404 });

  const children = await folders().find({ parentId: folderId }).sort({ name: 1 }).toArray();
  const childrenWithCounts = [];
  for (const c of children) {
    const cid = c._id.toHexString();
    childrenWithCounts.push({
      ...serialize(c),
      _count: {
        artifacts: await artifacts().countDocuments({ folderId: cid }),
        children: await folders().countDocuments({ parentId: cid }),
      },
    });
  }

  const snippets = await artifacts()
    .find({ folderId, type: 'snippet' })
    .sort({ updatedAt: -1 })
    .toArray();

  return NextResponse.json({
    ...serialize(folder),
    children: childrenWithCounts,
    artifacts: serializeMany(snippets),
  });
}

const updateFolderSchema = z.object({
  name: z.string().min(1).max(120).optional(),
  parentId: z.string().nullable().optional(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { folderId } = await params;
    let oid: ObjectId;
    try { oid = new ObjectId(folderId); } catch { return NextResponse.json({ error: 'Invalid ID' }, { status: 400 }); }

    const existing = await folders().findOne({ _id: oid, userId: session.user.id });
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await request.json();
    const validated = updateFolderSchema.parse(body);
    await folders().updateOne({ _id: oid }, { $set: { ...validated, updatedAt: new Date() } });
    const updated = await folders().findOne({ _id: oid });
    return NextResponse.json(updated ? serialize(updated) : null);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to update folder' }, { status: 400 });
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ folderId: string }> },
) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { folderId } = await params;
  let oid: ObjectId;
  try { oid = new ObjectId(folderId); } catch { return NextResponse.json({ error: 'Invalid ID' }, { status: 400 }); }

  const existing = await folders().findOne({ _id: oid, userId: session.user.id });
  if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Move artifacts to root
  await artifacts().updateMany({ folderId }, { $set: { folderId: null } });
  // Delete child folders
  await folders().deleteMany({ parentId: folderId });
  // Delete the folder
  await folders().deleteOne({ _id: oid });

  return NextResponse.json({ ok: true });
}
