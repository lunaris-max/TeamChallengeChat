import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { Document } from 'mongoose';
import { AccountStatus } from '../enums/account-status.enum';
import { Sex } from '../enums/sex.enum';

export type UserDocument = User &
  Document & {
    comparePassword(candidatePassword: string): Promise<boolean>;
  };

@Schema({ timestamps: true })
export class User {
  // mail
  @Prop({ required: false, unique: true })
  email: string;
  // login
  @Prop({ required: true, unique: true })
  login: string;
  // passeord
  @Prop({ required: true, unique: false })
  password: string;
  // firstName
  @Prop({ required: false, minlength: 3, maxlength: 20 })
  firstName: string;
  // secondName
  @Prop({ required: false, unique: false })
  secondName: string;
  // description
  @Prop({ required: false, unique: false })
  description: string;
  //   avatar
  @Prop({ required: false, unique: false })
  avatar: string;
  //   profile theme ???
  @Prop({ required: false, unique: false })
  profileTheme: string;
  //  age
  @Prop({ required: false, unique: false })
  age: number;
  //   account status
  @Prop({
    required: true,
    unique: false,
    enum: AccountStatus,
    default: AccountStatus.ACTIVE,
  })
  accountStatus: AccountStatus;
  //   account status
  @Prop({
    required: true,
    unique: false,
    enum: Sex,
    default: Sex.OTHER,
  })
  sex: Sex;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Pre-save
UserSchema.pre<UserDocument>('save', async function (next) {
  if (!this.isModified('password')) return next();

  const hash = await bcrypt.hash(this.password, 10);
  this.password = hash;
  next();
});

UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
) {
  return bcrypt.compare(candidatePassword, this.password);
};
