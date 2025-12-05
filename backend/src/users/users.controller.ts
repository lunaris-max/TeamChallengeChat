import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import {
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('create')
  @ApiOperation({ summary: 'Create user ' })
  @ApiResponse({
    status: 201,
    description: 'Create user without auth',
    schema: {
      example: {
        success: true,
        data: {
          id: '652cd2e1f91abc9921d',
          login: 'testuser',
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
  async register(@Body() createUserDto: CreateUserDto) {
    const user = await this.usersService.create(createUserDto);
    return {
      success: true,
      data: { login: user.login, email: user.email, id: user._id },
      message: 'User registered successfully',
    };
  }
}
