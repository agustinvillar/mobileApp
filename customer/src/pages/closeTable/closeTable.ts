import { Component } from '@angular/core';
import { NavController, NavParams, MenuController } from 'ionic-angular';
import { User } from "../../models/user";
import { ReviewStorePage } from '../reviewStore/reviewStore';
import { TableOpening } from "../../models/tableOpening";
import { LandingPage } from '../landing/landing';
import { SwalProvider } from '../../providers/swal/swal';
import { UserProvider } from '../../providers/user/user';
import { TableProvider } from '../../providers/table/table';
import { PaymentProvider } from '../../providers/payment/payment';
import { ModalReceiptDetailsPage } from '../modalReceiptDetails/modalReceiptDetails';
import { SRIntegrationProvider } from '../../providers/SRIntegration/SRIntegration';
import { Platform } from 'ionic-angular/platform/platform';


@Component({
  selector: 'page-closeTable',
  templateUrl: 'closeTable.html'
})
export class CloseTablePage {
  isEditing = false;
  address: any;
  store: any;
  table: any;
  user: User;
  tableOpening: TableOpening;
  totalToPay = 0;
  payMethod: any;
  consumption: boolean;

  constructor(
    public nav: NavController, public navParams: NavParams, public menuCtrl: MenuController, 
    private swalProvider: SwalProvider, public userProvider:UserProvider, public tableProvider:TableProvider,
    private paymentProvider: PaymentProvider, public platform: Platform, public srIntegrationProvider: SRIntegrationProvider
  ) {   
    this.store = this.navParams.get('store');
    this.consumption = this.navParams.get('consumption');
    this.tableOpening = this.navParams.get('tableOpening');
    if (!this.store) {
      if(this.nav.getPrevious().data){
        this.store = this.nav.getPrevious().data.store;
      }
    }
    if (!this.tableOpening && this.nav.getPrevious().data) {
      this.tableOpening = this.nav.getPrevious().data.tableOpening;
    } 
    if (this.tableOpening && !this.tableOpening.payMethod && this.store.softIntegrated && this.store.softName && this.store.softId) {
      this.srIntegrationProvider.closeTable(this.store, this.tableOpening);
    }
    this.platform.registerBackButtonAction(() => {
      if (this.nav.canGoBack()) {
        this.nav.pop();
      }
    })
  }

  feedback(store) {
    this.nav.push(ReviewStorePage, { store: store, tableOpening: JSON.parse(JSON.stringify(this.tableProvider.getCurrentTableOpening())) });
  }

  backToStart() {
    this.setClosedTableQuestion();
    this.swalProvider.showInfo('¡Gracias por usar Menoo!', 'success', 1200, false, 'swal-auto-width');
    this.nav.setRoot(LandingPage);
  }

  setClosedTableQuestion() {
    this.tableProvider.stopSubscriptionToTableFamily();
    this.userProvider.removeCurrentFamilyFromUser();
    this.tableProvider.setFirsTimeHeard(true);
  }

  seeReceipt() {
    let payment = this.paymentProvider.getPaymentByTableOpeningId(this.tableOpening.id);
    if (payment) {
      this.nav.setRoot(ModalReceiptDetailsPage, { payment: payment });
    }
  }
}
