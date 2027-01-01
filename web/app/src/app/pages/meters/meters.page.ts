import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonContent, IonItem, IonLabel, IonList, ViewWillEnter } from '@ionic/angular';
import { Meter } from '../../models/meter';
import { MeterService } from '../../services/meter.service';

@Component({
  imports: [IonContent, IonItem, IonLabel, IonList],
  changeDetection: ChangeDetectionStrategy.Eager,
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
