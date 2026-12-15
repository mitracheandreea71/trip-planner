import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AttractionsController } from './attractions.controller.js';

@Module({ imports: [AuthModule], controllers: [AttractionsController] })
export class AttractionsModule {}
