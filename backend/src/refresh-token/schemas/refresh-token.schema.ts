import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { HydratedDocument } from 'mongoose';
import * as bcrypt from 'bcrypt';

export type RefreshTokenDocument = HydratedDocument<RefreshToken>;

@Schema({ timestamps: true })
export class RefreshToken {
  @Prop({ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true })
  userId: mongoose.Types.ObjectId;

  @Prop({ required: true })
  token: string;

  @Prop({ required: true })
  expiresAt: Date;

  // compare
  compareToken(candidate: string): Promise<boolean> {
    return bcrypt.compare(candidate, this.token);
  }
}

export const RefreshTokenSchema = SchemaFactory.createForClass(RefreshToken);

// pre save hash token
// RefreshTokenSchema.pre('save', async function (next) {
//   if (!this.isModified('token')) return next();

//   const salt = await bcrypt.genSalt(10);
//   this.token = await bcrypt.hash(this.token, salt);
//   next();
// });
