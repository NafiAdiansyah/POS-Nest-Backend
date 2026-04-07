import { SetMetadata } from '@nestjs/common';

// Ini akan kita pakai seperti ini: @Roles('superadmin')
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
