import { Module } from '@nestjs/common';
import { TransportController } from './transport.controller.js';

@Module({ controllers: [TransportController] })
export class TransportModule {}
