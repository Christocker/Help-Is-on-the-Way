"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "@/components/ui/Button";

/** Submit button that shows progress for exactly as long as its form's action runs. */
export function SubmitButton(props: Omit<ButtonProps, "type" | "isLoading">) {
  const { pending } = useFormStatus();
  return <Button type="submit" isLoading={pending} {...props} />;
}
