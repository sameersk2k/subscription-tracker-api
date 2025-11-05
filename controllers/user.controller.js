import User from '../models/user.model.js'
import bcrypt from "bcryptjs";

export const getUsers = async (req, res, next) => {
    try{
        if(!req.user || req.user.role !== 'admin'){
            const error = new Error('Forbidden: admin access required.');
            error.status = 403;
            throw error;
        }
        const users = await User.find().select('-password');

        res.status(200).json({
            success: true,
            data: users,
        });
    }
    catch(error){
        next(error);
    }
};

export const getUser = async (req, res, next) => {
    try{
        if (!req.userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const isSelf = req.userId === req.params.id;
        const isAdmin = req.user.role === 'admin';
        // Only allow access if the user is viewing their own data
        if (!isSelf && !isAdmin) {
            const error = new Error('Forbidden: you cannot view this account');
            error.status = 403;
            throw error;
        }
        const user = await User.findById(req.params.id).select('-password');
        if (!user) {
            const error = new Error('User not found');
            error.status = 404;
            throw error;
        }

        res.status(200).json({
            success: true,
            data: user,
        })
    }
    catch(error){
        next(error);
    }
};

export const updateUser = async (req, res, next) => {
    try{
        if(!req.userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const isSelf = req.userId === req.params.id;
        const isAdmin = req.user.role === 'admin';
        // Only allow access if the user is viewing their own data
        if (!isSelf && !isAdmin) {
            const error = new Error('Forbidden: you cannot view this account');
            error.status = 403;
            throw error;
        }

        const updates = {};

        if(req.body.name !== undefined){
            updates.name = req.body.name;
        }
        if(req.body.email !== undefined){
            updates.email = req.body.email;
        }
        if(req.body.password !== undefined && req.body.password !== ""){
            const salt = await bcrypt.genSalt(10);
            updates.password = await bcrypt.hash(req.body.password, salt);
        }

        if (req.body.role !== undefined){
            if(!isAdmin){
                const error = new Error('Forbidden: cannot change role');
                error.status = 403;
                throw error;
            }
            else{
                updates.role = req.body.role;
            }
        }

        const updateUser = await User.findByIdAndUpdate(
            req.params.id,
            {$set: updates},
            {new: true, runValidators: true}
        ).select('-password');

        if(!updateUser){
            const error = new Error('User not found');
            error.status = 404;
            throw error;
        }
        res.status(200).json({
            success: true,
            data: updateUser,
        });

    }
    catch(error){
        next(error);
    }
};

export const deleteUser = async (req, res, next) => {
    try {
        if(!req.userId) {
            return res.status(401).json({message: 'Unauthorized'});
        }

        const isSelf = req.userId === req.params.id;
        const isAdmin = req.user.role === 'admin';

        if(!isSelf && !isAdmin) {
            const error = new Error('Forbidden: you cannot view this account');
            error.status = 403;
            throw error;
        }

        const deleteUser = await User.findByIdAndDelete(req.params.id).select('-password');

        if(!deleteUser) {
            const error = new Error('User not found');
            error.status = 404;
            throw error;
        }
        res.status(200).json({
            success: true,
            message: 'User deleted successfully.',
            userId: req.params.id
        });
    }
    catch(error){
        next(error);
    }
};