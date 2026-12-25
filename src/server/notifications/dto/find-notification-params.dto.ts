import { IsMongoId } from "class-validator";

export class FindNotificationParamsDto {
  @IsMongoId()
  id!: string;
}
