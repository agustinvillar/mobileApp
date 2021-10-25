import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { AppModule } from './app.module';
import { enableProdMode } from '@angular/core';

enableProdMode();

console.warn = function () { };
console.error = function () { };

platformBrowserDynamic().bootstrapModule(AppModule);
