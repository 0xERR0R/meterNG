import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { provideIonicAngular } from '@ionic/angular';

// Ionic segments scroll the selected button into view. jsdom has no layout engine.
Element.prototype.scrollTo ??= () => {};

export default [provideHttpClient(), provideHttpClientTesting(), provideRouter([]), provideIonicAngular()];
