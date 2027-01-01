import { provideHttpClient } from '@angular/common/http';
import { enableProdMode, ErrorHandler, provideZoneChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { PreloadAllModules, provideRouter, RouteReuseStrategy, withPreloading } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, barChartOutline, listOutline, sadOutline, settingsOutline, speedometerOutline, thumbsUpOutline, trash } from 'ionicons/icons';
import { AppComponent } from './app/app.component';
import { routes } from './app/app.routes';
import { NotificationErrorHandler } from './app/shared/error-handler';
import { environment } from './environments/environment';

if (environment.production) {
  enableProdMode();
}

addIcons({ add, barChartOutline, listOutline, sadOutline, settingsOutline, speedometerOutline, thumbsUpOutline, trash });

bootstrapApplication(AppComponent, {
  providers: [
    provideZoneChangeDetection(),
    provideHttpClient(),
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    { provide: ErrorHandler, useClass: NotificationErrorHandler },
  ],
}).catch(err => console.error(err));
