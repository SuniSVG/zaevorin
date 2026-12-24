import {
  Broom,
  ChartPieSlice,
  FirstAidKit,
  HardDrives,
  Lightning,
  Lock,
  Rocket,
  ShieldCheck,
  SquaresFour,
  Trash,
  TreeStructure,
  type Icon,
} from "@phosphor-icons/react";

export type PageKey =
  | "overview"
  | "security"
  | "quick"
  | "deep"
  | "tree"
  | "uninst"
  | "lag"
  | "startup"
  | "manager"
  | "privacy"
  | "doctor"
  | "health";

export interface NavItem {
  key: PageKey;
  label: string;
  icon: Icon;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Nhóm điều hướng theo mục đích: giám sát → bảo mật → dọn dẹp → tối ưu. */
export const NAV_GROUPS: NavGroup[] = [
  {
    title: "Giám sát",
    items: [{ key: "overview", label: "Tổng quan", icon: SquaresFour }],
  },
  {
    title: "Bảo mật",
    items: [
      { key: "security", label: "Trung tâm bảo mật", icon: ShieldCheck, badge: "MỚI" },
      { key: "privacy", label: "Quyền riêng tư", icon: Lock },
    ],
  },
  {
    title: "Dọn dẹp",
    items: [
      { key: "quick", label: "Dọn nhanh", icon: Broom },
      { key: "deep", label: "Dọn chuyên sâu", icon: ChartPieSlice },
      { key: "tree", label: "Cây thư mục", icon: TreeStructure },
      { key: "uninst", label: "Gỡ tận gốc 9 tầng", icon: Trash, badge: "PRO" },
    ],
  },
  {
    title: "Tối ưu & Hệ thống",
    items: [
      { key: "lag", label: "Fix Lag & RAM", icon: Lightning },
      { key: "manager", label: "Tiến trình & Dịch vụ", icon: SquaresFour },
      { key: "startup", label: "Khởi động", icon: Rocket },
      { key: "doctor", label: "Bác sĩ Windows", icon: FirstAidKit },
      { key: "health", label: "Tình trạng", icon: HardDrives },
    ],
  },
];

/** Danh sách phẳng theo thứ tự hiển thị — dùng cho phím tắt Ctrl+1…9. */
export const NAV_FLAT: NavItem[] = NAV_GROUPS.flatMap((g) => g.items);
