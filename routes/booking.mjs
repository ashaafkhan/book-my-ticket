import express from "express";
import { bookSeat, getMyBookings } from "../controllers/bookingController.mjs";
import { verifyToken } from "../middleware/auth.mjs";

const router = express.Router();

router.post("/book", verifyToken, bookSeat);
router.get("/my-bookings", verifyToken, getMyBookings);

export default router;
