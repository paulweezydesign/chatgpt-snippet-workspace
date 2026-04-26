import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { folders, artifacts, ObjectId, serialize, serializeMany } from '@/lib/db';
import { getSession } from '@/lib/auth-server';

const createFolderSchema = z.object({
  name: z.string().min(1).max(120),
  parentId: z.string().nullable().optional(),
});

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const docs = await folders()
    .find({ userId: session.user.id })
    .sort({ name: 1 })
    .toArray();

  // Add counts
  const result = [];
  for (const doc of docs) {
    const fid = doc._id.toHexString();
    const artifactCount = await artifacts().countDocuments({ folderId: fid });
    const childrenCount = await folders().countDocuments({ parentId: fid });
    result.push({
      ...serialize(doc),
      _count: { artifacts: artifactCount, children: childrenCount },
    });
  }

  return NextResponse.json(result);
}

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await request.json();
    const validated = createFolderSchema.parse(body);
    const doc = {
      name: validated.name,
      parentId: validated.parentId ?? null,
      userId: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    const result = await folders().insertOne(doc);
    return NextResponse.json({ id: result.insertedId.toHexString(), ...doc }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create folder' }, { status: 400 });
  }
}
