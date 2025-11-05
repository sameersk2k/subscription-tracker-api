import {emailTemplates} from "./email-template.js";
import dayjs from "dayjs";
import {EMAIL_USERNAME} from "../config/env.js";
import transporter from "../config/nodemailer.js";

export const sendReminderEmail = async ({to, type, subscription}) => {
    if(!to || !type) {
        throw new Error('Missing required parameters');
    }

    const template = emailTemplates.find((t) => t.label === type);

    if(!template) {
        throw new Error('Invalid email template');
    }

    const mainInfo = {
        userName: subscription.user.name,
        subscriptionName: subscription.name,
        renewalDate: dayjs(subscription.renewalDate).format('MMM D, YYYY'),
        planName: subscription.name,
        price: `${subscription.currency} ${subscription.price} ${subscription.frequency}`,
        paymentMethod: subscription.paymentMethod,
    }

    const message = template.generateBody(mainInfo);
    const subject = template.generateSubject(mainInfo);

    const mailOptions = {
        from: EMAIL_USERNAME,
        to: to,
        subject: subject,
        html: message,
    }

    transporter.sendMail(mailOptions, (err, info) => {
        if(err){
            console.log(err, 'Error sending email');
        }
        console.log('Email Sent '+ info.response);
    })
}