import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenService } from '../refresh-token/refresh-token.service';
import { UsersService } from 'src/users/users.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from 'src/users/schemas/user.schema';
import { Model } from 'mongoose';
import { LoginAuthDto } from './dto/login-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwt: JwtService,
    private usersService: UsersService,
    private rtService: RefreshTokenService,
  ) {}

  // register
  async register(CreateUserDto: CreateUserDto) {
    const user = await this.usersService.create(CreateUserDto);

    // Access token
    const accessToken = this.jwt.sign({ sub: user._id }, { expiresIn: '10m' });

    // Refresh token
    const refreshToken = this.jwt.sign({ sub: user._id }, { expiresIn: '30d' });

    // save refresh token
    await this.rtService.save(
      user._id,
      refreshToken,
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    );
    const { login, email, _id } = user;

    // user to data
    const data = {
      id: _id,
      login,
      email,
      accessToken,
    };
    return { accessToken, refreshToken, data };
  }

  // auth
  async login(
    LoginAuthDto: LoginAuthDto,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { login, email, password } = LoginAuthDto;

    const user: UserDocument | null = await this.userModel.findOne({
      $or: [{ email }, { login }],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Access token
    const accessToken = this.jwt.sign({ sub: user._id }, { expiresIn: '10m' });

    // Refresh token
    const refreshToken = this.jwt.sign({ sub: user._id }, { expiresIn: '30d' });

    // save refresh token
    await this.rtService.save(
      user._id,
      refreshToken,
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    );

    return { accessToken, refreshToken };
  }

  // refresh

  async refresh(
    refreshToken: string,
  ): Promise<{ accessToken: string; newRefreshToken: string }> {
    const payload = await this.jwt.verifyAsync(refreshToken, {
      secret: process.env.JWT_SECRET,
    });

    // check ib db
    const tokenInDb = await this.rtService.findToken(payload.sub, refreshToken);
    if (!tokenInDb) throw new UnauthorizedException('Invalid refresh token');

    const accessToken = this.jwt.sign(
      { sub: payload.sub },
      { expiresIn: '10m' },
    );
    const newRefreshToken = this.jwt.sign(
      { sub: payload.sub },
      { expiresIn: '30d' },
    );

    // update in db
    await this.rtService.save(
      payload.sub,
      newRefreshToken,
      new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    );

    return { accessToken, newRefreshToken };
  }
}
