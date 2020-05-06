import { NgModule } from '@angular/core';
import { IonicPageModule } from 'ionic-angular';
import { MaphmsPage } from './maphms';

@NgModule({
  declarations: [
    MaphmsPage,
  ],
  imports: [
    IonicPageModule.forChild(MaphmsPage),
  ],
})
export class MaphmsPageModule {}
