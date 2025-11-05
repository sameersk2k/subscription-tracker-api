import {Router} from "express";
import authorize from "../middlewares/auth.middleware.js";
import {
    cancelSubscription,
    createSubscription, deleteSubscription,
    getAllSubscriptions,
    getSubscriptionById,
    getUserSubscriptions, updateSubscription
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

// Get upcoming renewals for the caller (or all if admin)
// subscriptionRouter.get('/upcoming-renewals', authorize, getUpcomingRenewals);

// Get all subs for a specific user (self or admin)
subscriptionRouter.get('/user/:id', authorize, getUserSubscriptions);

// Admin: get all subscriptions in system
subscriptionRouter.get('/', authorize, getAllSubscriptions);

// Get one subscription by id (owner or admin)
subscriptionRouter.get('/:id', authorize, getSubscriptionById);

// Create a new subscription (owner = req.userId)
subscriptionRouter.post('/', authorize, createSubscription);

// Update a subscription (owner or admin)
subscriptionRouter.put('/:id', authorize, updateSubscription);

// Cancel a subscription (owner or admin)
subscriptionRouter.put('/:id/cancel', authorize, cancelSubscription);

// Delete a subscription (owner or admin)
subscriptionRouter.delete('/:id', authorize, deleteSubscription);

export default subscriptionRouter;