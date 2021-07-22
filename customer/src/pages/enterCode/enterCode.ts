import { Component } from '@angular/core';
import { MenuController, Platform, NavController } from 'ionic-angular';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { SwalProvider } from '../../providers/swal/swal';
import { AnalyticsProvider } from '../../providers/analytics/analytics';


@Component({
  selector: 'page-enterCode',
  templateUrl: 'enterCode.html'
})

export class EnterCodePage {
  code: string;
  tableOpeningFamily: TableOpeningFamily;

  constructor(
    public platform: Platform, public menuCtrl: MenuController, public nav: NavController,
    public loadingProvider: LoadingProvider, public tableProvider: TableProvider,
    public swalProvider: SwalProvider, private analyticsProvider: AnalyticsProvider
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
    this.tableProvider.getTableByShortCode(this.code).catch(err => {
      this.analyticsProvider.logButtonClicked('err_getTableByCode', 'CLOSE_TABLE_CHECKOUT');
      this.swalProvider.showInfo(err, 'error');
      this.loadingProvider.dismiss();
    })
    this.loadingProvider.present('Procesando código...');
    this.nav.pop();
  }
}
