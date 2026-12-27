import { model, Schema, Types, type Document } from 'mongoose'

export interface ILoan extends Document {
  user: Types.ObjectId
  book: Types.ObjectId
  borrowedAt: Date
  dueAt: Date
  returnedAt?: Date
}

const loanSchema = new Schema<ILoan>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  book: { type: Schema.Types.ObjectId, ref: 'Book', required: true },
  borrowedAt: { type: Date, required: true, default: Date.now },
  dueAt: { type: Date, required: true },
  returnedAt: { type: Date, required: false },
})

loanSchema.index({ user: 1, book: 1, returnedAt: 1 }, { unique: true })

loanSchema.set('toJSON', {
  transform: (_doc, ret) => {
    const { _id, __v, ...rest } = ret
    return { id: _id.toString(), ...rest }
  },
})
export const Loan = model<ILoan>('Loan', loanSchema)
