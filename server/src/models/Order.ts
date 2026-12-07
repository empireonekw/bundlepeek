import { Schema, model, InferSchemaType } from 'mongoose';

export const ORDER_STATUSES = ['pending', 'paid', 'shipped', 'delivered', 'cancelled', 'refunded'] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

const orderItemSchema = new Schema(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true, min: 1 },
    image: String,
  },
  { _id: false },
);

const addressSchema = new Schema(
  { name: String, line1: String, line2: String, city: String, province: String, postalCode: String, country: String },
  { _id: false },
);

const orderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    email: { type: String, lowercase: true, trim: true },
    items: { type: [orderItemSchema], required: true },
    subtotal: { type: Number, required: true },
    shipping: { type: Number, required: true },
    total: { type: Number, required: true },
    currency: { type: String, required: true },
    status: { type: String, enum: ORDER_STATUSES, default: 'pending', index: true },
    shippingAddress: addressSchema,
    trackingNumber: String,
    phone: { type: String, trim: true },
    paymentMethod: { type: String, default: 'payfast' },
    payfastTransactionId: { type: String, index: true },
    paymentMessage: String,
    /** Random secret so guests can view their own order confirmation. */
    accessToken: { type: String, required: true, select: false },
    paidAt: Date,
  },
  { timestamps: true },
);

export type IOrder = InferSchemaType<typeof orderSchema>;
export const Order = model('Order', orderSchema);
