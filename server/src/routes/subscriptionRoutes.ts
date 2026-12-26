import { Router, type NextFunction, type Response } from 'express'
import {
  createSubscription,
  deleteSubscription,
  getSubscriptionById,
  getSubscriptionsByUser,
  updateSubscription,
} from '../db/repository.js'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { validateBody } from '../middleware/validate.js'
import {
  createSubscriptionSchema,
  updateSubscriptionSchema,
} from '../schemas/subscriptionSchemas.js'
import type {
  AuthenticatedRequest,
  CreateSubscriptionInput,
  UpdateSubscriptionInput,
} from '../types/index.js'

const router = Router()

// All subscription endpoints require a valid JWT Bearer token
router.use(requireAuth)

function getParamId(raw: string | string[] | undefined): string {
  return Array.isArray(raw) ? raw[0] : (raw ?? '')
}

// GET /api/subscriptions
router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const subscriptions = await getSubscriptionsByUser(req.user!.id)

    res.status(200).json({
      success: true,
      data: { subscriptions },
    })
  } catch (err) {
    next(err)
  }
})

// GET /api/subscriptions/:id
router.get('/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = getParamId(req.params.id)
    const subscription = await getSubscriptionById(id, req.user!.id)

    if (!subscription) {
      throw new AppError(404, 'Subscription not found.')
    }

    res.status(200).json({
      success: true,
      data: { subscription },
    })
  } catch (err) {
    next(err)
  }
})

// POST /api/subscriptions
router.post(
  '/',
  validateBody(createSubscriptionSchema),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const input = req.body as CreateSubscriptionInput
      const subscription = await createSubscription(req.user!.id, input)

      res.status(201).json({
        success: true,
        data: { subscription },
      })
    } catch (err) {
      next(err)
    }
  },
)

// PATCH /api/subscriptions/:id
router.patch(
  '/:id',
  validateBody(updateSubscriptionSchema),
  async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const id = getParamId(req.params.id)
      const patch = req.body as UpdateSubscriptionInput
      const subscription = await updateSubscription(id, req.user!.id, patch)

      if (!subscription) {
        throw new AppError(404, 'Subscription not found.')
      }

      res.status(200).json({
        success: true,
        data: { subscription },
      })
    } catch (err) {
      next(err)
    }
  },
)

// DELETE /api/subscriptions/:id
router.delete('/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = getParamId(req.params.id)
    const deleted = await deleteSubscription(id, req.user!.id)

    if (!deleted) {
      throw new AppError(404, 'Subscription not found.')
    }

    res.status(200).json({
      success: true,
      data: { id, deleted: true },
    })
  } catch (err) {
    next(err)
  }
})

export default router
