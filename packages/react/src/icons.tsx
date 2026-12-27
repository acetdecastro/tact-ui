"use client";
import { useSyncExternalStore, type Ref } from "react";
import { tokens, type IconSize } from "@tact-ui/tokens";
import { cn } from "./lib/utils.js";
import {
  BookOpen as LayeredBook,
  Invoice as LayeredInvoice,
  Lock as LayeredLock,
} from "kubai-icons-react";
import { Lock as DuotoneLock, Settings as DuotoneSettings } from "kubai-icons-react/duotone";
import {
  type KubaiIconComponent,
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
  Copy,
  Download,
  History,
  Invoice,
  LayoutDashboard,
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
function watchMotion(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}
const noop = () => () => {};
const still = () => true;
const reduce = () => window.matchMedia(query).matches;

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
export const CopyIcon = /* @__PURE__ */ glyph(Copy);
export const DownloadIcon = /* @__PURE__ */ glyph(Download);
export const HistoryIcon = /* @__PURE__ */ glyph(History);
export const InvoiceIcon = /* @__PURE__ */ glyph(Invoice);
export const LayoutDashboardIcon = /* @__PURE__ */ glyph(LayoutDashboard);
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
export const DuotoneLockIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneLock,
  false,
);
export const DuotoneSettingsIcon: (props: IconProps) => React.JSX.Element = /* @__PURE__ */ glyph(
  DuotoneSettings,
  false,
);
