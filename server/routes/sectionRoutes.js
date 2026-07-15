import { Router } from "express";
import {
  recommendSections,
  lookupByIpc,
  lookupByBns,
  listAllSections,
  compareSection,
} from "../controllers/sectionController.js";

const router = Router();

router.get("/", listAllSections);
router.get("/ipc/:number", lookupByIpc);
router.get("/bns/:number", lookupByBns);
router.post("/recommend", recommendSections);
router.post("/compare", compareSection);

export default router;
