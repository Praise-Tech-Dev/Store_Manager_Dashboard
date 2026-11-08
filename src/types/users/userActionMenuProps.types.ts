import type { DashboardUser } from "../user.types";

export interface UserActionMenuProps {
  user: DashboardUser;
  onEdit: (user: DashboardUser) => void;
  onSuspend: (user: DashboardUser) => void;
  onUnsuspend?: (user: DashboardUser) => void;
  onDelete: (user: DashboardUser) => void;
}
