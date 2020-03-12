import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';

@Component({
  selector: 'page-extrasModal',
  templateUrl: 'extrasModal.html',
})
export class ExtrasModalPage {
  extras: Array<any>;
  selectedExtras: string = '';

  constructor(public navParams: NavParams, private viewCtrl: ViewController) {
    this.extras = navParams.get('extras');
  }

  add() {
    let selectedExtras = [];
    this.extras.forEach(extra => {
      if (extra.checked) {
        selectedExtras.push(extra);
      }
    });
    this.viewCtrl.dismiss(this.selectedExtras);
  }
}
