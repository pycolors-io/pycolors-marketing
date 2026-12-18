"use client";

import { useId, useRef, useState } from "react";
import { Search } from "lucide-react";
import { Button, Input, NativeSelect } from "@pycolors/ui";
import { WorkspaceMembersPanel } from "@/content/blocks/account/workspace-members";
import { WorkspaceInvitationsPanel } from "@/content/blocks/account/workspace-invitations";
import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./team.module.css";

type Member = {
  email: string;
  name: string;
  role: "owner" | "admin" | "member";
};

const initialMembers: Member[] = [
  { email: "alex@example.com", name: "Alex Morgan", role: "owner" },
  { email: "jordan@example.com", name: "Jordan Lee", role: "admin" },
  { email: "casey@example.com", name: "Casey Park", role: "member" },
];

function Members() {
  const tSite = useCopy();
  const id = useId();
  const filter = useRef<HTMLSelectElement>(null);
  const [members, setMembers] = useState(initialMembers);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("");
  const [notice, setNotice] = useState("");
  const roles = {
    owner: tSite("Owner"),
    admin: tSite("Admin"),
    member: tSite("Member"),
  };
  const search = query.trim().toLowerCase();
  const visible = members.filter(
    (member) =>
      (!role || member.role === role) &&
      (member.name.toLowerCase().includes(search) ||
        member.email.includes(search)),
  );

  function changeRole(member: Member) {
    const next = member.role === "member" ? "admin" : "member";
    setMembers(
      members.map((item) => (item === member ? { ...item, role: next } : item)),
    );
    setNotice(
      tSite("New role for {value0} — {value1}", {
        value0: member.name,
        value1: roles[next],
      }),
    );
    // The affected row leaves the filtered list with its action button.
    if (role) filter.current?.focus();
  }

  return (
    <WorkspaceMembersPanel
      id={id}
      heading={tSite("Members")}
      description={tSite("Role changes only affect this preview.")}
      roleLabel={tSite("Role")}
      statusLabel={tSite("Status")}
      emptyTitle={tSite("No team members found")}
      emptyDescription={tSite("Try a different name, email or role.")}
      actions={
        <div className={styles.controls}>
          <Input
            type="search"
            size="lg"
            className="motion-reduce:transition-none"
            autoComplete="off"
            spellCheck={false}
            label={tSite("Search team members")}
            placeholder={tSite("Name or email")}
            leftIcon={<Search size={15} aria-hidden="true" />}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setNotice("");
            }}
          />
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {tSite("Filter by role")}
            <NativeSelect
              ref={filter}
              className="h-11 shadow-none"
              value={role}
              onChange={(event) => {
                setRole(event.target.value);
                setNotice("");
              }}
            >
              <option value="">{tSite("All roles")}</option>
              {Object.entries(roles).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </NativeSelect>
          </label>
          <span role="status" className="sr-only">
            {notice ||
              tSite("Showing {value0} of {value1} members", {
                value0: visible.length,
                value1: members.length,
              })}
          </span>
        </div>
      }
      members={visible.map((member) => {
        const action =
          member.role === "member" ? tSite("Make admin") : tSite("Make member");
        return {
          id: member.email,
          name: member.name,
          secondaryText: member.email,
          role: roles[member.role],
          status: tSite("Active"),
          actions: member.role !== "owner" && (
            <Button
              type="button"
              variant="outline"
              aria-label={`${action} — ${member.name}`}
              onClick={() => changeRole(member)}
            >
              {action}
            </Button>
          ),
        };
      })}
    />
  );
}

const sentAt = "2026-04-15";
const expiresAt = "2026-04-22";
const contacts = ["mia@example.com", "sam@example.com", "ari@example.com"];

function Invitations() {
  const tSite = useCopy();
  const id = useId();
  const contact = useRef<HTMLSelectElement>(null);
  const [recipient, setRecipient] = useState(contacts[0]);
  const [pending, setPending] = useState([contacts[1]]);
  const [notice, setNotice] = useState("");
  const invited = pending.includes(recipient);
  const dates = new Intl.DateTimeFormat(
    tSite.locale === "fr" ? "fr-FR" : "en-US",
    {
      dateStyle: "medium",
      timeZone: "UTC",
    },
  );

  function invite() {
    setPending([recipient, ...pending]);
    setNotice(
      tSite("Simulated invitation added for {value0}.", { value0: recipient }),
    );
    contact.current?.focus();
  }

  function revoke(email: string) {
    setPending(pending.filter((item) => item !== email));
    setRecipient(email);
    setNotice(
      tSite("Simulated invitation revoked for {value0}.", { value0: email }),
    );
    contact.current?.focus();
  }

  return (
    <WorkspaceInvitationsPanel
      id={id}
      heading={tSite("Pending invitations")}
      description={tSite("Fictional contacts. No emails are sent.")}
      roleLabel={tSite("Role")}
      statusLabel={tSite("Status")}
      sentLabel={tSite("Sent")}
      expiresLabel={tSite("Expires")}
      emptyTitle={tSite("No pending invitations")}
      actions={
        <div className={styles.controls}>
          <label className="grid min-w-0 gap-1 text-sm font-medium">
            {tSite("Sample recipient")}
            <NativeSelect
              ref={contact}
              className="h-11 shadow-none"
              value={recipient}
              onChange={(event) => setRecipient(event.target.value)}
            >
              {contacts.map((email) => (
                <option key={email}>{email}</option>
              ))}
            </NativeSelect>
          </label>
          <Button type="button" disabled={invited} onClick={invite}>
            {invited ? tSite("Invited") : tSite("Invite")}
          </Button>
          <span role="status" className="sr-only">
            {notice}
          </span>
        </div>
      }
      invitations={pending.map((email) => ({
        id: email,
        recipient: email,
        role: tSite("Member"),
        status: tSite("Pending"),
        sentAt,
        sentAtLabel: dates.format(new Date(sentAt)),
        expiresAt,
        expiresAtLabel: dates.format(new Date(expiresAt)),
        actions: (
          <Button
            type="button"
            variant="outline"
            aria-label={tSite("Revoke invitation for {value0}", {
              value0: email,
            })}
            onClick={() => revoke(email)}
          >
            {tSite("Revoke")}
          </Button>
        ),
      }))}
    />
  );
}

export function Team() {
  return (
    <div className={styles.team}>
      <Members />
      <Invitations />
    </div>
  );
}
