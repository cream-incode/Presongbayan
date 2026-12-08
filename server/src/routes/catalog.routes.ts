import { Router } from "express"; // groups the endpoints so index.ts can plug them in.
import { MySqlCatalogRepository } from "../repositories/catalog.repository"; // the real db class for products.
import { MySqlLookupRepository } from "../repositories/lookup.repository"; // the real db class for markets and categories.
import { ProductCatalogService } from "../services/catalog.service"; // the catalog rules.
import { LookupService } from "../services/lookup.service"; // the market and category lists.
import { createCatalogController } from "../controllers/catalog.controller"; // product handlers.
import { createLookupController } from "../controllers/lookup.controller"; // market and category handlers.

const router = Router(); // a fresh router for the catalog.

const catalogController = createCatalogController(
	new ProductCatalogService(new MySqlCatalogRepository()),
); // DIP wiring for products: repository into the service, service into the controller.

const lookupRepository = new MySqlLookupRepository(); // one db object that fills both the markets and categories slots.
const lookupController = createLookupController(
	new LookupService(lookupRepository, lookupRepository),
); // same wiring for the lists.

// no requireAuth on purpose. these are read-only, so customers can browse and compare without logging in. vendors can use the two lists for their dropdowns too. add requireAuth here if your team wants logins.
router.get("/products", catalogController.list); // GET /api/catalog/products gives the approved products, with optional filters, sort and reliability.
router.get("/products/:id", catalogController.getOne); // GET /api/catalog/products/7 gives one approved product.
router.get("/markets", lookupController.markets); // GET /api/catalog/markets fills the market dropdown.
router.get("/categories", lookupController.categories); // GET /api/catalog/categories fills the category chips.

export default router; // exported so index.ts can mount it. it's already mounted at /api/catalog, so nothing changes there.
