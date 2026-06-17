import { Router } from "express";
import adoptions from "./adoptions.js";
import auth from "./auth.js";
import campaigns from "./campaigns.js";
import donations from "./donations.js";
import favorites from "./favorites.js";
import forum from "./forum.js";
import messages from "./messages.js";
import notifications from "./notifications.js";
import observability from "./observability.js";
import ongs from "./ongs.js";
import partners from "./partners.js";
import pets from "./pets.js";
import profiles from "./profiles.js";
import upload from "./upload.js";
import volunteers from "./volunteers.js";

const router = Router();

router.use("/auth", auth);
router.use("/pets", pets);
router.use("/ongs", ongs);
router.use("/campaigns", campaigns);
router.use("/partners", partners);
router.use("/forum", forum);
router.use("/adoptions", adoptions);
router.use("/donations", donations);
router.use("/messages", messages);
router.use("/volunteers", volunteers);
router.use("/favorites", favorites);
router.use("/profiles", profiles);
router.use("/notifications", notifications);
router.use("/upload", upload);
router.use("/observability", observability);

export default router;
