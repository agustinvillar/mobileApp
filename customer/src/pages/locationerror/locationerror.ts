import { Component } from '@angular/core';
import { MenuController } from 'ionic-angular';

@Component({
  selector: 'page-locationerror',
  templateUrl: 'locationerror.html',
})
export class LocationerrorPage {

  constructor(public menuCtrl: MenuController) {
    this.menuCtrl.swipeEnable(false);
  }
}
