"use client";

import { useFormStatus } from "react-dom";

/* Ein Absendeknopf, der während des Speicherns gesperrt ist. */
export function Knopf({ children, ...rest }: React.ComponentProps<"button">) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" {...rest} disabled={pending}>
      {children}
    </button>
  );
}
