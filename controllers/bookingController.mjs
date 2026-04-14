import { pool } from "../config/db.mjs";

export const bookSeat = async (req, res) => {
  let conn;

  try {
    const { seatId } = req.body;
    const username = req.user?.username;

    if (!seatId) {
      return res.status(400).send({ error: "seatId is required" });
    }

    if (!username) {
      return res.status(401).send({ error: "Invalid or expired token." });
    }

    conn = await pool.connect();
    await conn.query("BEGIN");

    const seatResult = await conn.query(
      "SELECT * FROM seats WHERE id = $1 AND isbooked = 0 FOR UPDATE",
      [seatId]
    );

    if (seatResult.rowCount === 0) {
      await conn.query("ROLLBACK");
      return res.status(409).send({ error: "Seat already booked" });
    }

    await conn.query("UPDATE seats SET isbooked = 1, name = $2 WHERE id = $1", [seatId, username]);

    await conn.query("COMMIT");

    return res.status(200).send({
      message: "Seat booked successfully",
      seatId,
      bookedBy: username,
    });
  } catch (error) {
    if (conn) {
      await conn.query("ROLLBACK");
    }
    console.log(error);
    return res.status(500).send({ error: "Internal server error" });
  } finally {
    if (conn) {
      conn.release();
    }
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const username = req.user?.username;

    if (!username) {
      return res.status(401).send({ error: "Invalid or expired token." });
    }

    const result = await pool.query(
      "SELECT * FROM seats WHERE name = $1 AND isbooked = 1 ORDER BY id",
      [username]
    );

    return res.status(200).send({ bookings: result.rows });
  } catch (error) {
    console.log(error);
    return res.status(500).send({ error: "Internal server error" });
  }
};
