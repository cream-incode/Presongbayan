import { Request, Response } from 'express' // types for req and res.
import { SubmissionReviewService } from '../services/submissionReview.service' // the service that does the real work.
import { getAdminId, sendError } from '../utils/requestHelpers' // the admin id from the token, and the error-to-response helper.

// SRP: only http in and out. DIP: the service is passed in from the routes file.
export function createSubmissionReviewController(service: SubmissionReviewService) {
  return {
    async list(req: Request, res: Response) {
      try {
        const filter = typeof req.query.status === 'string' ? req.query.status : 'open' // reads ?status=... and defaults to open, which is the review queue.
        const submissions = await service.list(filter) // asks the service. it rejects unknown filters.
        res.json({ submissions }) // new products and price changes in one list.
      } catch (error) {
				console.error("admin submissions failed:", error); // temporary: shows the real SQL error
				sendError(res, error, "Could not load submissions."); // picks the right status code and message.
			}
    },

    async decide(req: Request, res: Response) {
      try {
        const { decision, note } = req.body as { decision?: string; note?: string } // the button the admin pressed, and the optional note.
        await service.decide(
          String(req.params.kind), // product or price, from the url.
          Number(req.params.id), // url params are strings, so Number() makes the id a number.
          getAdminId(req), // saved as the reviewer.
          String(decision ?? ''), // if it's missing we send '' so the service's rule can reject it.
          String(note ?? '').trim() // trims the spaces. a missing note becomes ''.
        )
        res.json({ message: `Submission ${decision}.` }) // like "Submission approved."
      } catch (error) {
        sendError(res, error, 'Could not review the submission.') // 400 for bad input, 404 if it's missing or already finished.
      }
    },
  }
}
