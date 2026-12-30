YaYKit has no form system of its own. [Field](/primitives/field) draws the label, the hint and the error, and you bring the values. Two ways that work well.

## With React alone

Enough for most forms. The browser keeps the values, and you read them when it's sent.

```tsx ContactForm.tsx
"use client";

import { useState, type FormEvent } from "react";
import { Button, Field, focusFirstError, Input, isEmail, Textarea, useSave } from "@yaykit/ui";

export const ContactForm = ({ onSend }: { onSend: (message: { email: string; text: string }) => Promise<void> }) => {
  const [errors, setErrors] = useState<{ email?: string; text?: string }>({});
  const { busy, error, save } = useSave("That didn't go through. Try again.");

  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const { email, text } = Object.fromEntries(new FormData(form)) as { email: string; text: string };
    const wrong = {
      ...(isEmail(email) ? {} : { email: "Enter an email like you@example.com." }),
      ...(text.trim() ? {} : { text: "Write your message first." }),
    };
    setErrors(wrong);
    if (Object.keys(wrong).length) requestAnimationFrame(() => focusFirstError(form));
    else void save(() => onSend({ email, text }));
  };

  return (
    <form noValidate onSubmit={send} className="flex flex-col gap-4">
      <Field label="Email" required error={errors.email}>
        <Input name="email" type="email" autoComplete="email" />
      </Field>
      <Field label="Message" required error={errors.text}>
        <Textarea name="text" />
      </Field>
      <Button type="submit" disabled={busy}>{busy ? "Sending…" : "Send"}</Button>
      <p role="alert">{error}</p>
    </form>
  );
};
```

## With React Hook Form

For long forms, or fields that depend on each other. Text fields take `register`. Selects, switches and date pickers need a `Controller`, because they aren't plain inputs.

```bash
npm install react-hook-form
```

```tsx ProfileForm.tsx
"use client";

import { Controller, useForm } from "react-hook-form";
import { Button, Field, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@yaykit/ui";

interface Profile {
  name: string;
  role: string;
}

export const ProfileForm = ({ onSave }: { onSave: (profile: Profile) => void }) => {
  const { register, control, handleSubmit, formState: { errors } } = useForm<Profile>({ defaultValues: { name: "", role: "" } });
  return (
    <form noValidate onSubmit={handleSubmit(onSave)} className="flex flex-col gap-4">
      <Field label="Name" required error={errors.name?.message}>
        <Input {...register("name", { required: "Tell us your name." })} />
      </Field>
      <Controller
        name="role"
        control={control}
        rules={{ required: "Pick a role." }}
        render={({ field: { value, onChange, ref } }) => (
          <Field label="Role" required error={errors.role?.message}>
            <Select value={value} onValueChange={onChange}>
              <SelectTrigger ref={ref}><SelectValue placeholder="Pick one" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="editor">Editor</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        )}
      />
      <Button type="submit">Save</Button>
    </form>
  );
};
```
