import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { RefreshToken } from './schemas/refresh-token.schema';

@Injectable()
export class RefreshTokenService {
  constructor(
    @InjectModel(RefreshToken.name)
    private refreshModel: Model<RefreshToken>,
  ) {}

  // save refresh in db
  async save(userId: Types.ObjectId, token: string, expiresAt: Date) {
    return this.refreshModel.create({ userId, token, expiresAt });
  }

  async findByUserId(userId: string) {
    return this.refreshModel.findOne({ userId });
  }

  async deleteByUserId(userId: string) {
    return this.refreshModel.deleteOne({ userId });
  }

  async findToken(userId: string, token: string): Promise<RefreshToken | null> {
    return this.refreshModel.findOneAndDelete({ userId: userId, token });
  }

  async remove(userId: string) {
    await this.refreshModel.deleteOne({ user: userId });
  }
  async removeByToken(refreshToken: string) {
    await this.refreshModel.deleteOne({ token: refreshToken });
  }
}
