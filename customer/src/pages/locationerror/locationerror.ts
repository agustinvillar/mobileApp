import { Component } from '@angular/core';
import { MenuController } from 'ionic-angular';

/**
 * Generated class for the LocationerrorPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-locationerror',
  templateUrl: 'locationerror.html',
})
export class LocationerrorPage {

  constructor(public menuCtrl: MenuController) {
    this.menuCtrl.swipeEnable(false);
  }
}
