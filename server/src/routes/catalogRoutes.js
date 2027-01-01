import { Router } from "express";
import * as catalog from "../controllers/catalogController.js";

const router = Router();

router.get("/medicines/categories", catalog.listCategories);
router.get("/medicines/listings", catalog.searchListings);
router.get("/medicines/:id", catalog.getMedicine);
router.get("/pharmacies", catalog.searchPharmacies);
router.get("/pharmacies/cities", catalog.listCities);
router.get("/pharmacies/:id", catalog.getPharmacy);

export default router;
