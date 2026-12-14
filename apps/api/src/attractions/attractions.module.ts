import { Module } from '@nestjs/common';
import { AttractionsController } from './attractions.controller';

@Module({ controllers: [AttractionsController] })
export class AttractionsModule {}
