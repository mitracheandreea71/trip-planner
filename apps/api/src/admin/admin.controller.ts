import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { AdminGuard } from './admin.guard.js';
import { AdminService } from './admin.service.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly admin: AdminService) {}

  @Get('registration-requests')
  listRequests() {
    return this.admin.listRequests();
  }

  @Post('registration-requests/:id/approve')
  approve(@Param('id') id: string) {
    return this.admin.approveRequest(id);
  }

  @Post('registration-requests/:id/reject')
  reject(@Param('id') id: string) {
    return this.admin.rejectRequest(id);
  }

  @Get('users')
  listUsers() {
    return this.admin.listUsers();
  }

  @Post('users/:id/deactivate')
  deactivateUser(@Param('id') id: string) {
    return this.admin.deactivateUser(id);
  }
}
