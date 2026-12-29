"use client";

import { useActionState, useState } from "react";
import { Notice } from "@/components/ui/Feedback";
import { Input } from "@/components/ui/Field";
import { PhoneInput } from "@/components/ui/PhoneInput";
import { SubmitButton } from "@/components/ui/SubmitButton";
import type { Profile } from "@/lib/types";
import { uppercaseName } from "@/lib/utils";
import { updateProfile } from "./actions";

export function ProfileForm({ profile }: { profile: Profile }) {
  const [message, action] = useActionState(updateProfile, null);
  const [fullName, setFullName] = useState(profile.full_name);
  const [phone, setPhone] = useState(profile.contact_number ?? "");

  return (
    <form action={action} className="space-y-4">
      <Input
        id="full_name"
        name="full_name"
        label="Full Name"
        value={fullName}
        onChange={(e) => setFullName(uppercaseName(e.target.value))}
        autoComplete="name"
        required
      />
      <Input id="email" label="Email" value={profile.email} disabled hint="Email cannot be changed." />
      <PhoneInput
        id="phone"
        label="Contact Number"
        value={phone}
        onChange={setPhone}
        hint="Your Philippine mobile number."
      />
      <input type="hidden" name="contact_number" value={phone} />
      {message && <Notice type={message.type}>{message.text}</Notice>}
      <SubmitButton className="w-full sm:w-auto">Save Changes</SubmitButton>
    </form>
  );
}
