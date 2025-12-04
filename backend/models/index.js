import 'dotenv/config';
import mongoose from "mongoose";
import { User } from "./User.js";
import {Conversation} from "./Conversation.js";
import {Message} from "./Message.js";


(async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL);
    } catch (err) {
        console.error("Error connecting to MongoDB", err);
    }
})();


export const db = { User, Conversation, Message };