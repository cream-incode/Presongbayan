import { Router } from 'express' // groups the endpoints so index.ts can plug them in.
import { requireAuth } from '../middleware/auth' // your auth middleware. we pass 'admin' so only admins get in.
import { MySqlSubmissionRepository } from '../repositories/submission.repository' // the real db class. this file is the only place that picks it.
import { SubmissionReviewService } from '../services/submissionReview.service' // the review rules.
import { createSubmissionReviewController } from '../controllers/submissionReview.controller' // builds the handlers.

const router = Router() // a fresh router for the admin's review queue.

const repository = new MySqlSubmissionRepository() // one db object that fills both the reader and reviewer slots.
const controller = createSubmissionReviewController(new SubmissionReviewService(repository, repository)) // DIP wiring: repository into the service, service into the controller.

router.use(requireAuth('admin')) // everything below is admin only.

router.get('/', controller.list) // GET /api/admin/submissions?status=open gives new products and price changes together.
router.patch('/:kind/:id', controller.decide) // PATCH /api/admin/submissions/price/4 with { decision, note } saves the decision.

export default router // exported so index.ts can mount it.
