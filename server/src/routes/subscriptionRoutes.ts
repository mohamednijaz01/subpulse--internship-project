import { Router, type Response } from 'express'
import { requireAuth } from '../middleware/auth.js'
import { AppError } from '../middleware/errorHandler.js'
import { validateBody } from '../middleware/validate.js'
import {
  createSubscriptionSchema,
  updateSubscriptionSchema,
} from '../schemas/subscriptionSchemas.js'
import {
  createSubscription,
  deleteSubscription,
  getSubscriptionById,
  getSubscriptionsByUser,
  updateSubscription,
} from '../store/memoryStore.js'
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
router.get('/', (req: AuthenticatedRequest, res: Response) => {
  const userId = req.user!.id
  const subscriptions = getSubscriptionsByUser(userId)

  res.status(200).json({
    success: true,
    data: { subscriptions },
  })
})

// GET /api/subscriptions/:id
router.get('/:id', (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = getParamId(req.params.id)
    const subscription = getSubscriptionById(id, req.user!.id)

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
  (req: AuthenticatedRequest, res: Response) => {
    const input = req.body as CreateSubscriptionInput
    const subscription = createSubscription(req.user!.id, input)

    res.status(201).json({
      success: true,
      data: { subscription },
    })
  },
)

// PATCH /api/subscriptions/:id
router.patch(
  '/:id',
  validateBody(updateSubscriptionSchema),
  (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const id = getParamId(req.params.id)
      const patch = req.body as UpdateSubscriptionInput
      const subscription = updateSubscription(id, req.user!.id, patch)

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
router.delete('/:id', (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = getParamId(req.params.id)
    const deleted = deleteSubscription(id, req.user!.id)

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
