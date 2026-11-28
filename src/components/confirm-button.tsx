"use client";

import { useFormStatus } from "react-dom";

type Props = {
  label: string;
  confirmText?: string;
  className?: string;
};

export function ConfirmButton({
  label,
  confirmText = "Yakin ingin melanjutkan?",
  className,
}: Props) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (!window.confirm(confirmText)) event.preventDefault();
      }}
      className={className ?? "btn btn-danger btn-sm"}
    >
      {pending ? "Memproses..." : label}
    </button>
  );
}

export function SubmitButton({
  label,
  className,
}: {
  label: string;
  className?: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className={className ?? "btn"}>
      {pending ? "Menyimpan..." : label}
    </button>
  );
}
