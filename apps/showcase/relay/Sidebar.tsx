import {
  Button,
  ChartBarIcon,
  CheckIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  CircleCheckIcon,
  Dialog,
  Drawer,
  FolderIcon,
  IconButton,
  LayoutDashboardIcon,
  Menu,
  MenuIcon,
  MonitorIcon,
  SidebarIcon,
  scrollbarRef,
  Tooltip,
  TooltipProvider,
  UndoIcon,
} from "@tact-ui/react";
import { tokens } from "@tact-ui/tokens";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ComponentProps, useId, useRef, useState } from "react";
import { Appearance } from "../components/Appearance";
import { type Destination, projectsHref, relayHref, reportHref, reports, tasksHref } from "./links";
import { initials, type Session } from "./model";
import { RelayMark } from "./RelayMark";

// The rows and toggle have different insets. Keep all popups 8px beyond the sidebar.
const rowOffset = 21;
const toggleOffset = 25;

const destinations = [
  ["overview", "Overview", relayHref, LayoutDashboardIcon],
  ["projects", "Projects", projectsHref(), FolderIcon],
  ["tasks", "Tasks", tasksHref(), CircleCheckIcon],
] as const;

type SidebarProps = {
  route: Destination;
  session: Session;
  toggleSidebar: () => void;
  toggleReports: () => void;
  undo: () => void;
  signOut: () => void;
};

function Brand() {
  return (
    <span className="relay-brand">
      <RelayMark />
      Relay
    </span>
  );
}

// Both the tooltip and the menu use the same focusable button.
function ReportsTrigger(props: ComponentProps<typeof Button>) {
  return (
    <Tooltip content="Reports" side="right" sideOffset={rowOffset}>
      <Button {...props} variant="ghost" aria-label="Reports">
        <ChartBarIcon />
      </Button>
    </Tooltip>
  );
}

type NavigationProps = Omit<SidebarProps, "toggleSidebar"> & { onNavigate?: () => void };

function ReportLinks({
  route,
  session: { reportsOpen = true, collapsed },
  toggleReports,
  onNavigate,
}: Omit<NavigationProps, "signOut" | "undo">) {
  const router = useRouter();
  const id = useId();
  const current = route.view === "reports" ? route.report.id : null;
  if (collapsed && !onNavigate) {
    return (
      <Menu
        side="right"
        align="start"
        sideOffset={rowOffset}
        trigger={<ReportsTrigger data-active={!!current} />}
        items={[
          { type: "label", label: "Reports" },
          ...reports.map((report) => ({
            label: report.label,
            icon: current === report.id ? <CheckIcon size={16} /> : undefined,
            onClick: () => {
              if (!reportsOpen) toggleReports();
              router.push(reportHref(report.id));
            },
          })),
        ]}
      />
    );
  }

  return (
    <div className="relay-reports-nav">
      <Button
        variant="ghost"
        aria-controls={id}
        aria-expanded={reportsOpen}
        data-active={!!current && !reportsOpen}
        onClick={toggleReports}
      >
        <ChartBarIcon />
        <span>Reports</span>
        <ChevronRightIcon size={16} className="relay-caret" />
      </Button>
      <div className="relay-subnav" id={id} inert={!reportsOpen}>
        <ul aria-label="Reports">
          {reports.map((report) => (
            <li key={report.id}>
              <Link
                href={reportHref(report.id)}
                tabIndex={0}
                onNavigate={onNavigate}
                aria-current={current === report.id ? "page" : undefined}
              >
                {report.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function Navigation({ route, session, toggleReports, undo, signOut, onNavigate }: NavigationProps) {
  const { workspace, collapsed } = session;
  const compact = !onNavigate && collapsed;
  const [settings, setSettings] = useState(false);
  const account = useRef<HTMLButtonElement>(null);
  const member = workspace.members[0];
  return (
    <>
      <nav aria-label="Relay" className="relay-nav">
        {destinations.map(([key, label, href, Icon]) => {
          const link = (
            <Button
              key={key}
              variant="ghost"
              nativeButton={false}
              render={<Link role="link" href={href} onNavigate={onNavigate} />}
              aria-current={route.view === key ? "page" : undefined}
              aria-label={label}
            >
              <Icon />
              {!compact && <span>{label}</span>}
            </Button>
          );
          return compact ? (
            <Tooltip content={label} key={key} side="right" sideOffset={rowOffset}>
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
        <ReportLinks
          route={route}
          session={session}
          toggleReports={toggleReports}
          onNavigate={onNavigate}
        />
      </nav>
      <Menu
        align={compact ? "end" : "start"}
        side={compact ? "right" : "top"}
        sideOffset={compact ? rowOffset : undefined}
        trigger={
          <Button variant="ghost" className="relay-account" ref={account}>
            <span className="sr-only">Account menu</span>
            <span className="relay-initials">{initials(member.name)}</span>
            {!compact && (
              <>
                <span className="relay-identity">
                  <span>{member.name}</span>
                  <small>{workspace.name}</small>
                </span>
                <ChevronUpIcon size={16} />
              </>
            )}
          </Button>
        }
        items={[
          ...(session.undo
            ? [
                {
                  label: "Undo last change",
                  icon: <UndoIcon size={16} />,
                  onClick: () => {
                    onNavigate?.();
                    undo();
                  },
                },
              ]
            : []),
          {
            label: "Display settings",
            icon: <MonitorIcon size={16} />,
            onClick: () => setSettings(true),
          },
          { label: "All examples", href: "/examples" },
          { type: "separator" },
          { label: "Sign out", onClick: signOut },
        ]}
      />
      <Dialog title="Display settings" open={settings} onOpenChange={setSettings} finalFocus={account}>
        <Appearance />
        <p className="tact-description">
          This demo uses 16 May 2027. Changes stay in this tab until you sign out.
        </p>
      </Dialog>
    </>
  );
}

export function Sidebar(props: SidebarProps) {
  const [open, setOpen] = useState(false);
  const navigating = useRef(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const { collapsed } = props.session;
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <>
      <TooltipProvider delay={collapsed ? tokens.light["duration.press"] : undefined}>
        <aside className="relay-sidebar tact-scrollbar" ref={scrollbarRef}>
          <div className="relay-sidebar-head">
            {!collapsed && <Brand />}
            <Tooltip
              content={label}
              side={collapsed ? "right" : undefined}
              sideOffset={collapsed ? toggleOffset : undefined}
            >
              <IconButton onClick={props.toggleSidebar} aria-label={label} aria-expanded={!collapsed}>
                <SidebarIcon />
              </IconButton>
            </Tooltip>
          </div>
          <Navigation {...props} />
        </aside>
      </TooltipProvider>
      <header className="relay-mobile">
        <Drawer
          open={open}
          onOpenChange={(value) => {
            navigating.current = false;
            setOpen(value);
          }}
          trigger={
            <IconButton aria-label="Open navigation" ref={trigger}>
              <MenuIcon size={24} />
            </IconButton>
          }
          finalFocus={() =>
            navigating.current ? document.getElementById("relay-heading") : trigger.current
          }
          side="left"
          size="sm"
          title={<Brand />}
          className="relay-drawer"
        >
          <Navigation
            {...props}
            onNavigate={() => {
              navigating.current = true;
              setOpen(false);
            }}
          />
        </Drawer>
        <Brand />
      </header>
    </>
  );
}
