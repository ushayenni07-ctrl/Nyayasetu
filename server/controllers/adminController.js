import User from "../models/User.js";
import FirDraft from "../models/FirDraft.js";
import SearchHistory from "../models/SearchHistory.js";
import { getAllSections } from "../services/legalSearchService.js";

function safeUserShape(u) {
  return {
    id: u._id.toString(),
    name: u.name,
    email: u.email,
    role: u.role,
    createdAt: u.createdAt,
  };
}

function toStartOfDay(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

// ================= DASHBOARD =================
export async function getDashboardStats(req, res) {
  try {
    const [totalUsers, totalOfficers, totalAdmins, totalFirDrafts] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ role: "Officer" }),
        User.countDocuments({ role: "Admin" }),
        FirDraft.countDocuments(),
      ]);

    const today = toStartOfDay(new Date());

    const [todayFirDrafts] = await Promise.all([
      FirDraft.countDocuments({ createdAt: { $gte: today } }),
    ]);

    const totalLegalSections = getAllSections().length;

    // pending FIRs (best-effort): treat drafts missing/empty draftText as "pending".
    const pendingFirDrafts = await FirDraft.countDocuments({
      $or: [{ draftText: { $exists: false } }, { draftText: "" }],
    }).catch(() => 0);

    res.json({
      totalUsers,
      totalOfficers,
      totalAdmins,
      totalFirDrafts,
      todayFirDrafts,
      totalLegalSections,
      pendingFirDrafts,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch dashboard stats" });
  }
}

// ================= USERS =================
export async function getAllUsers(req, res) {
  try {
    const users = await User.find({})
      .sort({ createdAt: -1 })
      .select("name email role isActive createdAt")
      .limit(200);

    res.json(
      users.map((u) => ({
        ...safeUserShape(u),
        isActive: u.isActive,
      }))
    );
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users" });
  }
}

export async function updateUserRole(req, res) {
  try {
    const { id } = req.params;
    const { role } = req.body || {};

    if (!role || !["Officer", "Admin"].includes(role)) {
      return res.status(400).json({ error: "Invalid role" });
    }

    const target = await User.findById(id);
    if (!target) return res.status(404).json({ error: "User not found" });

    // Prevent removing the last Admin.
    const adminsCount = await User.countDocuments({ role: "Admin" });
    const isChangingFromAdminToOfficer =
      target.role === "Admin" && role === "Officer";

    if (isChangingFromAdminToOfficer && adminsCount <= 1) {
      return res.status(400).json({ error: "At least one Admin must remain" });
    }

    target.role = role;
    await target.save();

    res.json({
      message: "Role updated successfully",
      user: {
        ...safeUserShape(target),
        isActive: target.isActive,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update user role" });
  }
}

export async function setUserActive(req, res) {
  try {
    const { id } = req.params;
    const { isActive } = req.body || {};

    if (typeof isActive !== "boolean") {
      return res.status(400).json({ error: "isActive must be boolean" });
    }

    const target = await User.findById(id);
    if (!target) return res.status(404).json({ error: "User not found" });

    // Optional: prevent disabling last Admin
    if (target.role === "Admin" && isActive === false) {
      const adminsCount = await User.countDocuments({ role: "Admin" });
      if (adminsCount <= 1) {
        return res.status(400).json({ error: "At least one Admin must remain" });
      }
    }

    target.isActive = isActive;
    await target.save();

    res.json({
      message: "User status updated successfully",
      user: {
        ...safeUserShape(target),
        isActive: target.isActive,
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to update user status" });
  }
}

export async function deleteUser(req, res) {
  try {
    const { id } = req.params;

    const target = await User.findById(id);
    if (!target) return res.status(404).json({ error: "User not found" });

    const requesterId = String(req.user?.userId);
    if (String(target._id) === requesterId) {
      return res.status(400).json({ error: "Cannot delete yourself" });
    }

    const adminsCount = await User.countDocuments({ role: "Admin" });
    if (target.role === "Admin" && adminsCount <= 1) {
      return res.status(400).json({ error: "At least one Admin must remain" });
    }

    await target.deleteOne();

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user" });
  }
}

// ================= FIR MANAGEMENT =================
export async function getAllFirDrafts(req, res) {
  try {
    const drafts = await FirDraft.find({})
      .sort({ createdAt: -1 })
      .limit(200);

    res.json(drafts);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch FIR drafts" });
  }
}

export async function deleteFirDraft(req, res) {
  try {
    const { id } = req.params;
    const result = await FirDraft.findByIdAndDelete(id);
    if (!result) return res.status(404).json({ error: "FIR draft not found" });
    res.json({ message: "FIR draft deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete FIR draft" });
  }
}

// ================= ANALYTICS =================
export async function getAnalytics(req, res) {
  try {
    // FIR per day (last 14 days) by createdAt
    const days = 14;
    const firPerDay = [];
    for (let i = days - 1; i >= 0; i--) {
      const start = toStartOfDay(new Date(Date.now() - i * 24 * 60 * 60 * 1000));
      const end = new Date(start);
      end.setDate(end.getDate() + 1);
      const count = await FirDraft.countDocuments({
        createdAt: { $gte: start, $lt: end },
      });
      firPerDay.push({ date: start.toISOString().slice(0, 10), count });
    }

    // FIR per month (last 6 months)
    const firPerMonth = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const start = new Date(d);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
      const count = await FirDraft.countDocuments({
        createdAt: { $gte: start, $lt: end },
      });
      firPerMonth.push({ month: start.toISOString().slice(0, 7), count });
    }

    // Most used BNS sections from SearchHistory resultSections
    const sectionsAgg = await SearchHistory.aggregate([
      { $unwind: "$resultSections" },
      {
        $group: {
          _id: "$resultSections.bnsSection",
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 8 },
    ]);

    const mostUsedSections = sectionsAgg
      .filter((x) => x._id)
      .map((x) => ({ bnsSection: x._id, count: x.count }));

    const totalLogins = await SearchHistory.countDocuments().catch(() => 0);

    res.json({
      firPerDay,
      firPerMonth,
      mostUsedSections,
      totalLogins,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch analytics" });
  }
}

