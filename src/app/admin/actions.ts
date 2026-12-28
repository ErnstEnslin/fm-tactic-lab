"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  saveConfiguration,
  saveProject,
  setPublication,
  type OwnerClient,
} from "@/lib/data/admin";
import {
  configurationSchema,
  projectSchema,
  provenance,
  fieldErrors,
  type Fields,
} from "@/lib/domain/editor";
import { saveRun } from "@/lib/services/runs";

const identity = z.uuid();
const project = z.object({
  projectId: identity,
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
});
const targetSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("project"),
    id: identity.nullable(),
    initialTitle: z.string().optional(),
  }),
  project.extend({ kind: z.literal("configuration"), id: identity.nullable() }),
  project.extend({ kind: z.literal("run"), id: identity.nullable() }),
  z.object({
    kind: z.literal("publication"),
    id: identity,
    publish: z.boolean(),
  }),
]);
export type Target = z.infer<typeof targetSchema>;
type Outcome = { errors: Fields } | { path: string };

async function persist(
  db: OwnerClient,
  t: Target,
  fields: Fields,
): Promise<Outcome> {
  switch (t.kind) {
    case "publication": {
      if (fields.reviewed !== "on")
        return {
          errors: { reviewed: "Confirm the change to this entire project." },
        };
      const result = await setPublication(db, t.id, t.publish);
      if (result.error)
        return {
          errors: {
            form: "Publication unchanged. Reload the project and retry.",
          },
        };
      return { path: "/admin/projects?edit=" + t.id };
    }
    case "project": {
      const parsed = projectSchema.safeParse(fields);
      if (!parsed.success) return { errors: fieldErrors(parsed.error) };
      const source = provenance.safeParse(fields.provenance);
      if (!source.success)
        return {
          errors: { provenance: "Choose the source of these results." },
        };
      const { error, data } = await saveProject(
        db,
        t.id,
        parsed.data,
        source.data,
        t.initialTitle,
      );
      if (error)
        return {
          errors:
            error.code === "23505"
              ? { slug: "This project slug is in use." }
              : {
                  form: "Could not save this project. Check access and retry.",
                },
        };
      return { path: "/admin/projects?edit=" + data.id };
    }
    case "configuration": {
      const parsed = configurationSchema.safeParse(fields);
      if (!parsed.success) return { errors: fieldErrors(parsed.error) };
      const { error, data } = await saveConfiguration(db, t.id, {
        ...parsed.data,
        project_id: t.projectId,
      });
      if (error)
        return {
          errors:
            error.code === "23505"
              ? { slug: "Use a unique slug and only one baseline per project." }
              : {
                  form: "Configuration not saved. Check the project and retry.",
                },
        };
      return {
        path: "/admin/configurations?project=" + t.slug + "&edit=" + data.id,
      };
    }
    case "run": {
      const result = await saveRun(db, t.projectId, t.id, fields);
      if ("errors" in result) return { errors: result.errors };
      return { path: "/admin/runs/" + result.id + "?project=" + t.slug };
    }
  }
}

export async function submit(
  target: Target,
  _previous: Fields,
  form: FormData,
): Promise<Fields> {
  const db = await requireAdmin();
  const parsed = targetSchema.safeParse(target);
  if (!parsed.success) return { form: "Invalid record. Reopen the editor." };
  const fields: Fields = Object.create(null);
  for (const [key, value] of form) {
    if (key.startsWith("$ACTION_")) continue;
    if (typeof value !== "string" || Object.hasOwn(fields, key))
      return { form: "Invalid form data. Reload and retry." };
    fields[key] = value;
  }
  let result: Outcome;
  try {
    result = await persist(db, parsed.data, fields);
  } catch {
    return {
      form: "Unable to confirm the save. Check your connection and reload before retrying.",
    };
  }
  if ("errors" in result) return result.errors;
  // A change can affect every public aggregate and private list, including old slugs.
  revalidatePath("/", "layout");
  redirect(result.path + "&saved=1");
}
