"use client";
import { useRef, useState, type FormEvent } from "react";
import {
  Button,
  Field,
  Heading,
  Inline,
  MailIcon,
  Notice,
  Stack,
  Text,
  TextInput,
} from "@tact-ui/react";

interface SignInService {
  sendCode(email: string): Promise<void>;
  verifyCode(email: string, code: string): Promise<boolean>;
  saveName(name: string): Promise<void>;
}

export function SignIn({ service, sampleCode }: { service: SignInService; sampleCode?: string }) {
  const [step, setStep] = useState<"email" | "code" | "profile" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [pending, setPending] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const field = useRef<HTMLInputElement>(null);

  function rejectInput(message: string) {
    setFieldError(message);
    // Wait until the error describes the input. Leave focus alone if the user moved on.
    requestAnimationFrame(() => {
      const input = field.current;
      if (document.activeElement === document.body || input?.form?.contains(document.activeElement)) {
        input?.focus();
      }
    });
  }

  function move(next: typeof step) {
    setError("");
    setFieldError("");
    setCode("");
    setStep(next);
    requestAnimationFrame(() => heading.current?.focus());
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (pending) return;
    setError("");
    setFieldError("");
    setPending(true);
    try {
      if (step === "email") {
        await service.sendCode(email);
        move("code");
      } else if (step === "code") {
        if (await service.verifyCode(email, code)) move("profile");
        else rejectInput("Check the code or request a new one.");
      } else if (step === "profile") {
        if (!name.trim()) {
          rejectInput("Enter your display name.");
          return;
        }
        await service.saveName(name.trim());
        move("done");
      }
    } catch {
      setError("We couldn’t complete this step. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} style={{ width: "min(100%, 23rem)" }}>
      <Stack>
        <Heading level={3} ref={heading} tabIndex={-1}>
          {step === "email" && "Sign in by email"}
          {step === "code" && "Enter your code"}
          {step === "profile" && "Set up your profile"}
          {step === "done" && `Welcome, ${name.trim()}`}
        </Heading>
        {step === "email" && (
          <Field label="Email address">
            <TextInput
              type="email"
              autoComplete="email"
              required
              readOnly={pending}
              leading={<MailIcon size={16} />}
              value={email}
              onValueChange={setEmail}
              placeholder="mia@example.com"
            />
          </Field>
        )}
        {step === "code" && (
          <Field
            label="Six-digit code"
            hint={sampleCode ? `Preview code for ${email} · ${sampleCode}` : `Sent to ${email}`}
            error={fieldError}
          >
            <TextInput
              ref={field}
              autoComplete="one-time-code"
              inputMode="numeric"
              pattern="[0-9]{6}"
              required
              readOnly={pending}
              maxLength={6}
              value={code}
              onValueChange={(next) => {
                setFieldError("");
                setCode(next);
              }}
            />
          </Field>
        )}
        {step === "profile" && (
          <Field label="Display name" hint="Shown to your teammates" error={fieldError}>
            <TextInput
              ref={field}
              required
              autoComplete="name"
              maxLength={60}
              readOnly={pending}
              value={name}
              onValueChange={(next) => {
                setFieldError("");
                setName(next);
              }}
            />
          </Field>
        )}
        {step === "done" ? (
          <Text tone="secondary">Your workspace is ready.</Text>
        ) : (
          <Inline gap="sm">
            <Button type="submit" loading={pending} focusableWhenDisabled>
              {step === "email" ? "Send code" : step === "code" ? "Verify code" : "Save profile"}
            </Button>
            {step === "code" && (
              <Button type="button" variant="ghost" disabled={pending} onClick={() => move("email")}>
                Start over
              </Button>
            )}
          </Inline>
        )}
        <Notice tone="error" message={error} />
      </Stack>
    </form>
  );
}

export default function SignInExample() {
  const sampleCode = "381504";
  return (
    <SignIn
      sampleCode={sampleCode}
      service={{
        sendCode: async () => {},
        verifyCode: async (_, code) => code === sampleCode,
        saveName: async () => {},
      }}
    />
  );
}
