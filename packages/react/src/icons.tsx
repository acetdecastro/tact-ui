"use client";
import { useSyncExternalStore, type Ref } from "react";
import { tokens, type IconSize } from "@tact-ui/tokens";
import { cn } from "./lib/utils.js";
import {
  BookOpen as LayeredBook,
  Invoice as LayeredInvoice,
  Lock as LayeredLock,
} from "kubai-icons-react";
import {
  Calendar as DuotoneCalendar,
  History as DuotoneHistory,
  Invoice as DuotoneInvoice,
  LayoutDashboard as DuotoneLayoutDashboard,
  Folder as DuotoneFolder,
  CircleCheck as DuotoneCircleCheck,
  ChartBar as DuotoneChartBar,
  TriangleAlert as DuotoneTriangleAlert,
  Trash as DuotoneTrash,
  CircleX as DuotoneCircleX,
  Info as DuotoneInfo,
  Lock as DuotoneLock,
  Settings as DuotoneSettings,
} from "kubai-icons-react/duotone";
import {
  type KubaiIconComponent,
  TriangleAlert,
  Bell,
  CircleCheck,
  Pencil,
  ExternalLink,
  Eye,
  EyeOff,
  Filter,
  Folder,
  Sidebar,
  Info,
  Mail,
  Minus,
  Palette,
  Undo,
  Upload,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  BookOpen,
  Calendar,
  ChartBar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUpDown,
  Command,
  CornerDownLeft,
  Copy,
  Download,
  History,
  Invoice,
  LayoutDashboard,
  LayoutGrid,
  LayoutList,
  Lock,
  Menu,
  Monitor,
  Moon,
  MoreHorizontal,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Sun,
  Trash,
  Users,
  X,
} from "kubai-icons-react/line";

export type { IconSize };
export interface IconProps {
  size?: IconSize;
  title?: string;
  color?: string;
  motion?: boolean;
  className?: string;
  ref?: Ref<SVGSVGElement>;
}
export interface LineIconProps extends IconProps {
  strokeWidth?: number;
}

const query = "(prefers-reduced-motion: reduce)";
const motionSubscribers = new Set<() => void>();
let motionQuery: MediaQueryList | undefined;
function preference() {
  motionQuery ??= window.matchMedia(query);
  return motionQuery;
}
function notifyMotion() {
  for (const notify of motionSubscribers) notify();
}
function watchMotion(update: () => void) {
  if (!motionSubscribers.size) preference().addEventListener("change", notifyMotion);
  motionSubscribers.add(update);
  return () => {
    motionSubscribers.delete(update);
    if (!motionSubscribers.size) {
      motionQuery?.removeEventListener("change", notifyMotion);
      motionQuery = undefined;
    }
  };
}
const noop = () => () => {};
const still = () => true;
const reduce = () => preference().matches;

function glyph(Glyph: KubaiIconComponent, line = true, marker?: string) {
  return function Icon({
    size = tokens.light["icon.control"],
    color = "currentColor",
    motion = false,
    strokeWidth,
    ...props
  }: LineIconProps) {
    const reduced = useSyncExternalStore(motion ? watchMotion : noop, motion ? reduce : still, still);
    return (
      <Glyph
        {...props}
        className={marker ? cn(marker, props.className) : props.className}
        size={tokens.light[`icon.${size}`]}
        color={color}
        strokeWidth={line ? (strokeWidth ?? tokens.light["icon.stroke"]) : undefined}
        trigger={motion && !reduced ? "parent" : "none"}
        active={false}
      />
    );
  };
}
export const AlertTriangleIcon = /* @__PURE__ */ glyph(TriangleAlert);
export const BellIcon = /* @__PURE__ */ glyph(Bell);
export const CircleCheckIcon = /* @__PURE__ */ glyph(CircleCheck);
export const EditIcon = /* @__PURE__ */ glyph(Pencil);
export const ExternalLinkIcon = /* @__PURE__ */ glyph(ExternalLink);
export const EyeIcon = /* @__PURE__ */ glyph(Eye);
export const EyeOffIcon = /* @__PURE__ */ glyph(EyeOff);
export const FilterIcon = /* @__PURE__ */ glyph(Filter);
export const FolderIcon = /* @__PURE__ */ glyph(Folder);
export const SidebarIcon = /* @__PURE__ */ glyph(Sidebar);
export const InfoIcon = /* @__PURE__ */ glyph(Info);
export const MailIcon = /* @__PURE__ */ glyph(Mail);
export const MinusIcon = /* @__PURE__ */ glyph(Minus);
export const PaletteIcon = /* @__PURE__ */ glyph(Palette);
export const UndoIcon = /* @__PURE__ */ glyph(Undo);
export const UploadIcon = /* @__PURE__ */ glyph(Upload);
export const ArrowDownIcon = /* @__PURE__ */ glyph(ArrowDown);
export const ArrowLeftIcon = /* @__PURE__ */ glyph(ArrowLeft);
export const ArrowRightIcon = /* @__PURE__ */ glyph(ArrowRight);
export const ArrowUpIcon = /* @__PURE__ */ glyph(ArrowUp);
export const ArrowUpRightIcon = /* @__PURE__ */ glyph(ArrowUpRight);
export const BookOpenIcon = /* @__PURE__ */ glyph(BookOpen);
export const CalendarIcon = /* @__PURE__ */ glyph(Calendar);
export const ChartBarIcon = /* @__PURE__ */ glyph(ChartBar);
export const CheckIcon = /* @__PURE__ */ glyph(Check, true, "tact-check");
export const ChevronDownIcon = /* @__PURE__ */ glyph(ChevronDown);
export const ChevronLeftIcon = /* @__PURE__ */ glyph(ChevronLeft);
export const ChevronRightIcon = /* @__PURE__ */ glyph(ChevronRight);
export const ChevronUpIcon = /* @__PURE__ */ glyph(ChevronUp);
export const ChevronsUpDownIcon = /* @__PURE__ */ glyph(ChevronsUpDown);
export const CommandIcon = /* @__PURE__ */ glyph(Command);
export const CornerDownLeftIcon = /* @__PURE__ */ glyph(CornerDownLeft);
export const CopyIcon = /* @__PURE__ */ glyph(Copy);
export const DownloadIcon = /* @__PURE__ */ glyph(Download);
export const HistoryIcon = /* @__PURE__ */ glyph(History);
export const InvoiceIcon = /* @__PURE__ */ glyph(Invoice);
export const LayoutDashboardIcon = /* @__PURE__ */ glyph(LayoutDashboard);
export const LayoutGridIcon = /* @__PURE__ */ glyph(LayoutGrid);
export const LayoutListIcon = /* @__PURE__ */ glyph(LayoutList);
export const LockIcon = /* @__PURE__ */ glyph(Lock);
export const MenuIcon = /* @__PURE__ */ glyph(Menu);
export const MonitorIcon = /* @__PURE__ */ glyph(Monitor);
export const MoonIcon = /* @__PURE__ */ glyph(Moon);
export const MoreHorizontalIcon = /* @__PURE__ */ glyph(MoreHorizontal);
export const PlusIcon = /* @__PURE__ */ glyph(Plus);
export const RotateCcwIcon = /* @__PURE__ */ glyph(RotateCcw);
export const SearchIcon = /* @__PURE__ */ glyph(Search);
export const SettingsIcon = /* @__PURE__ */ glyph(Settings);
export const SunIcon = /* @__PURE__ */ glyph(Sun);
export const TrashIcon = /* @__PURE__ */ glyph(Trash);
export const UsersIcon = /* @__PURE__ */ glyph(Users);
export const XIcon = /* @__PURE__ */ glyph(X);
export const LayeredBookIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  LayeredBook,
  false,
);
export const LayeredInvoiceIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  LayeredInvoice,
  false,
);
export const LayeredLockIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  LayeredLock,
  false,
);
export const DuotoneCalendarIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneCalendar,
  false,
  "tact-duotone",
);
export const DuotoneHistoryIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneHistory,
  false,
  "tact-duotone",
);
export const DuotoneInvoiceIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneInvoice,
  false,
  "tact-duotone",
);
export const DuotoneLayoutDashboardIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneLayoutDashboard,
  false,
  "tact-duotone",
);
export const DuotoneFolderIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneFolder,
  false,
  "tact-duotone",
);
export const DuotoneCircleCheckIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneCircleCheck,
  false,
  "tact-duotone",
);
export const DuotoneChartBarIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneChartBar,
  false,
  "tact-duotone",
);
export const DuotoneAlertTriangleIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneTriangleAlert,
  false,
  "tact-duotone",
);
export const DuotoneTrashIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneTrash,
  false,
  "tact-duotone",
);
export const DuotoneCircleXIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneCircleX,
  false,
  "tact-duotone",
);
export const DuotoneInfoIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneInfo,
  false,
  "tact-duotone",
);
export const DuotoneLockIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneLock,
  false,
  "tact-duotone",
);
export const DuotoneSettingsIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneSettings,
  false,
  "tact-duotone",
);
