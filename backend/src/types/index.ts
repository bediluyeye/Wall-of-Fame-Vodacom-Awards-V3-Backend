export type Role = "USER" | "HOD" | "HR_ADMIN" | "HRBP";

export type CultureCategory =
  | "earn_customer"
  | "loyalty"
  | "experiment_and_learn_fast"
  | "get_it_done_together";

export type Employee = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  title: string;
  division: string;
  department: string;
  location: string;
};

export type User = {
  id: string;
  email: string;
  passwordHash: string;
  role: Role;
  employeeId: string;
  departmentScope?: string;
  divisionScope?: string;
};

export type NominationComment = {
  id: string;
  category: CultureCategory;
  text: string;
  createdAt: string;
};

export type Nomination = {
  id: string;
  nomineeId: string;
  nominatedById: string;
  department: string;
  division: string;
  month: number;
  year: number;
  comments: NominationComment[];
  submittedAt: string;
};

export type Election = {
  id: string;
  nominationId?: string;
  employeeId: string;
  electedById: string;
  department: string;
  month: number;
  year: number;
  status: "elected" | "hrbp_arbitrated";
  reason?: string;
  submittedAt: string;
};

declare global {
  namespace Express {
    interface User {
      id: string;
      email: string;
      role: Role;
      employeeId: string;
      departmentScope?: string;
      divisionScope?: string;
    }
  }
}
