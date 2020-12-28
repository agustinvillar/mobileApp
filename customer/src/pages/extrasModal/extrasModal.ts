import { Component } from '@angular/core';
import { NavParams, ViewController } from 'ionic-angular';

@Component({
  selector: 'page-extrasModal',
  templateUrl: 'extrasModal.html',
})
export class ExtrasModalPage {
  extras: Array<any>;
  previousExtras: Array<any>;

  constructor(public navParams: NavParams, private viewCtrl: ViewController) {
    this.extras = navParams.get('extras');
    this.previousExtras = this.getSelection();
  }

  getSelection() {
    let selectedExtras = [];
    this.extras.forEach(extra => {
      if (extra.checked) {
        selectedExtras.push(extra);
      }
    });
    return selectedExtras;
  }

  resetSelection() {
    this.extras.forEach(extra => {
      extra.checked = false;
      for (let i=0; i < this.previousExtras.length; i++) {
        if (this.previousExtras[i].name === extra.name) { 
          extra.checked = true;
          break;
        }
      }
    });
  }

  add() {
    this.viewCtrl.dismiss(this.getSelection());
  }

  dismiss() {
    this.resetSelection();
    this.add();
  }
}
