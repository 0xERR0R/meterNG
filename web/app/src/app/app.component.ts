import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IonApp, IonIcon, IonLabel, IonLoading, IonTabBar, IonTabButton, IonTabs } from '@ionic/angular';
import { GuiService } from './services/gui.service';

@Component({
  imports: [IonApp, IonIcon, IonLabel, IonLoading, IonTabBar, IonTabButton, IonTabs],
  changeDetection: ChangeDetectionStrategy.Eager,
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  readonly loading = inject(GuiService).loading;
}
