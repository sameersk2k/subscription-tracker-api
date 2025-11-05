import mongoose from "mongoose";

const subscriptionSchema = new mongoose.Schema({
    name: { type: String,
        required: [true, "Subscription name is required"],
        trim: true,
        minlength: 2,
        maxlength: 100,
    },
    price: { type: Number,
        required: [true, "Subscription price is required"],
        min: [0, "Price must be greater than 0"],
    },
    currency: {
        type: String,
        enum: ["EUR", "USD", "GBP"],
        default: "USD",
    },
    frequency: {
        type: String,
        enum: ["daily", "weekly", "monthly", "yearly"],
        required: [true, "Frequency is required"],
    },
    category: {
        type: String,
        enum: ["Entertainment", "Productivity", "Utilities", "Food", "Other"],
        required: [true, "Category is required"],
        trim: true,
    },
    paymentMethod: {
        type: String,
        required: [true, "PaymentMethod is required"],
        trim: true,
    },
    status: {
        type: String,
        enum: ["upcoming", "active", "canceled", "expired"],
        default: "active",
    },
    startDate: {
        type: Date,
        required: true,
    },
    renewalDate:{
        type: Date,
        validate: {
            validator : function (value) {
                return value > this.startDate;
            },
            message: "Renewal date must be after start date"
        }
    },
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true,
    }

}, {timestamps: true});

// Auto calculate renewal date
subscriptionSchema.pre("save", function (next) {
    if(!this.renewalDate){
        const renewalPeriods = {
            daily: 1,
            weekly: 7,
            monthly: 30,
            yearly: 365,
        };
        this.renewalDate = new Date(this.startDate);
        this.renewalDate.setDate(this.renewalDate.getDate() + renewalPeriods[this.frequency]);
    }
    // Auto update status if renewal data has passed
    const now = new Date();
    if (this.startDate > now) {
        this.status = "upcoming";         // hasn't started yet
    } else if (this.renewalDate < now) {
        this.status = "expired";          // already expired
    } else {
        this.status = "active";           // currently active
    }
    next();
});

const Subscription = mongoose.model("Subscription", subscriptionSchema);

export default Subscription;
