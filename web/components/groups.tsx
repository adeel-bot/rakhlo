"use client";
import { useId, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { duplicateGroup, groupExists, groupName } from "../server/group-name";
import { saveGroup } from "../server/shop-actions";
import { Popup } from "./shared";

type Group = { id: string; name: string; products: number };
const form = z.object({ name: groupName });

function Editor({ group, save }: {
  group?: Group;
  save: typeof saveGroup;
}) {
  const [open, setOpen] = useState(false);
  const errorId = useId();
  const { register, handleSubmit, reset, setError, formState: { errors, isSubmitting } } =
    useForm<z.infer<typeof form>>({ resolver: zodResolver(form) });

  return (
    <Popup
      title={group ? "Rename" : "Add group"}
      label={group ? "Rename " + group.name : undefined}
      open={open}
      onOpenChange={(next) => {
        if (isSubmitting) return;
        if (next) reset({ name: group?.name ?? "" });
        setOpen(next);
      }}
      busy={isSubmitting}
    >
      <form noValidate onSubmit={handleSubmit(async ({ name }) => {
        const result = await save({ id: group?.id, name }).catch(() => ({
          ok: false as const, message: "Check your connection and try again.",
        }));
        if (!result.ok) {
          setError("name", { message: result.message }, { shouldFocus: true });
          toast.error(result.message);
          return;
        }
        setOpen(false);
        toast.success(group ? "Group renamed." : "Group added.");
      })}>
        <label>
          Group name
          <input {...register("name")} readOnly={isSubmitting} aria-invalid={!!errors.name}
            aria-describedby={errors.name ? errorId : undefined} />
          {errors.name && <span id={errorId} role="alert">{errors.name.message}</span>}
        </label>
        <button className="min-w-40" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="animate-spin" aria-hidden />}
          {isSubmitting ? "Saving..." : "Save group"}
        </button>
      </form>
    </Popup>
  );
}

/** The preview keeps its changes on this page only. Live rows come from the server. */
export function Groups({ rows, preview = false }: { rows: Group[]; preview?: boolean }) {
  const [sample, setSample] = useState(rows);
  const save: typeof saveGroup = preview ? async ({ id, name }) => {
    if (groupExists(sample, name, id))
      return { ok: false, message: duplicateGroup };
    setSample(id ? sample.map((g) => g.id === id ? { ...g, name } : g)
      : [...sample, { id: crypto.randomUUID(), name, products: 0 }]);
    return { ok: true, value: undefined };
  } : saveGroup;
  return (
    <main className="desk">
      <div className="between">
        <h1>Groups</h1>
        <Editor save={save} />
      </div>
      {preview && <p>Sample groups. Changes last until you leave this page.</p>}
      <table>
        <thead><tr><th>Group</th><th>Products</th><th>Action</th></tr></thead>
        <tbody>
          {(preview ? sample : rows).map((g) => (
            <tr key={g.id}>
              <td>
                <Link className="wrap-anywhere" href={"/shelf/" + encodeURIComponent(g.name)}>
                  {g.name}
                </Link>
              </td>
              <td>{g.products}</td>
              <td><Editor group={g} save={save} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}
