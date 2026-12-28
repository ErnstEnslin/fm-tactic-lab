import { workspace } from "@/lib/data/admin";
import { RunEditor } from "@/components/admin/run-editor";
import { EmptyDesk } from "@/components/admin/workspace";
export const metadata = { title: "New run" };
export default async function Page({
  searchParams,
}: PageProps<"/admin/runs/new">) {
  const desk = await workspace(await searchParams);
  return desk ? <RunEditor desk={desk} /> : <EmptyDesk />;
}
