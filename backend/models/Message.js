import { Schema, model } from "mongoose";

const messageSchema = new Schema({
    conversation: {
        type: Schema.Types.ObjectId,
        ref: "Conversation",
        required: true,
    },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    receiver: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    content: { type: String },
    image0rVideoUrl: { type: String },
    contentType: { type: String, enum: ['image', 'video', 'text'] },
    reactions: [
        {
            user: { type: Schema.Types.ObjectId, ref: "User" },
            emoji: String
        }
    ],
    messageStatus: { type: String, default: 'send' },
}, { timestamps: true });

export const Message = model("Message", messageSchema);