import express from 'express';
import { PORT } from './config/env.js';
import cookieParser from 'cookie-parser';

import userRouter from './routes/user.routes.js';
import authRouter from './routes/auth.routes.js';
import subscriptionRouter from './routes/subscription.routes.js';
import workflowRouter from './routes/workflow.routes.js';
import errorMiddleware from "./middlewares/error.middleware.js";
import arcjetMiddleware from "./middlewares/arcjet.middleware.js";

import connectToDatabase from "./database/mongodb.js";
import {ensureAdminUser} from "./utils/createInitialAdmin.js";

const app = express();

app.use(arcjetMiddleware);

// allows app to handle json data sent in request/api calls
app.use(express.json());
// help us to process form data from html forms in simple format
app.use(express.urlencoded({ extended: false }));
// reads cookies from incoming requests
app.use(cookieParser());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/subscriptions', subscriptionRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/workflows', workflowRouter);

app.use(errorMiddleware);

app.get('/', (req,res)=>{
    res.send('Welcome to the Subscription Tracker API!')
});

const startServer = async () =>{
    try{
        await connectToDatabase();
        console.log("Connected to Database");

        await ensureAdminUser();
        console.log("Admin user ensured");

        app.listen(PORT, ()=>{
            console.log(`Subscription Tracker API is running on http://localhost:${PORT}`);
        });
    }
    catch(err){
        console.error("❌ Failed to start server:", err);
        process.exit(1);
    }
}

startServer();

export default app;