"use client";
import { money } from "./catalogue";
import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import Link from "next/link";
type Field = {
  label: string;
  options?: string[];
  value?: string;
  kind?: "email" | "number" | "tel" | "file" | "text";
  max?: number;
  min?: number;
};
export const address: Field[] = [
  { label: "Full name" },
  { label: "Street and house number" },
  { label: "City" },
  { label: "Phone", kind: "tel" },
];
export function SampleForm({
  fields,
  action,
  success,
  after,
  onSave,
  send,
}: {
  fields: Field[];
  action: string;
  success: string;
  after?: [string, string];
  onSave?: (v: Record<string, string>) => void;
  /** Sends to the server. A failed send keeps what was typed. */
  send?: (
    v: Record<string, string>,
  ) => Promise<{ ok: true } | { ok: false; message: string }>;
}) {
  const id = useId();
  const [done, set] = useState<Record<string, string> | null>(null);
  const shape: Record<string, z.ZodType<string, string>> = {};
  fields.forEach(({ label, kind, options, max, min }, i) => {
    if (kind === "file") return;
    const required = z
      .string()
      .trim()
      .min(1, "Enter " + label.toLowerCase() + ".");
    shape["f" + i] = options
      ? z
          .string()
          .refine(
            (v) => options.includes(v),
            "Choose " + label.toLowerCase() + ".",
          )
      : kind === "email"
        ? z.email("Enter a valid email address.")
        : kind === "tel"
          ? required.regex(
              /^((\+92|0)3\d{9})$/,
              "Use 03 followed by nine digits.",
            )
          : kind === "number"
            ? required.refine(
                (v) =>
                  Number.isInteger(+v) &&
                  +v >= (min ?? 1) &&
                  +v <= (max ?? 9999999),
                "Enter a whole number from " +
                  (min ?? 1) +
                  " to " +
                  (max ?? 9999999) +
                  ".",
              )
            : required.max(
                max ?? 100,
                "Use at most " + (max ?? 100) + " characters.",
              );
  });
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Record<string, string>>({
    resolver: zodResolver(z.object(shape)),
  });
  if (done)
    return (
      <div className="w-full wrap-anywhere" role="status">
        <p>{success}</p>
        <ul>
          {Object.entries(done).map(([k, value]) => (
            <li key={k}>
              {fields[Number(k.slice(1))].label} ·{" "}
              {fields[Number(k.slice(1))].label === "Price in rupees"
                ? money(Number(value))
                : value}
            </li>
          ))}
        </ul>
        {after ? (
          <Link className="btn" href={after[0]}>
            {after[1]}
          </Link>
        ) : (
          <button className="plain" onClick={() => set(null)}>
            Back to form
          </button>
        )}
      </div>
    );
  return (
    <form
      noValidate
      onSubmit={handleSubmit(async (v) => {
        if (send) {
          const result = await send(v).catch(() => ({
            ok: false as const,
            message: "That didn’t work. Check your connection and try again.",
          }));
          if (result.ok) toast.success(success);
          else toast.error(result.message);
          return;
        }
        onSave?.(v);
        set(v);
        toast.success(success);
      })}
    >
      {fields.map(({ label, options, value, kind }, i) => {
        const key = "f" + i,
          error = errors[key],
          props = {
            ...register(key),
            defaultValue: value ?? "",
            "aria-invalid": !!error,
            "aria-describedby": error ? id + key : undefined,
          };
        return (
          <label key={key}>
            {label}
            {options ? (
              <select {...props}>
                <option value="">Choose one</option>
                {options.map((o, n) => (
                  <option key={n}>{o}</option>
                ))}
              </select>
            ) : kind === "file" ? (
              <input type="file" accept="image/*" />
            ) : (
              <input type={kind || "text"} {...props} />
            )}
            {error && (
              <span role="alert" id={id + key}>
                {error.message}
              </span>
            )}
          </label>
        );
      })}
      <button disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="animate-spin" />
            Saving...
          </>
        ) : (
          action
        )}
      </button>
    </form>
  );
}
