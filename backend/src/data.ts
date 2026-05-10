import bcrypt from "bcryptjs";
import type { CultureCategory, Election, Employee, Nomination, User } from "./types/index.js";

const passwordHash = bcrypt.hashSync("password123", 10);

export const categories: Record<CultureCategory, string> = {
  earn_customer: "Earn customer",
  loyalty: "Loyalty",
  experiment_and_learn_fast: "Experiment and learn fast",
  get_it_done_together: "Get it done together"
};

export const employees: Employee[] = [
  {
    id: "emp-agent-1",
    firstName: "Amina",
    lastName: "Kabasele",
    email: "agent@vodacom.cd",
    title: "Customer Experience Agent",
    division: "Kinshasa Sales",
    department: "Commercial",
    location: "Kinshasa"
  },
  {
    id: "emp-agent-2",
    firstName: "Patrick",
    lastName: "Lukusa",
    email: "patrick.lukusa@vodacom.cd",
    title: "Retail Performance Officer",
    division: "Kinshasa Sales",
    department: "Commercial",
    location: "Kinshasa"
  },
  {
    id: "emp-agent-3",
    firstName: "Grace",
    lastName: "Mwamba",
    email: "grace.mwamba@vodacom.cd",
    title: "Digital Sales Advisor",
    division: "Digital Sales",
    department: "Commercial",
    location: "Lubumbashi"
  },
  {
    id: "emp-hod-sales",
    firstName: "Cedric",
    lastName: "Mbuyi",
    email: "hod.sales@vodacom.cd",
    title: "Head of Department",
    division: "Kinshasa Sales",
    department: "Commercial",
    location: "Kinshasa"
  },
  {
    id: "emp-network-1",
    firstName: "Sarah",
    lastName: "Ilunga",
    email: "sarah.ilunga@vodacom.cd",
    title: "Network Quality Engineer",
    division: "Field Operations",
    department: "Technology",
    location: "Goma"
  },
  {
    id: "emp-network-2",
    firstName: "Joel",
    lastName: "Kalala",
    email: "joel.kalala@vodacom.cd",
    title: "Radio Access Specialist",
    division: "Field Operations",
    department: "Technology",
    location: "Matadi"
  },
  {
    id: "emp-hod-network",
    firstName: "Naomie",
    lastName: "Tshibangu",
    email: "hod.network@vodacom.cd",
    title: "Head of Department",
    division: "Field Operations",
    department: "Technology",
    location: "Kinshasa"
  },
  {
    id: "emp-hr-admin",
    firstName: "Laura",
    lastName: "Banza",
    email: "hr.admin@vodacom.cd",
    title: "HR Admin Lead",
    division: "People Operations",
    department: "Human Resources",
    location: "Kinshasa"
  },
  {
    id: "emp-hrbp",
    firstName: "Moise",
    lastName: "Kanda",
    email: "hrbp@vodacom.cd",
    title: "HR Business Partner",
    division: "HR Business Partnering",
    department: "Commercial",
    location: "Kinshasa"
  }
];

export const users: User[] = [
  {
    id: "user-agent",
    email: "agent@vodacom.cd",
    passwordHash,
    role: "USER",
    employeeId: "emp-agent-1"
  },
  {
    id: "user-hod-sales",
    email: "hod.sales@vodacom.cd",
    passwordHash,
    role: "HOD",
    employeeId: "emp-hod-sales",
    departmentScope: "Commercial",
    divisionScope: "Kinshasa Sales"
  },
  {
    id: "user-hod-network",
    email: "hod.network@vodacom.cd",
    passwordHash,
    role: "HOD",
    employeeId: "emp-hod-network",
    departmentScope: "Technology",
    divisionScope: "Field Operations"
  },
  {
    id: "user-hr-admin",
    email: "hr.admin@vodacom.cd",
    passwordHash,
    role: "HR_ADMIN",
    employeeId: "emp-hr-admin"
  },
  {
    id: "user-hrbp",
    email: "hrbp@vodacom.cd",
    passwordHash,
    role: "HRBP",
    employeeId: "emp-hrbp",
    departmentScope: "Commercial"
  }
];

export const nominations: Nomination[] = [
  {
    id: "nom-1",
    nomineeId: "emp-agent-1",
    nominatedById: "user-hod-sales",
    department: "Commercial",
    division: "Kinshasa Sales",
    month: 5,
    year: 2026,
    submittedAt: new Date().toISOString(),
    comments: [
      {
        id: "com-1",
        category: "earn_customer",
        text: "Resolved high-priority client issues with clear ownership and positive feedback.",
        createdAt: new Date().toISOString()
      },
      {
        id: "com-2",
        category: "get_it_done_together",
        text: "Coordinated with retail and care teams to close delayed activations.",
        createdAt: new Date().toISOString()
      }
    ]
  },
  {
    id: "nom-2",
    nomineeId: "emp-network-1",
    nominatedById: "user-hod-network",
    department: "Technology",
    division: "Field Operations",
    month: 5,
    year: 2026,
    submittedAt: new Date().toISOString(),
    comments: [
      {
        id: "com-3",
        category: "experiment_and_learn_fast",
        text: "Piloted a faster drive-test workflow and shared lessons with the team.",
        createdAt: new Date().toISOString()
      },
      {
        id: "com-4",
        category: "loyalty",
        text: "Supported weekend recovery activities with strong commitment.",
        createdAt: new Date().toISOString()
      }
    ]
  }
];

export const elections: Election[] = [
  {
    id: "election-1",
    nominationId: "nom-1",
    employeeId: "emp-agent-1",
    electedById: "user-hod-sales",
    department: "Commercial",
    month: 5,
    year: 2026,
    status: "elected",
    submittedAt: new Date().toISOString()
  }
];

export function publicUser(user: User) {
  const employee = employees.find((item) => item.id === user.employeeId);

  return {
    id: user.id,
    email: user.email,
    role: user.role,
    employeeId: user.employeeId,
    departmentScope: user.departmentScope,
    divisionScope: user.divisionScope,
    employee
  };
}

export function withEmployee<T extends { nomineeId?: string; employeeId?: string }>(item: T) {
  const employeeId = item.nomineeId ?? item.employeeId;
  return {
    ...item,
    employee: employees.find((employee) => employee.id === employeeId)
  };
}
