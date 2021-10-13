import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { BUILD_TYPE } from '../providers/constants';
import { AppModule } from './app.module';
import { enableProdMode } from '@angular/core';

enableProdMode();

if (BUILD_TYPE != 'PRODUCTION') {
    
    console.warn = function () { };
    console.error = function () { };
}


platformBrowserDynamic().bootstrapModule(AppModule);
