import { Router } from "express";
import { v4 as uuid } from "uuid";
import { elections, employees, nominations, withEmployee } from "../data.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";

const router = Router();

router.use(requireAuth);

function electionPresenter() {
  return elections.map((election) => withEmployee(election));
}

function arbitrationContext(department: string, month: number, year: number) {
  const periodElections = elections.filter(
    (election) => election.department === department && election.month === month && election.year === year
  );
  const hodElections = periodElections.filter((election) => election.status === "elected");
  const existingArbitration = periodElections.find((election) => election.status === "hrbp_arbitrated");

  if (existingArbitration) {
    return {
      allowed: false,
      reason: "already_arbitrated" as const,
      eligibleEmployeeIds: [existingArbitration.employeeId]
    };
  }

  if (hodElections.length === 0) {
    return {
      allowed: true,
      reason: "no_me" as const,
      eligibleEmployeeIds: employees.filter((employee) => employee.department === department).map((employee) => employee.id)
    };
  }

  const counts = new Map<string, number>();
  hodElections.forEach((election) => {
    counts.set(election.employeeId, (counts.get(election.employeeId) ?? 0) + 1);
  });

  const topScore = Math.max(...counts.values());
  const tiedEmployeeIds = Array.from(counts.entries())
    .filter(([, count]) => count === topScore)
    .map(([employeeId]) => employeeId);

  if (tiedEmployeeIds.length > 1) {
    return {
      allowed: true,
      reason: "tie" as const,
      eligibleEmployeeIds: tiedEmployeeIds
    };
  }

  return {
    allowed: false,
    reason: "unique_me" as const,
    eligibleEmployeeIds: tiedEmployeeIds
  };
}

router.get("/mine", requireRole("HOD"), (req, res) => {
  res.json({
    elections: electionPresenter().filter((election) => election.electedById === req.user?.id)
  });
});

router.get("/department", requireRole("HOD", "HRBP"), (req, res) => {
  res.json({
    elections: electionPresenter().filter((election) => election.department === req.user?.departmentScope)
  });
});

router.get("/results", requireRole("HOD", "HRBP", "HR_ADMIN"), (req, res) => {
  const result =
    req.user?.role === "HR_ADMIN"
      ? electionPresenter()
      : electionPresenter().filter((election) => election.department === req.user?.departmentScope);

  res.json({ results: result });
});

router.get("/all", requireRole("HR_ADMIN"), (_req, res) => {
  res.json({ elections: electionPresenter() });
});

router.post("/", requireRole("HOD"), (req, res) => {
  const nominationId = String(req.body.nominationId ?? "");
  const nomination = nominations.find((item) => item.id === nominationId);

  if (!nomination) {
    return res.status(400).json({ message: "Nomination is required" });
  }

  if (nomination.department !== req.user?.departmentScope) {
    return res.status(403).json({ message: "HOD can elect only inside their department" });
  }

  const election = {
    id: uuid(),
    nominationId,
    employeeId: nomination.nomineeId,
    electedById: req.user.id,
    department: nomination.department,
    month: Number(req.body.month) || nomination.month,
    year: Number(req.body.year) || nomination.year,
    status: "elected" as const,
    submittedAt: new Date().toISOString()
  };

  elections.unshift(election);
  res.status(201).json({ election: withEmployee(election) });
});

router.post("/arbitrate", requireRole("HRBP"), (req, res) => {
  const employeeId = String(req.body.employeeId ?? "");
  const employee = employees.find((item) => item.id === employeeId);
  const month = Number(req.body.month) || new Date().getMonth() + 1;
  const year = Number(req.body.year) || new Date().getFullYear();

  if (!employee) {
    return res.status(400).json({ message: "Employee is required" });
  }

  if (employee.department !== req.user?.departmentScope) {
    return res.status(403).json({ message: "HRBP can arbitrate only inside their department" });
  }

  const context = arbitrationContext(employee.department, month, year);

  if (!context.allowed) {
    const message =
      context.reason === "already_arbitrated"
        ? "HRBP arbitration already submitted for this period"
        : "HRBP arbitration is allowed only when there is a tie or no best employee for this period";

    return res.status(409).json({ message, context });
  }

  if (!context.eligibleEmployeeIds.includes(employeeId)) {
    return res.status(409).json({
      message:
        context.reason === "tie"
          ? "In a tie, HRBP must choose one of the tied employees"
          : "Selected employee is not eligible for this arbitration",
      context
    });
  }

  const election = {
    id: uuid(),
    employeeId,
    electedById: req.user.id,
    department: employee.department,
    month,
    year,
    status: "hrbp_arbitrated" as const,
    reason: String(req.body.reason ?? (context.reason === "tie" ? "Tie arbitration" : "No ME arbitration")).trim(),
    submittedAt: new Date().toISOString()
  };

  elections.unshift(election);
  res.status(201).json({ election: withEmployee(election), context });
});

export default router;
