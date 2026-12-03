/**
 * HR Management System — Mock data (temporary).
 * Will be replaced by API/DB integration later.
 */

export interface StatCard {
  id: string;
  title: string;
  value: number;
  icon: string;
  accent: "blue" | "violet" | "green" | "amber";
  hint: string;
}

export const stats: StatCard[] = [
  {
    id: "total-employees",
    title: "Total Employees",
    value: 128,
    icon: "👥",
    accent: "blue",
    hint: "+12 this month",
  },
  {
    id: "departments",
    title: "Departments",
    value: 8,
    icon: "🏢",
    accent: "violet",
    hint: "4 divisions",
  },
  {
    id: "present-today",
    title: "Present Today",
    value: 114,
    icon: "✅",
    accent: "green",
    hint: "89% attendance",
  },
  {
    id: "pending-leaves",
    title: "Pending Leave Requests",
    value: 6,
    icon: "🌴",
    accent: "amber",
    hint: "Needs review",
  },
];

export interface Department {
  id: number;
  name: string;
  head: string;
  employees: number;
}

export const departments: Department[] = [
  { id: 1, name: "Engineering", head: "Rana Ali", employees: 46 },
  { id: 2, name: "Human Resources", head: "Omar Khaled", employees: 9 },
  { id: 3, name: "Finance", head: "Sara Hassan", employees: 14 },
  { id: 4, name: "Sales", head: "Lina Adel", employees: 21 },
  { id: 5, name: "Marketing", head: "Yousef Amr", employees: 17 },
  { id: 6, name: "IT Operations", head: "Hana Saeed", employees: 11 },
  { id: 7, name: "Customer Support", head: "Karim Fouad", employees: 7 },
  { id: 8, name: "Legal", head: "Maya Tarek", employees: 3 },
];

export interface Employee {
  id: number;
  name: string;
  role: string;
  department: string;
  email: string;
  status: "Active" | "On Leave";
}

export const employees: Employee[] = [
  {
    id: 1,
    name: "Rana Ali",
    role: "Engineering Manager",
    department: "Engineering",
    email: "rana@company.com",
    status: "Active",
  },
  {
    id: 2,
    name: "Omar Khaled",
    role: "HR Manager",
    department: "Human Resources",
    email: "omar@company.com",
    status: "Active",
  },
  {
    id: 3,
    name: "Sara Hassan",
    role: "Finance Lead",
    department: "Finance",
    email: "sara@company.com",
    status: "On Leave",
  },
  {
    id: 4,
    name: "Lina Adel",
    role: "Sales Executive",
    department: "Sales",
    email: "lina@company.com",
    status: "Active",
  },
  {
    id: 5,
    name: "Yousef Amr",
    role: "Marketing Specialist",
    department: "Marketing",
    email: "yousef@company.com",
    status: "Active",
  },
  {
    id: 6,
    name: "Hana Saeed",
    role: "IT Operations",
    department: "IT Operations",
    email: "hana@company.com",
    status: "Active",
  },
  {
    id: 7,
    name: "Karim Fouad",
    role: "Support Agent",
    department: "Customer Support",
    email: "karim@company.com",
    status: "On Leave",
  },
  {
    id: 8,
    name: "Maya Tarek",
    role: "Legal Counsel",
    department: "Legal",
    email: "maya@company.com",
    status: "Active",
  },
];

export interface LeaveRequest {
  id: number;
  employee: string;
  type: "Annual" | "Sick" | "Unpaid";
  from: string;
  to: string;
  status: "Pending" | "Approved" | "Rejected";
}

export const leaveRequests: LeaveRequest[] = [
  {
    id: 1,
    employee: "Sara Hassan",
    type: "Annual",
    from: "2026-11-20",
    to: "2026-11-25",
    status: "Pending",
  },
  {
    id: 2,
    employee: "Karim Fouad",
    type: "Sick",
    from: "2026-11-17",
    to: "2026-11-19",
    status: "Pending",
  },
  {
    id: 3,
    employee: "Lina Adel",
    type: "Unpaid",
    from: "2026-12-01",
    to: "2026-12-05",
    status: "Pending",
  },
  {
    id: 4,
    employee: "Yousef Amr",
    type: "Annual",
    from: "2026-11-10",
    to: "2026-11-12",
    status: "Approved",
  },
  {
    id: 5,
    employee: "Hana Saeed",
    type: "Sick",
    from: "2026-11-05",
    to: "2026-11-06",
    status: "Approved",
  },
  {
    id: 6,
    employee: "Maya Tarek",
    type: "Annual",
    from: "2026-12-10",
    to: "2026-12-15",
    status: "Rejected",
  },
];

export interface AttendanceRecord {
  id: number;
  employee: string;
  checkIn: string;
  checkOut: string;
  state: "Present" | "Late" | "Absent";
}

export const attendance: AttendanceRecord[] = [
  {
    id: 1,
    employee: "Rana Ali",
    checkIn: "08:58",
    checkOut: "17:05",
    state: "Present",
  },
  {
    id: 2,
    employee: "Omar Khaled",
    checkIn: "09:00",
    checkOut: "17:00",
    state: "Present",
  },
  {
    id: 3,
    employee: "Lina Adel",
    checkIn: "09:42",
    checkOut: "17:30",
    state: "Late",
  },
  {
    id: 4,
    employee: "Hana Saeed",
    checkIn: "08:45",
    checkOut: "16:50",
    state: "Present",
  },
  {
    id: 5,
    employee: "Karim Fouad",
    checkIn: "—",
    checkOut: "—",
    state: "Absent",
  },
];
