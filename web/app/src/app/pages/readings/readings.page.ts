import {DatePipe, KeyValuePipe} from '@angular/common';
import {ChangeDetectionStrategy, Component, OnInit} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {RouterLink} from '@angular/router';
import {AlertController, IonContent, IonFab, IonFabButton, IonHeader, IonIcon, IonItem, IonItemOption,
  IonItemOptions, IonItemSliding, IonLabel, IonList, IonSelect, IonSelectOption, IonToolbar,
  ToastController, ViewDidEnter} from '@ionic/angular';
import {YearsFilterComponent} from '../../components/years-filter/years-filter.component';
import {Reading} from '../../models/reading';
import {ReadingsService} from '../../services/readings.service';
import {MeterService} from '../../services/meter.service';
import {Meter} from '../../models/meter';
import {GuiService} from "../../services/gui.service";

@Component({
  imports: [DatePipe, FormsModule, KeyValuePipe, RouterLink, YearsFilterComponent, IonContent, IonFab,
    IonFabButton, IonHeader, IonIcon, IonItem, IonItemOption, IonItemOptions, IonItemSliding, IonLabel,
    IonList, IonSelect, IonSelectOption, IonToolbar],
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-readings',
  templateUrl: './readings.page.html',
  styleUrls: ['./readings.page.scss'],
})
export class ReadingsPage implements OnInit, ViewDidEnter {
  readings: Reading[] = [];

  meters: Map<string, Meter> = new Map<string, Meter>();

  searchYears: string[] = [];
  searchMeters: string[] = [];

  constructor(private readingsService: ReadingsService,
              private meterService: MeterService,
              private toastController: ToastController,
              private alertController: AlertController,
              private gui: GuiService) {
  }


  ngOnInit() {
    this.gui.wrapLoading(this.meterService.getMeters()).subscribe(res => {
      res.forEach(meter => this.meters.set(meter.name, meter))
    });
  }

  ionViewDidEnter(): void {
    this.loadReadings()
  }

  loadReadings() {
    this.gui.wrapLoading(this.readingsService.getReadings(this.searchMeters, this.searchYears)).subscribe(res => this.readings = res);
  }

  async deleteReading(id: number) {
    const alert = await this.alertController.create({
      header: 'Delete reading?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
        },
        {
          text: 'OK',
          role: 'confirm',
          handler: () => {
            this.readingsService.deleteReading(id).subscribe(() => {
              this.showDeletedNotification()
              this.loadReadings()
            })
          },
        },
      ],
    });


    await alert.present();
  }

  async showDeletedNotification() {
    const toast = await this.toastController.create({
      message: 'reading deleted',
      color: "success",
      duration: 5000,
      position: 'top',
      icon: 'thumbs-up-outline'
    });

    await toast.present();
  }

  onYearsChanged(y: string[]) {
    this.searchYears = y
    this.loadReadings()
  }


}
