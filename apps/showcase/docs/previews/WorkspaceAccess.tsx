"use client";
import { useRef, useState } from "react";
import {
  Button,
  Dialog,
  Field,
  Inline,
  ListRow,
  Select,
  Stack,
  Status,
  TextInput,
} from "@tact-ui/react";

const roles = ["Viewer", "Editor"].map((label) => ({ label, value: label }));
type Member = { email: string; role: string; invited?: boolean };
type Workspace = { id: string; name: string; members: Member[] };

export function WorkspaceAccess({
  workspaces,
  update,
}: {
  workspaces: Workspace[];
  update(workspace: Workspace): void;
}) {
  const [active, setActive] = useState(workspaces[0]?.id);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Viewer");
  const field = useRef<HTMLInputElement>(null);
  const workspace = workspaces.find(({ id }) => id === active) ?? workspaces[0];
  if (!workspace) return <p>No workspaces available.</p>;
  const address = email.trim().toLowerCase();
  const duplicate = workspace.members.some((member) => member.email.toLowerCase() === address);

  return (
    <Stack style={{ width: "min(100%, 32rem)" }}>
      <Inline style={{ justifyContent: "space-between" }}>
        <Select
          aria-label="Workspace"
          value={workspace.id}
          onValueChange={setActive}
          options={workspaces.map(({ id, name }) => ({ label: name, value: id }))}
        />
        <Dialog
          title={`Invite to ${workspace.name}`}
          size="sm"
          initialFocus={field}
          trigger={<Button>Invite member</Button>}
          open={open}
          onOpenChange={(next) => {
            if (next) {
              setEmail("");
              setRole("Viewer");
            }
            setOpen(next);
          }}
        >
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (duplicate) return;
              update({
                ...workspace,
                members: [...workspace.members, { email: address, role, invited: true }],
              });
              setOpen(false);
            }}
          >
            <Stack>
              <Field label="Member email" error={duplicate && "This email is already on the list."}>
                <TextInput ref={field} type="email" required value={email} onValueChange={setEmail} />
              </Field>
              <Field label="Access level">
                <Select value={role} onValueChange={setRole} options={roles} />
              </Field>
              <Button type="submit" disabled={duplicate}>
                Send invitation
              </Button>
            </Stack>
          </form>
        </Dialog>
      </Inline>
      <Stack gap="none" aria-live="polite">
        {workspace.members.map((person) => (
          <ListRow
            key={person.email}
            title={person.email}
            description={person.invited ? <Status tone="warning">Invited</Status> : undefined}
            trailing={
              person.role === "Owner" ? (
                "Owner"
              ) : (
                <Select
                  size="sm"
                  aria-label={`Role for ${person.email}`}
                  value={person.role}
                  options={roles}
                  onValueChange={(next) =>
                    update({
                      ...workspace,
                      members: workspace.members.map((member) =>
                        member === person ? { ...member, role: next } : member,
                      ),
                    })
                  }
                />
              )
            }
          />
        ))}
      </Stack>
    </Stack>
  );
}

export default function WorkspaceExample() {
  const owner = { email: "mia@example.com", role: "Owner" };
  const [workspaces, setWorkspaces] = useState<Workspace[]>([
    {
      id: "studio",
      name: "Forma Studio",
      members: [owner, { email: "kai@example.com", role: "Editor" }],
    },
    { id: "press", name: "Field Press", members: [owner] },
  ]);
  return (
    <WorkspaceAccess
      workspaces={workspaces}
      update={(next) => setWorkspaces(workspaces.map((item) => (item.id === next.id ? next : item)))}
    />
  );
}
