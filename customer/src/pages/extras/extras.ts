import { Component } from '@angular/core';
import { NavController, NavParams, ViewController } from 'ionic-angular';

import { ErrorLog } from '../../models/ErrorLog';
import { Extra } from '../../models/extra';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ERROR_TRY_AGAIN } from '../../providers/errors';

import { CartProvider } from '../../providers/cart/cart';
import { LogProvider } from '../../providers/log/log';
import { SwalProvider } from '../../providers/swal/swal';

@Component({
  selector: 'page-extras',
  templateUrl: 'extras.html',
})
export class ExtrasPage {
  isModal: boolean = false;
  total: number = 0;
  extras: Array<Extra>;
  tableOpening: TableOpening;
  tableFamily: TableOpeningFamily;
  previousExtras: Array<Extra>;

  constructor(
    private nav: NavController, private navParams: NavParams, private viewCtrl: ViewController,
    private swalProvider: SwalProvider, private cartProvider: CartProvider, private logProvider: LogProvider
  ) {
    this.extras = this.navParams.get('extras');
    this.tableOpening = this.navParams.get('tableOpening');
    this.tableFamily = this.navParams.get('tableFamily');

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

  async add() {
    try {
      if (this.isModal) {
        this.viewCtrl.dismiss(this.getSelection());
      } else {
        await this.cartProvider.confirmTableExtras(this.tableOpening, this.tableFamily, this.getSelection());
        this.nav.pop();
      }

    } catch(e) {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        userId: this.tableOpening ? this.tableOpening.userId : null,
        page: "ExtrasPage",
        function: "add ADD213",
        module: "mobileApp"
      }
      this.logProvider.addError(error)
      this.logProvider.logErrors(error);
      this.logProvider.sendErrorViaEmail(error);
      this.swalProvider.showInfo(ERROR_TRY_AGAIN, 'error');
    }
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
