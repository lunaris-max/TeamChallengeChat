import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T> {
  @ApiProperty({ example: true })
  success: boolean;

  @ApiProperty({ example: { id: '652cd2e1', login: 'testuser' } })
  data?: T;

  @ApiProperty({ example: 'Something went wrong', required: false })
  message?: string;

  @ApiProperty({ example: null, required: false })
  error?: any;

  @ApiProperty({ example: { page: 1, limit: 10 }, required: false })
  meta?: any;
}
