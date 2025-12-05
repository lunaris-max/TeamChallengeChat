import { Injectable, ConflictException, HttpException } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User, UserDocument } from './schemas/user.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt';
import { log } from 'console';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const { login, email, password } = createUserDto;

    // is user exist
    const existingLogin = await this.userModel.findOne({ login });
    const existingEmail = await this.userModel.findOne({ email });
    if (existingLogin || existingEmail) {
      throw new HttpException(
        { success: false, message: 'User already exist' },
        409,
      );
    }

    const newUser = new this.userModel({ login, email, password });
    return newUser.save();
  }
}
