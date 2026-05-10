import { Router } from "express";
import { employees } from "../data.js";
import { requireAuth } from "../middleware/requireAuth.js";

const router = Router();

router.use(requireAuth);

router.get("/", (req, res) => {
  const department = String(req.query.department ?? "");
  const division = String(req.query.division ?? "");

  let result = employees;

  if (department) {
    result = result.filter((employee) => employee.department === department);
  }

  if (division) {
    result = result.filter((employee) => employee.division === division);
  }

  res.json({ employees: result });
});

router.get("/me", (req, res) => {
  const employee = employees.find((item) => item.id === req.user?.employeeId);
  res.json({ employee });
});

export default router;
