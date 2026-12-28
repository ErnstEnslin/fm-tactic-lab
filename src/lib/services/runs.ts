import { checkpointTypes, writeRun, type OwnerClient } from "@/lib/data/admin";
import { parseRun, fieldErrors, type Fields } from "@/lib/domain/editor";

/** Coordinate one edit. PostgreSQL checks project membership and commits all rows together. */
export async function saveRun(
  db: OwnerClient,
  projectId: string,
  id: string | null,
  fields: Fields,
): Promise<{ id: string } | { errors: Fields }> {
  const existing = id ? await checkpointTypes(db, id) : [];
  const parsed = parseRun(fields, existing);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { run, rows } = parsed.data;
  const result = await writeRun(
    db,
    { ...run, project_id: projectId, ...(id ? { id } : {}) },
    rows,
  );
  if (result.error || !result.data)
    return {
      errors: {
        form: "Run not saved. Check the run number is unique, the configuration belongs to this project and the checkpoint status is valid. Retry or reload the record.",
      },
    };
  return { id: result.data };
}
