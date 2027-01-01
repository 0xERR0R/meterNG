import { Component } from '@angular/core';
import { ViewWillEnter } from '@ionic/angular';
import { Meter } from 'src/app/models/meter';
import { MeterService } from 'src/app/services/meter.service';

@Component({
  selector: 'app-meters',
  templateUrl: './meters.page.html',
  styleUrls: ['./meters.page.scss'],
})
export class MetersPage implements ViewWillEnter {
  meters: Meter[] = []

  constructor(private meterService: MeterService) { }

  ionViewWillEnter() {
    this.meterService.getMetersWithLatestValues().subscribe(res => this.meters = res);
  }

}
