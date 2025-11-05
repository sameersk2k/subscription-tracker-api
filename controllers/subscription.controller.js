import Subscription from "../models/subscription.model.js";
import User from "../models/user.model.js";
import {workflowClient} from "../config/upstash.js";
import {SERVER_URL} from "../config/env.js";

const canAccessSubscription = (req, subscriptionDoc) => {
    const isOwner = req.userId === subscriptionDoc.user._id.toString();
    const isAdmin = req.user.role === "admin";
    console.log(subscriptionDoc);
    return {isOwner, isAdmin, allowed: isOwner || isAdmin};
};

export const getAllSubscriptions = async (req, res, next) => {
    try{
        if(!req.user || req.user.role!=="admin"){
            const err = new Error('Forbidden: admin access required');
            err.status = 403;
            throw err;
        }

        const subs = await Subscription.find().populate('user','name email');

        res.status(200).json({
            success:true,
            data:subs
        });
    }
    catch(e){
        next(e);
    }
};
// POST /subscriptions
export const createSubscription = async (req, res, next) => {
    try{
        if (!req.user || !req.userId) {
            const err = new Error('Unauthorized');
            err.status = 401;
            throw err;
        }

        const existing = await Subscription.findOne({
            user: req.userId,
            name : req.body.name,
        });

        if (existing) {
            const err = new Error('Subscription with this name already exists');
            err.status = 400;
            throw err;
        }

        const subscription = await Subscription.create({
            ... req.body,
            user: req.user._id,
        });

        const { workflowRunId } = await workflowClient.trigger({
            url: `${SERVER_URL}/api/v1/workflows/subscription/reminder`,
            body: {
                subscriptionId: subscription._id.toString(),
            },
            headers: {
                'Content-Type': 'application/json'
            },
            retries: 0,
        });

        res.status(201).json({success: true, data: { subscription, workflowRunId }});
    }
    catch(e){
        next(e);
    }
};

export const getUserSubscriptions = async (req, res, next) => {
    try{
        const isSelf = req.userId === req.params.id;
        const isAdmin = req.user.role === 'admin';

        if (!isSelf && !isAdmin) {
            const err = new Error('Forbidden: cannot view these subscriptions');
            err.status = 403;
            throw err;
        }

        const subscriptions = await Subscription.find({user: req.params.id});

        res.status(200).json({success: true, data: subscriptions});
    }
    catch(e){
        next(e);
    }
};

export const getSubscriptionById = async (req, res, next) => {
    try{
        const sub = await Subscription.findById(req.params.id).populate('user','name email');

        if (!sub) {
            const err = new Error('Subscription not found');
            err.status = 404;
            throw err;
        }

        const { allowed } = canAccessSubscription(req, sub);
        if (!allowed) {
            const err = new Error('Forbidden: not your subscription');
            err.status = 403;
            throw err;
        }
        res.status(200).json({success: true, data: sub});
    }
    catch(e){
        next(e);
    }
}

export const updateSubscription = async (req, res, next) => {
    try {
        const sub = await Subscription.findById(req.params.id).populate('user','name email');
        console.log(sub);
        if (!sub) {
            const err = new Error('Subscription not found');
            err.status = 404;
            throw err;
        }
        const {isOwner, isAdmin, allowed} = canAccessSubscription(req, sub);
        if (!allowed) {
            const err = new Error('Forbidden: you cannot update this subscription');
            err.status = 403;
            throw err;
        }
        const updates = {};

        if (req.body.name !== undefined) updates.name = req.body.name;
        if (req.body.price !== undefined) updates.price = req.body.price;
        if (req.body.currency !== undefined) updates.currency = req.body.currency;
        if (req.body.frequency !== undefined) updates.frequency = req.body.frequency;
        if (req.body.category !== undefined) updates.category = req.body.category;
        if (req.body.paymentMethod !== undefined) updates.paymentMethod = req.body.paymentMethod;
        if (req.body.status !== undefined) updates.status = req.body.status;
        if (req.body.startDate !== undefined) updates.startDate = req.body.startDate;
        if (req.body.renewalDate !== undefined) updates.renewalDate = req.body.renewalDate;

        if (req.body.user !== undefined) {
            if (!isAdmin) {
                const err = new Error('Forbidden: cannot reassign subscription owner');
                err.status = 403;
                throw err;
            }
            const targetUser = await User.findById(req.body.user).select('-password');
            if (!targetUser) {
                const err = new Error('Invalid user ID: target user not found');
                err.status = 400;
                throw err;
            }
            updates.user = req.body.user;
        }
        const updated = await Subscription.findByIdAndUpdate(
            req.params.id,
            {$set: updates},
            {new: true, runValidators: true}
        ).populate('user', 'name email');

        res.status(200).json({
            success: true,
            data: updated,
        });
    }
    catch(e){
        next(e);
    }
};

export const cancelSubscription = async (req, res, next) => {
    try {
        const sub = await Subscription.findById(req.params.id).populate('user','name email');

        if (!sub) {
            const err = new Error('Subscription not found');
            err.status = 404;
            throw err;
        }

        const { allowed } = canAccessSubscription(req, sub);
        if (!allowed) {
            const err = new Error('Forbidden: you cannot cancel this subscription');
            err.status = 403;
            throw err;
        }

        sub.status = 'canceled';
        await sub.save();

        res.status(200).json({
            success: true,
            data: sub,
        });
    } catch (e) {
        next(e);
    }
};

export const deleteSubscription = async (req, res, next) => {
    try {
        const sub = await Subscription.findById(req.params.id).populate('user','name email');

        if (!sub) {
            const err = new Error('Subscription not found');
            err.status = 404;
            throw err;
        }

        const { allowed } = canAccessSubscription(req, sub);
        if (!allowed) {
            const err = new Error('Forbidden: you cannot delete this subscription');
            err.status = 403;
            throw err;
        }

        await Subscription.findByIdAndDelete(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Subscription deleted successfully',
            subscriptionId: req.params.id,
        });
    } catch (e) {
        next(e);
    }
};
