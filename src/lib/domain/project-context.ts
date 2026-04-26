export type ProjectContextInput = {
  label: string;
  rootPath: string;
};

export function normalizeProjectContext(input: ProjectContextInput) {
  return {
    label: input.label.trim(),
    rootPath: input.rootPath.trim(),
    isAttached: true,
  };
}
