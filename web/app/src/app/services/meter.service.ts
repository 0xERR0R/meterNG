import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Meter } from '../models/meter';
import {HttpClient} from "@angular/common/http";

@Injectable({
  providedIn: 'root'
})
export class MeterService {
  constructor(private http: HttpClient) { }

  getMeters(): Observable<Meter[]> {
    return this.http.get<Meter[]>('/api/meters')
  }

  getMetersWithLatestValues(): Observable<Meter[]> {
    return this.http.get<Meter[]>('/api/meters', { params: { latest: true } });
  }
}
