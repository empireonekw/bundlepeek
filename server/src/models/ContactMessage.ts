import { Schema, model } from 'mongoose';

const contactSchema = new Schema(
  {
    name: { type: String, required: true, maxlength: 100 },
    email: { type: String, required: true, maxlength: 200 },
    subject: { type: String, required: true, maxlength: 200 },
    orderNumber: { type: String, maxlength: 50 },
    message: { type: String, required: true, maxlength: 5000 },
    handled: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const ContactMessage = model('ContactMessage', contactSchema);
