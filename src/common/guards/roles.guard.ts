import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../enums/user-role.enum';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const requiredRaw = this.reflector.getAllAndMerge(ROLES_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    const required: UserRole[] = Array.isArray(requiredRaw) ? (requiredRaw as UserRole[]) : [];
    if (required.length === 0) return true;

    const { user } = ctx.switchToHttp().getRequest();
    const role: UserRole | null = user && user.role ? (user.role as UserRole) : null;
    return role !== null && required.includes(role);
  }
}