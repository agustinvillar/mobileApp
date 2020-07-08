import { Component } from '@angular/core';
import { ViewController, ModalController, NavController, Platform, MenuController } from 'ionic-angular';
import { SwalProvider } from '../../providers/swal/swal';
import { GeneralProvider } from '../../providers/API/general/general';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { UserProvider } from '../../providers/user/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { NavParams } from 'ionic-angular/navigation/nav-params';
import { BookingProvider } from '../../providers/booking/booking';
import { CartPage } from '../cart/cart';
import { ModalqrPage } from '../modalqr/modalqr';
import { CategoriesPage } from '../categories/categories';
import { ERROR_TAKEAWAY_QR_NOT_FOUND } from '../../providers/errors';


@Component({
  selector: 'page-modalTakeAwayQR',
  templateUrl: 'modalTakeAwayQR.html',
})
export class ModalTakeAwayQRPage {

  constructor(
    public viewCtrl: ViewController, public modalCtrl: ModalController, public nav: NavController,
    public loadingProvider: LoadingProvider, public platform: Platform, private swalProvider: SwalProvider,
    public userProvider: UserProvider, private generalProvider: GeneralProvider,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider,
    public menuCtrl: MenuController, public navParams: NavParams, public bookingProvider: BookingProvider
  ) {

  }

  ionViewDidEnter() {
    this.menuCtrl.enable(true);
  }

  showOpenLoader() {
    this.loadingProvider.present('Procesando código...');
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }

  scanQR() {
    let modal = this.modalCtrl.create(ModalqrPage);
    modal.onDidDismiss((data: any) => {
      try {
        let qrCode = data.barcodeData;
        if (qrCode.text) {
          let store = this.storeProvider.getStoreByTakeAwayQR(qrCode.text);
          if(store){
            this.nav.push(CategoriesPage, {
              isTakeAway: true, store: store, immediateTA:true
            });
          }else{
            this.swalProvider.showInfo(ERROR_TAKEAWAY_QR_NOT_FOUND, 'error');
          }
        }else{
          this.swalProvider.showInfo(ERROR_TAKEAWAY_QR_NOT_FOUND, 'error');
        }
      }catch(err){
        this.swalProvider.showInfo(ERROR_TAKEAWAY_QR_NOT_FOUND, 'error');
      }
    });
    modal.present();
  }

}
