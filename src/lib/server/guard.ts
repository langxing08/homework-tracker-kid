/** Shared workspace-scope guard for parent routes. */

export async function childInWorkspace(db: D1Database, workspaceId: string, childId: string): Promise<boolean> {
  const row = await db
    .prepare(`SELECT id FROM child WHERE id = ?1 AND parent_workspace_id = ?2 AND deleted_at IS NULL`)
    .bind(childId, workspaceId)
    .first();
  return !!row;
}
