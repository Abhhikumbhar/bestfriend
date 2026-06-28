export type UserRole = 'ADMIN' | 'HR_MANAGER' | 'EMPLOYEE';

export interface User {
  id: number;
  email: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  employee_id: number | null;     // Linked Employee profile PK
  employee_code: string | null;  // e.g. EMP-1002
}

export interface DepartmentSimple {
  id: number;
  name: string;
  code: string;
}

export interface EmployeeSimple {
  id: number;
  first_name: string;
  last_name: string;
  employee_id: string;
  job_title: string;
}

export interface DocumentAttachment {
  name: string;
  url: string;
  uploaded_at: string;
}

export interface Employee {
  id: number;
  user_id: number | null;
  first_name: string;
  last_name: string;
  employee_id: string;
  phone: string | null;
  personal_email: string | null;
  work_email: string | null;
  job_title: string;
  hire_date: string;
  status: 'ACTIVE' | 'TERMINATED' | 'ON_LEAVE';
  salary: number;
  profile_picture_url: string | null;
  documents: DocumentAttachment[];
  is_deleted: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  department: DepartmentSimple | null;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string | null;
  manager_id: number | null;
  manager: EmployeeSimple | null;
  employee_count: number;
}

export interface Attendance {
  id: number;
  employee_id: number;
  date: string;
  check_in: string | null;
  check_out: string | null;
  working_hours: number;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
  employee?: {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
  };
}

export interface LeaveRequest {
  id: number;
  employee_id: number;
  leave_type: 'SICK' | 'CASUAL' | 'ANNUAL' | 'MATERNITY' | 'UNPAID';
  start_date: string;
  end_date: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  approved_by: number | null;
  created_at: string;
  updated_at: string;
  employee?: {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
    job_title: string;
  };
}

export interface Payroll {
  id: number;
  employee_id: number;
  month: number;
  year: number;
  basic_salary: number;
  bonus: number;
  deductions: number;
  net_salary: number;
  status: 'PENDING' | 'PAID';
  payslip_path: string | null;
  processed_at: string | null;
  employee?: {
    id: number;
    first_name: string;
    last_name: string;
    employee_id: string;
    job_title: string;
    work_email: string | null;
  };
}

export interface Notification {
  id: number;
  user_id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuditLog {
  id: number;
  user_id: number | null;
  action: string;
  ip_address: string | null;
  user_agent: string | null;
  details: string | null;
  created_at: string;
  user?: {
    email: string;
  };
}

export interface KPIMetrics {
  total_employees: number;
  active_employees: number;
  on_leave_employees: number;
  departments_count: number;
  today_attendance_count: number;
  today_attendance_rate: number;
  pending_leaves_count: number;
  monthly_payroll_expense: number;
}

export interface ChartData {
  department_distribution: { name: string; code: string; value: number }[];
  attendance_trends: { date: string; present: number; late: number; absent: number }[];
  payroll_trends: { month: string; expense: number }[];
}

export interface DashboardData {
  kpis: KPIMetrics;
  charts: ChartData;
  activity_feed: {
    id: number;
    user: string;
    action: string;
    details: string;
    timestamp: string;
  }[];
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface LeaveBalance {
  leave_type: 'SICK' | 'CASUAL' | 'ANNUAL' | 'MATERNITY' | 'UNPAID';
  allocated: number;
  used: number;
  remaining: number;
}

