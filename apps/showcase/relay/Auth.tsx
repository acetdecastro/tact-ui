import { useSave } from "../components/useSave";
import Link from "next/link";
import { useRef, useState } from "react";
import {
  ArrowLeftIcon,
  Button,
  CheckIcon,
  EyeIcon,
  EyeOffIcon,
  Field,
  IconButton,
  MonitorIcon,
  Popover,
  TextInput,
} from "@tact-ui/react";
import { DemoIndicator, FailureSimulator } from "../components/FailureSimulator";
import { Appearance } from "../components/Appearance";
import type { Identity } from "./model";
import { RelayMark } from "./RelayMark";
import "./auth.css";

const demo = { name: "Alex Reyes", workspace: "Forma Studio" };
const email = "alex@example.com";
const password = "relay-demo";

function ProjectFolder({ open }: { open: boolean }) {
  return (
    <div className="relay-auth-folder" aria-hidden="true" data-open={open}>
      <div className="relay-auth-paper" />
      <div className="relay-auth-list">
        <span>
          <CheckIcon />
        </span>
        <span>
          <CheckIcon />
        </span>
        <span />
      </div>
      <div className="relay-auth-cover">
        <RelayMark />
      </div>
    </div>
  );
}

type AuthProps = { onEnter: (identity: Identity, registered: boolean) => void };

export function Auth({ onEnter }: AuthProps) {
  const attempt = useSave("relay");
  const [register, setRegister] = useState(false);
  const [visible, setVisible] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [address, setAddress] = useState(email);
  const [secret, setSecret] = useState(password);
  const [name, setName] = useState("");
  const [workspace, setWorkspace] = useState("");
  const first = useRef<HTMLInputElement>(null);
  const second = useRef<HTMLInputElement>(null);
  const title = register ? "Create workspace" : "Sign in";
  const emailError = address.trim().toLowerCase() !== email && `Use the demo email ${email}.`;
  const passwordError = secret !== password && `Use the demo password ${password}.`;
  const nameError = !name.trim() && "Enter a display name.";
  const workspaceError = !workspace.trim() && "Enter a workspace name.";

  function resetCredentials() {
    setAddress(email);
    setSecret(password);
    setVisible(false);
    setAttempted(false);
    requestAnimationFrame(() => first.current?.focus());
  }

  return (
    <div className="relay-auth">
      <header>
        <span className="relay-auth-brand">
          <RelayMark />
          Relay
        </span>
        <Button
          nativeButton={false}
          render={<Link role="link" href="/examples" prefetch={false} />}
          variant="ghost"
        >
          <ArrowLeftIcon size={16} />
          Examples
        </Button>
        <Popover
          title="Display settings"
          align="end"
          trigger={
            <IconButton aria-label="Appearance">
              <MonitorIcon />
            </IconButton>
          }
        >
          <Appearance />
          <FailureSimulator product="relay" />
        </Popover>
      </header>
      <main id="main">
        <ProjectFolder open={register} />
        <div className="relay-entry">
          <form
            ref={attempt.bind}
            inert={attempt.pending}
            noValidate
            autoComplete="off"
            onSubmit={(event) => {
              event.preventDefault();
              setAttempted(true);
              if (register ? nameError : emailError) return first.current?.focus();
              if (register ? workspaceError : passwordError) return second.current?.focus();
              attempt.submit(() =>
                onEnter(register ? { name: name.trim(), workspace: workspace.trim() } : demo, register),
              );
            }}
          >
            <div>
              <h1 id="relay-heading" tabIndex={-1}>
                {title}
              </h1>
              <p>
                {register
                  ? "Try Relay with sample projects and teammates. No real account is created."
                  : "Use the demo account to explore Forma Studio. Signing out clears your changes."}
              </p>
            </div>
            {register ? (
              <>
                <Field label="Display name" error={attempted && nameError}>
                  <TextInput
                    required
                    ref={first}
                    value={name}
                    onValueChange={setName}
                    maxLength={60}
                    placeholder="Alex Reyes"
                  />
                </Field>
                <Field label="Workspace name" error={attempted && workspaceError}>
                  <TextInput
                    required
                    ref={second}
                    value={workspace}
                    onValueChange={setWorkspace}
                    maxLength={60}
                    placeholder="Forma Studio"
                  />
                </Field>
              </>
            ) : (
              <>
                <Field label="Email" error={attempted && emailError}>
                  <TextInput
                    type="email"
                    required
                    ref={first}
                    value={address}
                    onValueChange={setAddress}
                  />
                </Field>
                <Field label="Password" error={attempted && passwordError}>
                  <TextInput
                    required
                    ref={second}
                    type={visible ? "text" : "password"}
                    value={secret}
                    onValueChange={setSecret}
                    trailing={
                      <IconButton
                        type="button"
                        aria-label={visible ? "Hide password" : "Show password"}
                        onClick={() => setVisible(!visible)}
                      >
                        {visible ? <EyeOffIcon /> : <EyeIcon />}
                      </IconButton>
                    }
                  />
                </Field>
              </>
            )}
            <Button loading={attempt.pending} type="submit">
              {title}
            </Button>
            {attempted && !register && (emailError || passwordError) && (
              <Button type="button" variant="ghost" onClick={resetCredentials}>
                Restore demo details
              </Button>
            )}
            <div className="relay-auth-switch">
              {register ? "Prefer the demo account?" : "New to Relay?"}
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  attempt.cancel();
                  setRegister(!register);
                  resetCredentials();
                }}
              >
                {register ? "Sign in" : "Register"}
              </Button>
            </div>
          </form>
          {attempt.feedback}
          <DemoIndicator product="relay" />
        </div>
      </main>
    </div>
  );
}
