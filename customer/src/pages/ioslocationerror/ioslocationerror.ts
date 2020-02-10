import { Component } from '@angular/core';
import { MenuController } from 'ionic-angular';

/**
 * Generated class for the IoslocationerrorPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-ioslocationerror',
  templateUrl: 'ioslocationerror.html',
})
export class IoslocationerrorPage {

  constructor(public menuCtrl: MenuController) {
    this.menuCtrl.swipeEnable(false);
  }
}
