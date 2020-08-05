import { Component } from '@angular/core';
import { MenuController } from 'ionic-angular';


@Component({
  selector: 'page-ioslocationerror',
  templateUrl: 'ioslocationerror.html',
})
export class IoslocationerrorPage {

  constructor(public menuCtrl: MenuController) {
    this.menuCtrl.swipeEnable(false);
  }
}
