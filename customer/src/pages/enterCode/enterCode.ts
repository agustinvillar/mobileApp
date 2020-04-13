import { Component } from '@angular/core';
import { MenuController, Platform, NavController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';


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
    platform.registerBackButtonAction(() =>{
      this.nav.pop();
    });
    menuCtrl.enable(false);
  }

  enterCode() {
    this.tableProvider.getTableByShortCode(this.code);
    this.loadingProvider.present('Procesando código...');
    this.nav.pop();
  }
}
