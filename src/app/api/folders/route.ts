import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db';

const createFolderSchema = z.object({
  name: z.string().min(1).max(120),
  parentId: z.string().nullable().optional(),
});

export async function GET() {
  const folders = await db.folder.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { artifacts: true, children: true } },
    },
  });
  return NextResponse.json(folders);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createFolderSchema.parse(body);
    const folder = await db.folder.create({
      data: {
        name: validated.name,
        parentId: validated.parentId ?? null,
      },
    });
    return NextResponse.json(folder, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to create folder' }, { status: 400 });
  }
}
