import { BaseFindQueryDto } from "@kira-joo/backend-toolkit-core";
import { IsIn, IsOptional } from "class-validator";

export class ListNotificationsQueryDto extends BaseFindQueryDto {
  /** `"true"` lists only what the caller has not read yet. */
  @IsOptional()
  @IsIn(["true"])
  unread?: "true";
}
