import { Router } from "express";
import ExcelJS from "exceljs";
import { v4 as uuid } from "uuid";
import { categories, employees, nominations, withEmployee } from "../data.js";
import { requireAuth, requireRole } from "../middleware/requireAuth.js";
import type { CultureCategory, NominationComment } from "../types/index.js";

const router = Router();

type IncomingComment = {
  category?: string;
  text?: string;
};

router.use(requireAuth);

function nominationPresenter() {
  return nominations.map((nomination) => ({
    ...withEmployee(nomination),
    comments: nomination.comments.map((comment) => ({
      ...comment,
      categoryLabel: categories[comment.category]
    }))
  }));
}

router.get("/mine", requireRole("HOD"), (req, res) => {
  res.json({
    nominations: nominationPresenter().filter((nomination) => nomination.nominatedById === req.user?.id)
  });
});

router.get("/department", requireRole("HOD", "HRBP"), (req, res) => {
  res.json({
    nominations: nominationPresenter().filter((nomination) => nomination.department === req.user?.departmentScope)
  });
});

router.get("/all", requireRole("HR_ADMIN"), (_req, res) => {
  res.json({ nominations: nominationPresenter() });
});

router.get("/export", requireRole("HR_ADMIN"), async (_req, res) => {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Nominees");

  sheet.columns = [
    { header: "Nominee", key: "nominee", width: 28 },
    { header: "Department", key: "department", width: 22 },
    { header: "Division", key: "division", width: 24 },
    { header: "Month", key: "month", width: 12 },
    { header: "Year", key: "year", width: 12 },
    { header: "Comments", key: "comments", width: 70 },
    { header: "Submitted At", key: "submittedAt", width: 26 }
  ];

  nominationPresenter().forEach((nomination) => {
    sheet.addRow({
      nominee: `${nomination.employee?.firstName ?? ""} ${nomination.employee?.lastName ?? ""}`.trim(),
      department: nomination.department,
      division: nomination.division,
      month: nomination.month,
      year: nomination.year,
      comments: nomination.comments.map((comment) => `${comment.categoryLabel}: ${comment.text}`).join("\n"),
      submittedAt: nomination.submittedAt
    });
  });

  sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
  sheet.getRow(1).fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFE30613" }
  };
  sheet.getColumn("comments").alignment = { wrapText: true, vertical: "top" };

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=wall-of-fame-nominees.xlsx");

  await workbook.xlsx.write(res);
  res.end();
});

router.get("/:id/comments", requireRole("HOD", "HR_ADMIN"), (req, res) => {
  const nomination = nominations.find((item) => item.id === req.params.id);

  if (!nomination) {
    return res.status(404).json({ message: "Nomination not found" });
  }

  if (req.user?.role === "HOD" && nomination.department !== req.user.departmentScope) {
    return res.status(403).json({ message: "Forbidden for this department" });
  }

  res.json({
    comments: nomination.comments.map((comment) => ({
      ...comment,
      categoryLabel: categories[comment.category]
    }))
  });
});

router.post("/", requireRole("HOD"), (req, res) => {
  const nomineeId = String(req.body.nomineeId ?? "");
  const month = Number(req.body.month);
  const year = Number(req.body.year);
  const comments: IncomingComment[] = Array.isArray(req.body.comments) ? req.body.comments : [];
  const nominee = employees.find((employee) => employee.id === nomineeId);

  if (!nominee) {
    return res.status(400).json({ message: "Nominee is required" });
  }

  if (nominee.division !== req.user?.divisionScope || nominee.department !== req.user.departmentScope) {
    return res.status(403).json({ message: "HOD can nominate only inside their division and department" });
  }

  if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year)) {
    return res.status(400).json({ message: "Valid month and year are required" });
  }

  const validComments: NominationComment[] = comments
    .filter((comment: IncomingComment) => comment?.category && comment?.text)
    .map((comment: IncomingComment) => ({
      id: uuid(),
      category: comment.category as CultureCategory,
      text: String(comment.text).trim(),
      createdAt: new Date().toISOString()
    }))
    .filter((comment: NominationComment) => Object.keys(categories).includes(comment.category) && comment.text.length > 0);

  if (validComments.length < 2) {
    return res.status(400).json({ message: "At least two category comments are required" });
  }

  const nomination = {
    id: uuid(),
    nomineeId,
    nominatedById: req.user.id,
    department: nominee.department,
    division: nominee.division,
    month,
    year,
    comments: validComments,
    submittedAt: new Date().toISOString()
  };

  nominations.unshift(nomination);
  res.status(201).json({ nomination: withEmployee(nomination) });
});

export default router;
