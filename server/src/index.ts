import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "./config/db";
import authRoutes from "./routes/auth.routes"; // the router file with POST /login. we need to import it before we can use it.
import vendorRoutes from "./routes/vendor.routes"; // pulls in the vendor endpoints.
import vendorStoreRoutes from "./routes/vendorStore.routes"; // stall and product endpoints.
import productReviewRoutes from "./routes/productReview.routes"; // the admin's product review endpoints.
import catalogRoutes from "./routes/catalog.routes"; // the customer-facing product list.
import priceUpdateRoutes from "./routes/priceUpdate.routes"; // the vendor and admin price endpoints.
import submissionRoutes from "./routes/submission.routes"; // the admin's combined review queue.
import mealPlanRoutes from "./routes/mealPlan.routes";
import shoppingItemRoutes from "./routes/shoppingItem.routes";
import passwordResetRouter from "./routes/passwordReset.js";
import adminUserRoutes from "./routes/adminUsers.routes";

dotenv.config();
const app = express();

// list of sites allowed to call this api. localhost is for dev and CLIENT_URL is the deployed frontend, set it on render.
const allowedOrigins = [
	"http://localhost:5173",
	"https://presongbayan-2.onrender.com",
	process.env.CLIENT_URL, // optional extra origin from the env vars
].filter(Boolean) as string[]; // filter drops it if CLIENT_URL isn't set, so no undefined sneaks in.

app.use(
	cors({
		origin: allowedOrigins, // before this was only localhost, which is why the browser blocked the render frontend.
		methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"], // OPTIONS is the preflight request the browser sends first.
		allowedHeaders: ["Content-Type", "Authorization"], // needed since we send json and probably a bearer token.
	}),
); // this has to stay above the routes or the preflight never gets the header.
app.use(express.json()); // without this, req.body is undefined
app.use("/api/auth", authRoutes); // makes the URLs /api/auth/login, /register, /me
app.use("/api/vendors", vendorRoutes); // admin approves or rejects vendors here.
app.use("/api/vendor-store", vendorStoreRoutes); // vendor manages their stalls and products here.
app.use("/api/product-reviews", productReviewRoutes); // admin only. the role check is inside the routes file.
app.use("/api/catalog", catalogRoutes); // public and read-only. there's no login check inside.
app.use("/api/price-updates", priceUpdateRoutes); // vendor and admin price endpoints.
app.use("/api/admin/submissions", submissionRoutes); // admin only.
app.use("/api/meal-plans", mealPlanRoutes);
app.use("/api/shopping-items", shoppingItemRoutes);
app.use("/api/admin/users", adminUserRoutes); // put it next to the /api/admin/submissions line
app.use(express.json()); // must come before the routes
app.use("/api/auth", passwordResetRouter);
app.get("/api/health", async (_req, res) => {
	const [rows] = await db.query("SELECT 1 AS ok");
	res.json({ status: "running", db: rows });
});

const port = process.env.PORT || 3000; // render sets PORT itself, the 3000 is just a fallback for local runs.
app.listen(port, () => {
	console.log(`Server running on port ${port}`);
});
