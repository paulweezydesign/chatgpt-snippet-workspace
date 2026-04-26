import { db } from '@/lib/db';

export async function buildQueuedRun(
  artifactId: string,
  artifactVersionId: string,
  data: {
    language: string;
    command: string;
  },
) {
  return db.run.create({
    data: {
      artifactId,
      artifactVersionId,
      language: data.language,
      command: data.command,
      status: 'queued',
    },
  });
}

export async function completeRun(
  runId: string,
  data: {
    stdout: string;
    stderr: string;
    exitCode: number;
    status: string;
    durationMs: number;
  },
) {
  return db.run.update({
    where: { id: runId },
    data: {
      stdout: data.stdout,
      stderr: data.stderr,
      exitCode: data.exitCode,
      status: data.status,
      durationMs: data.durationMs,
    },
  });
}

export async function listRuns(artifactId: string) {
  return db.run.findMany({
    where: { artifactId },
    orderBy: { createdAt: 'desc' },
  });
}
