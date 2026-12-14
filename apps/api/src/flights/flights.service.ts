import { Injectable, ServiceUnavailableException } from '@nestjs/common';

export type FlightSearchQuery = { from: string; to: string; date?: string };
export interface FlightProvider { search(query: FlightSearchQuery): Promise<unknown[]>; }

@Injectable()
export class FlightsService {
  async search(_query: FlightSearchQuery): Promise<{ status: string; results: never[] }> {
    // Provider interface is the integration seam; no live fare provider is configured yet.
    throw new ServiceUnavailableException({ status: 'provider_not_configured', message: 'Căutarea zborurilor live nu este activată încă.' });
  }
}
