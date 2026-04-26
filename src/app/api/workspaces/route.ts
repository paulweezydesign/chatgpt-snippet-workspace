import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createWorkspace, listWorkspaces } from '@/lib/domain/workspaces';

const createWorkspaceSchema = z.object({
  name: z.string().min(1).max(120),
  projectContext: z
    .object({
      label: z.string().min(1),
      rootPath: z.string().min(1),
    })
    .nullable()
    .optional(),
});

export async function GET() {
  const workspaces = await listWorkspaces();
  return NextResponse.json(workspaces, { status: 200 });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = createWorkspaceSchema.parse(body);
    const workspace = await createWorkspace(
      validated.name,
      validated.projectContext ?? null,
    );
    return NextResponse.json(workspace, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.issues }, { status: 400 });
    }
    console.error('Workspace creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create workspace' },
      { status: 400 },
    );
  }
}
