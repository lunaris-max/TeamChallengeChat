import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import type { Response, Request } from 'express';

import { UsersService } from 'src/users/users.service';
import { CreateUserDto } from 'src/users/dto/create-user.dto';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';
import { LoginAuthDto } from './dto/login-auth.dto';
import { RefreshTokenService } from './../refresh-token/refresh-token.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly RefreshTokenService: RefreshTokenService,
    private usersService: UsersService,
  ) {}

  @Post('register')
  @HttpCode(201)
  @ApiOperation({ summary: 'User registration and authentication' })
  // 201
  @ApiResponse({
    status: 201,
    description: 'User registered',
    schema: {
      example: {
        success: true,
        data: {
          id: '652cd2e1f91abc9921d',
          login: 'test_user',
          email: 'testuser@mail.com',
          accountStatus: 'active',
        },
        message: 'User registered successfully',
      },
    },
  })
  // 409
  @ApiResponse({
    status: 409,
    description: 'Login or Email already exists',
    schema: {
      example: {
        success: false,
        message: 'User already exists',
      },
    },
  })
  async register(
    @Body() createUserDto: CreateUserDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    //  create user
    const { accessToken, refreshToken, data } =
      await this.authService.register(createUserDto);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      maxAge: 10 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return {
      success: true,
      data,
      message: 'User registered successfully',
    };
  }

  // auth

  @Post('login')
  @HttpCode(200)
  @ApiOperation({ summary: 'User authentication' })
  // 200
  // 201
  @ApiResponse({
    status: 200,
    description: 'User registered',
    schema: {
      example: {
        success: true,
        message: 'User authenticated successfully',
      },
    },
  })
  async auth(
    @Body() LoginAuthDto: LoginAuthDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    //  create user
    const { accessToken, refreshToken } =
      await this.authService.login(LoginAuthDto);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      maxAge: 10 * 60 * 1000,
    });

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });

    return {
      success: true,

      message: 'User authenticated successfully',
    };
  }

  // refresh
  @Post('refresh')
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'Tokens refreshed',
    schema: {
      example: {
        success: true,
        message: 'Tokens refreshed successfully',
      },
    },
  })
  async refresh(
    @Req() req: Request & { cookies: { refreshToken?: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.refreshToken;
    console.log('Refresh token =', refreshToken);

    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const { accessToken, newRefreshToken } =
      await this.authService.refresh(refreshToken);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      maxAge: 10 * 60 * 1000, // 10 min
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });

    return { success: true, message: 'Tokens refreshed successfully' };
  }

  @Post('logout')
  @HttpCode(200)
  @ApiResponse({
    status: 200,
    description: 'User registered',
    schema: {
      example: {
        success: true,
        message: 'Logged out successfully',
      },
    },
  })
  async logout(
    @Req() req: Request & { cookies: { refreshToken?: string } },
    @Res({ passthrough: true }) res: Response,
  ) {
    const refreshToken = req.cookies?.refreshToken;

    if (refreshToken) {
      // delete refresh from db
      await this.RefreshTokenService.removeByToken(refreshToken);
    }

    // Clear cookie
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return { success: true, message: 'Logged out successfully' };
  }
}
