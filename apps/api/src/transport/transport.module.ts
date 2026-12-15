import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TransportController } from './transport.controller.js';

@Module({ imports: [AuthModule], controllers: [TransportController] })
export class TransportModule {}
