export interface Employee {
  id: number; firstName: string; lastName: string; email: string; phone: string;
  gender: string; image: string; age?: number; birthDate?: string; university?: string;
  address?: { address: string; city: string; state: string; country: string };
  company?: { department: string; title?: string; name?: string };
  isLocal?: boolean;
  experience?: number; joined?: string; degree?: string; passed?: number; skills?: string; approver?: string;
}
export interface EmployeeResponse { users: Employee[]; total: number; }
export interface EmployeeInput {
  firstName: string; lastName: string; email: string; phone: string; gender: string; age: string; city: string;
  department: string; title: string; experience: string; joined: string;
  degree: string; college: string; passed: string; skills: string; approver: string;
}
