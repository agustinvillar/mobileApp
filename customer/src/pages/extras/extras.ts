import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';
import { Extra } from '../../models/extra';

@Component({
  selector: 'page-extras',
  templateUrl: 'extras.html',
})
export class ExtrasPage {
  isModal: boolean = false;
  total: number = 0;
  extras: Array<Extra>;
  previousExtras: Array<Extra>;

  constructor(
    private nav: NavController, private navParams: NavParams, private viewCtrl: ViewController
  ) {
    this.extras = this.navParams.get('extras');
    this.navParams.get('isModal') ? 
      this.isModal = true : 
      this.extras.forEach(extra => extra.checked = false);
    this.previousExtras = this.getSelection();
    this.calculateTotal();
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
    if (this.isModal) return this.viewCtrl.dismiss(this.getSelection());
  }

  dismiss() {
    if (this.isModal) {
      this.resetSelection();
      this.add();
    } else {
      this.nav.pop();
    }
  }

  calculateTotal() {
    this.total = 0;
    this.extras.forEach((extra: Extra) => {
      if (extra.checked) this.total += +extra.price;
    });
  }
}
