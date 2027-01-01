import {ChangeDetectionStrategy, Component} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {ReadingsService} from "../../services/readings.service";
import {IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle, IonContent,
  IonItem, IonLabel, IonList, IonListHeader, IonRadio, IonRadioGroup, ToastController} from '@ionic/angular';

@Component({
  imports: [FormsModule, IonButton, IonCard, IonCardContent, IonCardHeader, IonCardSubtitle, IonCardTitle,
    IonContent, IonItem, IonLabel, IonList, IonListHeader, IonRadio, IonRadioGroup],
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
})
export class AdminPage {

  fileToUpload: File = null;
  selectedType: string = 'Full';

  constructor(private readingsService: ReadingsService, private toastController: ToastController) {
  }

  handleFileInput(event) {
    this.fileToUpload = event.target.files.item(0);
  }

  onSubmitImport() {
    this.readingsService.uploadImportFile(this.fileToUpload, this.selectedType === "Incremental") //
      .subscribe(res => {
        this.showNotification(res).then()
      })
  }

  async showNotification(cnt: number) {
    const toast = await this.toastController.create({
      message: cnt + ' record(s) imported',
      color: "success",
      duration: 5000,
      position: 'top',
      icon: 'thumbs-up-outline'
    });

    await toast.present();
  }
}
