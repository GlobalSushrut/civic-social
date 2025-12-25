import { SetMetadata } from '@nestjs/common';
import { Permission } from './permissions.enum';

export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata('permissions', permissions);
