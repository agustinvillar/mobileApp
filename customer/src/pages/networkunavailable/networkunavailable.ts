import { Component } from '@angular/core';
import { MenuController } from 'ionic-angular';

@Component({
  selector: 'page-networkunavailable',
  templateUrl: 'networkunavailable.html',
})
export class NetworkunavailablePage {

  constructor(public menuCtrl: MenuController) {
    this.menuCtrl.swipeEnable(false);
  }

}
