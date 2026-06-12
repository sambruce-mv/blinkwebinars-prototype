import { ApiProperty } from '@nestjs/swagger';

export class ViewerSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  email!: string;

  @ApiProperty({ nullable: true })
  name!: string | null;

  @ApiProperty({ nullable: true })
  segment!: string | null;

  @ApiProperty({ nullable: true })
  watchChoice!: string | null;

  @ApiProperty()
  createdAt!: Date;
}

export class ListViewersResponseDto {
  @ApiProperty({ type: [ViewerSummaryDto] })
  viewers!: ViewerSummaryDto[];

  @ApiProperty()
  meta!: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
