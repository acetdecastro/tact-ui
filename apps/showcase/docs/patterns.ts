import type { PatternName } from "./routes.ts";

type Pattern = {
  description: string;
  usage: string;
  aliases: string;
};

export const patterns: Record<PatternName, Pattern> = {
  "Sign in and setup": {
    description:
      "Join a workspace with an email code, then set a display name. This preview uses a sample code and sends no email.",
    usage:
      "Supply your own sign-in service. Issue and verify the code on your server, create the session there and authorize workspace access before saving the profile.",
    aliases: "authentication login register onboarding passwordless verification otp",
  },
  "Profile settings": {
    description:
      "Edit a public name and email preferences together. Save the changes or discard the draft to restore the last saved profile.",
    usage:
      "Pass in the current profile and return the updated profile from your save function. Keep the draft available when saving fails. Key the form by account ID when switching users.",
    aliases: "account preferences user notifications",
  },
  "Workspace access": {
    description:
      "Switch workspaces, change a teammate’s role or invite someone to join. Invitations stay in this preview.",
    usage:
      "Keep each roster keyed by workspace ID. Check permissions on the server before committing a role change or sending an invitation. Refresh the affected roster after approval.",
    aliases: "organization team membership invite roles permissions management",
  },
  "Billing and plans": {
    description:
      "Compare monthly and annual subscriptions for your team. Review the next bill before confirming a change. No payment is collected.",
    usage:
      "Replace the sample prices with a quote from your billing service, including tax and the effective date. Confirm the quote once and render the subscription returned by the service.",
    aliases: "subscription payments pricing invoice seats checkout",
  },
  "Application shell": {
    description:
      "Move between sections in a persistent sidebar. At phone widths the same destinations open in a drawer.",
    usage:
      "Give the shell your destinations and content. For separate pages, use links with real URLs, derive the current section from the router and move focus to the new page heading.",
    aliases: "responsive layout navigation sidebar drawer app shell",
  },
  "Search and filters": {
    description:
      "Find an invoice by customer or number, then narrow the results by payment status. Clear a single filter or start over.",
    usage:
      "Supply the full collection before filtering and pagination. For remote results, pass the query and statuses to the server and ignore superseded responses.",
    aliases: "filtering find query results empty state",
  },
  "File attachments": {
    description:
      "Choose several files, review their sizes and remove unwanted items before uploading. Files stay on this device in the preview.",
    usage:
      "Send the FormData to your upload endpoint. Enforce file limits and content checks on the server. Resolve only when all files are accepted and retain the selection on failure.",
    aliases: "uploads file picker documents",
  },
  "Conflicting edits": {
    description:
      "Edit the shift handoff and save it. Another host has already changed the note. Compare both versions, then keep the latest or revise your draft before replacing it.",
    usage:
      "Key the form by record ID. Check write access and compare the submitted version atomically on your server. Return the current note and version on conflict, or forbidden if edit access ended. Reject network failures so the draft stays available for retry.",
    aliases: "concurrent editing conflict resolution stale writes version merge sync permissions handoff",
  },
  "Offline recovery": {
    description:
      "Try saving a draft through a failed request. Go offline, keep editing and reconnect to retry without losing your changes.",
    usage:
      "Connect the editor to your save function and remove the simulated failure. Use the browser’s network signal as a hint. Only a successful response confirms a save. This draft lives in memory until you leave.",
    aliases: "error handling recovery retry network reconnect connection failure",
  },
};
