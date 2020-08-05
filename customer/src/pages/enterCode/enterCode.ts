import { Component } from '@angular/core';
import { MenuController, NavController, Platform } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableProvider } from '../../providers/table/table';


@Component({
  selector: 'page-enterCode',
  templateUrl: 'enterCode.html'
})

export class EnterCodePage {
  code: string;
  tableOpeningFamily: TableOpeningFamily;

  constructor(
    public platform: Platform, public menuCtrl: MenuController, public nav: NavController,
    public loadingProvider: LoadingProvider, public tableProvider: TableProvider
  ) {

  }

  ionViewWillEnter() {
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      }
    });
  }

  enterCode() {
    this.tableProvider.getTableByShortCode(this.code);
    this.loadingProvider.present('Procesando código...');
    this.nav.pop();
  }
}
