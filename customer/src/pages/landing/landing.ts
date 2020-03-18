import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, Events, AlertController, MenuController, Platform, LoadingController, Loading, ModalController } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { TableOpeningPage } from '../tableOpening/tableOpening';
import { TableOpening } from '../../models/tableOpening';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { Geolocation } from '@ionic-native/geolocation';
import moment from 'moment';
import { GeneralProvider } from '../../providers/API/general/general';
import { ModalqrPage } from '../modalqr/modalqr';

@Component({
  selector: 'page-landing',
  templateUrl: 'landing.html',
})
export class LandingPage {
  user: User;
  tableOpeningFamily: TableOpeningFamily;
  clickedScanCode = false;
  clickedInputCode = false;
  blockBook: boolean;
  barcodeData: any;
  menuOpened: boolean = false;
  loading: Loading;


  constructor(public navCtrl: NavController, public userProvider: UserProvider,
    public tableProvider: TableProvider, public events: Events, public storeProvider: StoreProvider,
    public commonCodeProvider: CommonCodeProvider, public barcodeScanner: BarcodeScanner, public alertCtrl: AlertController,
    public bookingProvider: BookingProvider, private geolocation: Geolocation, public menuCtrl: MenuController,
    public platform: Platform, public loadingCtrl: LoadingController, private generalProvider: GeneralProvider, public modalCtrl: ModalController) {

    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
      this.blockBook = false;
      this.checkBook();
    });
    events.subscribe('menu:opened', () => {
      platform.registerBackButtonAction(() => {
        this.menuCtrl.close().then(() => {
          platform.registerBackButtonAction(() => {
            this.platform.exitApp();
          })
        });
      });
    });
    events.subscribe('menu:closed', () => {
      let menu = this.menuCtrl.get('myMenu')
      menu.swipeEnable(true);
    });
  }

  checkBook() {
    this.generalProvider.getServerTime().then(time => {
      this.bookingProvider.checkForCloseBooking(this.userProvider.getUid(),time).then(res => {
        if (res) {
          let book: any = res;
          if(book.stayConfirmed != true){
            this.blockBook = true;
            Swal({
              type: 'info',
              title: 'Reserva cercana',
              html: 'Deseas abrir una mesa ahora o confirmar estadia? si no confirma 30 minutos pasada la hora de la reserva se le cobraran cargos extra ' +
                '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Salir' + '</button>' +
                '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Ver mi reserva' + '</button><br></div>',
              showCancelButton: false,
              showConfirmButton: false,
            });
            let btn = document.getElementById("btnGiveOptionsOk");
            btn.addEventListener("click", (e: Event) => {
              this.navCtrl.push(SelectBookingPage);
            });
            let btn2 = document.getElementById("btnGiveOptionsCancel");
            btn2.addEventListener("click", (e: Event) => {
              Swal.close();
            });
          }
        }
      });
    });
  }

  booking() {
    //Reservar mesa
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.BOOKING);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.BOOKING });
    }
  }
  scheduledDish() {
    //Plato programado
    this.userProvider.setNavigation(ViewTypes.BOOKING);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.SCHEDULE_DISH });
  }
  eatInRestaurant() {
    //Comer en restaurante
    this.checkBook();
    if (!this.blockBook) {
      this.userProvider.setNavigation(ViewTypes.EAT_IN_RESTAURANT);
      this.navCtrl.push(HomePage, { viewType: ViewTypes.EAT_IN_RESTAURANT });
    }
  }
  takeAway() {
    //Takeaway
    this.userProvider.setNavigation(ViewTypes.TAKE_AWAY);
    this.navCtrl.push(HomePage, { viewType: ViewTypes.TAKE_AWAY });
  }
  scanCode() {
    this.events.subscribe('foundTableToOpenQR', (table) => {
     
      if (table && table != null) {
        this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
        if (this.tableOpeningFamily) {
          this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
          this.tableProvider.updateCurrentFamily(this.tableOpeningFamily.id);
        }
        if (table.isBusy && this.tableOpeningFamily == null) {
          this.hideLoader();
          Swal({
            type: 'warning',
            title: 'Mesa Abierta',
            text: 'Si quieres unirte a la misma, pidele a la persona que la abrió que comparta la mesa',
            showConfirmButton: true,
          });
        } else {
          this.generalProvider.getServerTime().then(time => {
            this.openTable(table, time);
          });
        }
      } else {
        this.hideLoader();
        Swal({
          type: 'warning',
          title: 'Código Inválido',
          text: 'Vuelve a intentarlo o espera unos segundos.',
          showConfirmButton: true,
        });
        this.platform.registerBackButtonAction(() => {
          this.navCtrl.setRoot(LandingPage);
        });
      }
      this.clickedScanCode = false;
      this.clickedInputCode = false;
      this.events.unsubscribe('foundTableToOpenQR');
    });
    Swal({
      title: 'Unirme a una mesa',
      text: 'Escanea el codigo QR o ingresa el código debajo.',
      html: 'Escanea el codigo QR o ingresa el código debajo ' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Ingresar código' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Escanear QR' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    }).then(r =>{
      this.platform.registerBackButtonAction(() =>{
        this.navCtrl.pop();
      })
    });
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => {
          this.navCtrl.pop();
        })
      })
    })
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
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
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      this.platform.registerBackButtonAction(() => {
        alert.dismiss();
      })
      let alert = this.alertCtrl.create({
        title: 'Ingresa el Código',
        inputs: [
          {
            name: 'Codigo',
            placeholder: 'codigo'
          }
        ],
        buttons: [
          {
            text: 'Cancelar',
            role: 'cancel',
            handler: data => {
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
    });
  }

  hideLoader() {
    if (this.loading) { this.loading.dismiss(); }
  }
  showOpenLoader() {
    this.loading = this.loadingCtrl.create({
      content: 'Procesando codigo ...'
    });
    this.loading.present();
  }


  openTable(table, time) {
    let store: any;
    this.storeProvider.get(table.storeId).take(1).subscribe(store => {
      if (this.getIfOpen(store, time)) {
        this.geolocation.getCurrentPosition().then((resp) => {
          this.user.lat = resp.coords.latitude;
          this.user.long = resp.coords.longitude;
          store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
          if (store.distanceFromUser <= 4) {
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
                  }, err => {
                    this.hideLoader();
                    Swal({
                      type: 'warning',
                      title: 'Error',
                      text: 'No se ha podido abrir la mesa',
                      showConfirmButton: true,
                    });
                  })
                });
              });
          } else if (store.distanceFromUser >= 4) {
            this.hideLoader();
            Swal({
              type: 'warning',
              title: '¿Fuera del Restaurante?',
              text: 'Para abrir una mesa debe encontrarse dentro del restaurante.',
              showConfirmButton: true,
            });
          }
        });
      } else {
        this.hideLoader();
        Swal({
          type: 'warning',
          title: '¡El resto esta cerrado o por cerrar!',
          showConfirmButton: true,
        });
      }
    });
  }
  ionViewDidEnter() {
    let menu = this.menuCtrl.get('myMenu')
    menu.swipeEnable(true);
  }
  ionViewWillEnter() {
    let menu = this.menuCtrl.get();
    menu.swipeEnable(true);
    this.menuCtrl.enable(true);
    this.platform.registerBackButtonAction(() => {
      this.platform.exitApp();
    })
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

  financial(x) {
    return Number.parseFloat(x).toFixed(2);
  }

}
