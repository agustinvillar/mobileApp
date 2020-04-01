import { Component } from '@angular/core';
import { ViewController, ModalController, LoadingController, Loading, NavController, Platform, AlertController, Events } from 'ionic-angular';
import { ModalqrPage } from '../modalqr/modalqr';
import { TableProvider } from '../../providers/table/table';
import { LandingPage } from '../landing/landing';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { SwalProvider } from '../../providers/swal/swal';
import { GeneralProvider } from '../../providers/API/general/general';
import moment from 'moment';
import { TableOpening } from '../../models/tableOpening';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { Geolocation } from '@ionic-native/geolocation';


@Component({
  selector: 'page-modalJoinTable',
  templateUrl: 'modalJoinTable.html',
})
export class ModalJoinTablePage {
  clickedScanCode = false;
  clickedInputCode = false;
  user: User;
  tableOpeningFamily: TableOpeningFamily;
  barcodeData: any;
  loading: Loading;
  readonly MAX_DISTANCE_FROM_STORE: number = 4;

  constructor(
    public viewCtrl: ViewController, public modalCtrl: ModalController, public navCtrl: NavController, 
    public loadingCtrl: LoadingController, public tableProvider: TableProvider, public platform: Platform, 
    public alertCtrl: AlertController, public events: Events, private swalProvider: SwalProvider, 
    public userProvider: UserProvider, private generalProvider: GeneralProvider, private geolocation: Geolocation,
    public storeProvider: StoreProvider, public commonCodeProvider: CommonCodeProvider
  ) { 
      this.userProvider.getCurrent().take(1).subscribe(usu => {
        this.user = usu;
      });

      this.events.subscribe('foundTableToOpenQR', (table) => {    
        if (table && table != null) {
          this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
          if (this.tableOpeningFamily) {
            this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
            this.tableProvider.updateCurrentFamily(this.tableOpeningFamily.id);
          }
          if (table.isBusy && this.tableOpeningFamily == null) {
            this.hideLoader();
            this.swalProvider.showInfo(
              'Mesa abierta. Si quieres unirte, pídele a la persona que la abrió que comparta la mesa.',
              'warning'
            );
          } else {
            this.generalProvider.getServerTime().then(time => {
              this.openTable(table, time);
            });
          }
        } else {
          this.hideLoader();
          this.swalProvider.showInfo('Código Inválido. Vuelve a intentarlo o espera unos segundos.', 'error');
        }
        this.clickedScanCode = false;
        this.clickedInputCode = false;
        this.events.unsubscribe('foundTableToOpenQR');
      });
  }

  showOpenLoader() {
    this.loading = this.loadingCtrl.create({
      content: 'Procesando código ...'
    });
    this.loading.present();
  }
  
  scanQR() {
    if (!this.clickedScanCode) {
      this.clickedScanCode = true;
    }
    let modal = this.modalCtrl.create(ModalqrPage);
    modal.onDidDismiss((data: any) => {
      this.barcodeData = data.barcodeData;
      if (this.barcodeData.text) {
        this.showOpenLoader();
        this.tableProvider.getTableByQRCode(this.barcodeData.text);
      }
      if (this.barcodeData.text == "") {
        this.platform.registerBackButtonAction(() => {
          this.navCtrl.setRoot(LandingPage);
        });
      }
    });
    modal.present();
  }

  enterCode() {
    let alert = this.alertCtrl.create({
      title: 'Ingresa el Código',
      inputs: [
        {
          name: 'Codigo',
          placeholder: 'código'
        }
      ],
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {
            this.clickedScanCode = false;
            this.clickedInputCode = false;
          }
        },
        {
          text: 'Ingresar',
          handler: data => {
            if (!this.clickedInputCode) {
              this.showOpenLoader();
              this.clickedInputCode = true;
              this.tableProvider.getTableByShortCode(data.Codigo);
              this.clickedScanCode = false;
            }

          }
        }
      ]
    });
    alert.present().then(() => {
      setTimeout(() => {
        const firstInput: any = document.querySelector('ion-alert input');
        firstInput.focus();
      }, 200)
      return;
    });
  }

  openTable(table, time) {
    this.storeProvider.get(table.storeId).take(1).subscribe(store => {
      if (this.getIfOpen(store, time)) {
        this.geolocation.getCurrentPosition().then((resp) => {
          this.user.lat = resp.coords.latitude;
          this.user.long = resp.coords.longitude;
          store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
          if (store.distanceFromUser <= this.MAX_DISTANCE_FROM_STORE) {
              let now = moment(time, 'YYYY-MM-DD HH:mm');
              let createdAt = moment(now.format(), moment.ISO_8601).format("YYYY-MM-DD HH:mm");
              let tableOpening = new TableOpening();
              tableOpening.userId = this.tableProvider.getUserId();
              tableOpening.storeId = store.id;
              tableOpening.bookingId = '';
              tableOpening.tableNumber = table.numberId;
              tableOpening.tableCapacity = table.capacity;
              if (this.tableOpeningFamily != null) {
                tableOpening.tableNumber = this.tableOpeningFamily.tableNumberId;
                tableOpening.tableCapacity = this.tableOpeningFamily.tableCapacity;
              }
              tableOpening.userName = this.user.name;
              tableOpening.closed = false;
              tableOpening.openedAt = createdAt;
              tableOpening.orders = [];
              tableOpening.totalToPay = 0;
              this.generalProvider.getServerTime().then(time => {
                this.generalProvider.getServerIncremental().then(incremental => {
                  this.tableProvider.registerTableOpeningAndFamily(tableOpening, store, time, incremental,table,this.tableOpeningFamily).then(suc => {
                    this.hideLoader();
                    this.dismiss();
                  }, () => {
                    this.hideLoader();
                    this.swalProvider.showInfo('No se ha podido abrir la mesa', 'error');
                  })
                });
              });
          } else {
            this.hideLoader();
            this.swalProvider.showInfo('Para abrir una mesa debe encontrarse dentro del restaurante.', 'error');
          }
        });
      } else {
        this.hideLoader();
        this.swalProvider.showInfo('El restaurante está cerrado o por cerrar.', 'error');
      }
    });
  }


  getIfOpen(store, time) {
    return this.commonCodeProvider.storeIsOpen(store, time).status!=false;;
  }

  distance(lat1, lon1, lat2, lon2) {
    let p = 0.017453292519943295;    // Math.PI / 180
    let c = Math.cos;
    let a = 0.5 - c((lat2 - lat1) * p) / 2 +
      c(lat1 * p) * c(lat2 * p) *
      (1 - c((lon2 - lon1) * p)) / 2;

    return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
  }

  hideLoader() {
    if (this.loading) { this.loading.dismiss(); }
  }
  
  dismiss() {
    this.viewCtrl.dismiss();
  }
  
}
