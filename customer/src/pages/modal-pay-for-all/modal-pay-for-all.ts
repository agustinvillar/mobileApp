import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams, ViewController } from 'ionic-angular';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { UserProvider } from '../../providers/user/user';
import { OrderProvider } from '../../providers/order/order';
import { Order } from '../../models/order';
import { TableProvider } from '../../providers/table/table';
import Swal from 'sweetalert2'
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { TableOpening } from '../../models/tableOpening';
import { Subscription } from 'rxjs';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { ERROR_PAY_FOR_ALL_EVERYONE_PAYING_THEMSELVES } from '../../providers/errors';
import { PAY_FOR_ALL_CONFIRM } from '../../providers/messages';

/**
 * Generated class for the ModalPayForAllPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */
@Component({
  selector: 'page-modal-pay-for-all',
  templateUrl: 'modal-pay-for-all.html',
})
export class ModalPayForAllPage {
  tableOpeningFamily: TableOpeningFamily;
  allOtherOrders: Array<Order>;
  userId: string;
  shownDescriptions: Array<string> = [];
  loaded;
  tableOpening: TableOpening;
  orderSubscription: Subscription;
  familySubscription: Subscription;
  familyOrders: any;

  constructor(public navCtrl: NavController, public navParams: NavParams,
    public userProvider: UserProvider, public viewCtrl: ViewController,
    public orderProvider: OrderProvider, public tableProvider: TableProvider,
    public swalProvider: SwalProvider, public loadingProvider: LoadingProvider,
    public commonCodeProvider: CommonCodeProvider) {
    this.loaded = false;
    this.tableOpeningFamily = this.navParams.get('tableOpeningFamily');
    this.tableOpening = this.navParams.get('tableOpening');
    this.userId = this.userProvider.getUid();

    this.orderSubscription = this.orderProvider.ordersSubject.subscribe(async res => {
      this.getOrders();
      this.loaded = true;
      this.loadingProvider.dismiss();
    });
    this.familySubscription = this.tableProvider.tableOpeningFamilySubject.subscribe(async res => {
      this.tableOpeningFamily = res;
      await this.getOrders()
      if (this.familyOrders) {
        this.orderProvider.loadOrdersFamily(this.tableOpeningFamily, this.familyOrders);
        this.allOtherOrders = this.orderProvider.filterOtherPeopleOrders(this.tableOpeningFamily, this.tableOpening);
      }
      if (!this.checkIfIcanStillPay(res)) {
        Swal.clickCancel();
        this.swalProvider.showInfo(ERROR_PAY_FOR_ALL_EVERYONE_PAYING_THEMSELVES, 'error');
        this.viewCtrl.dismiss();
      }
    });
  }

  async getOrders() {
    this.familyOrders = await this.orderProvider.getAllFamilyOrdersQuery(this.tableOpeningFamily.id);
    this.orderProvider.loadOrdersFamily(this.tableOpeningFamily, this.familyOrders);
    this.allOtherOrders = this.orderProvider.filterOtherPeopleOrders(this.tableOpeningFamily, this.tableOpening);
  }

  ionViewDidLeave() {
    this.familySubscription.unsubscribe();
    this.orderSubscription.unsubscribe();
  }


  checkIfIcanStillPay(tableOpeningFamily) {
    let canPayForAll = false;
    for (let to of tableOpeningFamily.tableOpenings) {
      if (to.id != this.tableOpening.id) canPayForAll = canPayForAll || (!to.closed && !to.confirmationCash && !to.isPayingFlow);
    }
    return canPayForAll;
  }



  dismiss() {
    this.viewCtrl.dismiss();
  }

  showDescription(orderNumber: string) {
    return this.shownDescriptions.indexOf(orderNumber) !== -1;
  }
  toggleDescription(orderNumber: string) {
    if (this.showDescription(orderNumber)) {
      this.shownDescriptions = this.shownDescriptions.filter(order => {
        return order !== orderNumber;
      });
    } else {
      this.shownDescriptions.push(orderNumber);
    }
  };

  acceptAll() {
    let text = "<p>" + PAY_FOR_ALL_CONFIRM + "</p>";

    this.swalProvider.showConfirm(
      'Aceptar',
      'btnAceptPayForAll',
      'Volver',
      'btnGiveOptionsBack',
      '¿Desea pagar por todos?',
      text,
      'warning'
    );

    let btn = document.getElementById("btnGiveOptionsBack");
    btn.addEventListener("click", () => {
      Swal.clickCancel();
    });
    let btn2 = document.getElementById("btnAceptPayForAll");
    btn2.addEventListener("click", () => {
      this.loadingProvider.present();
      Swal.clickCancel();
      this.tableProvider.transactionPayAll(this.tableOpening, true).then(res => {
        this.viewCtrl.dismiss({ accepted: true, tableFamily: this.tableOpeningFamily });
      }, err => {
        this.swalProvider.showInfo(err, 'error');
        this.viewCtrl.dismiss();
        this.loadingProvider.dismiss();
      });
    });
  }

}
