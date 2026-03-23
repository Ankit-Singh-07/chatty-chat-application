import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { addContact, getContacts } from "../controllers/contact.controller.js";

const router = express.Router();

router.get("/", protectRoute, getContacts);
router.post("/", protectRoute, addContact);

export default router;

