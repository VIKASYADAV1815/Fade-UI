export type EmployeeDepartment = "Engineering" | "Design" | "Product" | "GTM";

export type EmployeeStatus = "active" | "on_leave" | "onboarding";

export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type PeopleNavTab = "directory" | "teams" | "leave" | "payroll";

export type EmpSortField = "name" | "department" | "status" | "salary" | "tenure";
export type EmpSortDir = "asc" | "desc";

export interface EmployeeRecord {
  id: string;
  empCode: string;
  name: string;
  email: string;
  initials: string;
  avatarColor: string;
  role: string;
  level: string;
  department: EmployeeDepartment;
  status: EmployeeStatus;
  workMode: WorkMode;
  location: string;
  salaryMonthlyUsd: number;
  tenureMonths: number;
  startDate: string;
  manager: string;
  equityVestedPct: number;
  rating: string;
  bankLast4: string;
}

export interface LeaveRequestRow {
  id: string;
  empId: string;
  name: string;
  initials: string;
  avatarColor: string;
  department: EmployeeDepartment;
  kind: string;
  dateRange: string;
  days: number;
  coverage: string;
}

export interface EmployeeManagementBlockProps {
  className?: string;
  accent?: string;
  soundEnabled?: boolean;
  interactive?: boolean;
  compact?: boolean;
}
