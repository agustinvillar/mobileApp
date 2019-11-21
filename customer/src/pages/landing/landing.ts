import { HomePage } from './../home/home';
import { Component } from '@angular/core';
import { NavController, NavParams, Events, AlertController, MenuController, LoadingController, ModalController, Platform } from 'ionic-angular';
import { ViewTypes, UserProvider } from '../../providers/user/user';
import { User } from '../../models/user';
import { BookingProvider } from '../../providers/booking/booking';
import Swal from 'sweetalert2'
import { SelectBookingPage } from '../selectBooking/selectBooking';
import { TableProvider } from '../../providers/table/table';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { TableOpeningPage } from '../tableOpening/tableOpening';
import { TableOpening } from '../../models/tableOpening';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { Geolocation } from '@ionic-native/geolocation';
import moment from 'moment';
import { ModalqrPage } from '../modalqr/modalqr';
import { SweetAlert2Module } from '@toverux/ngx-sweetalert2';
import { GeneralProvider } from '../../providers/API/general/general';
import { ModalcheckbookPage } from '../modalcheckbook/modalcheckbook';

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


  constructor(public navCtrl: NavController, public navParams: NavParams, public userProvider: UserProvider,
    public tableProvider: TableProvider, public events: Events, public storeProvider: StoreProvider,
    public commonCodeProvider: CommonCodeProvider, public barcodeScanner: BarcodeScanner, public alertCtrl: AlertController,
    public bookingProvider: BookingProvider, private geolocation: Geolocation, public menuCtrl: MenuController,
    public loadingCtrl: LoadingController, public modalCtrl: ModalController, public platform: Platform, private generalProvider: GeneralProvider) {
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
          this.blockBook = true;
        let modalcheck = this.modalCtrl.create(ModalcheckbookPage)
        modalcheck.present();
          // Swal({
          //   type: 'info',
          //   title: 'Reserva cercana',
          //   html: 'Deseas abrir una mesa ahora o confirmar estadia? si no confirma 30 minutos pasada la hora de la reserva se le cobraran cargos extra ' +
          //     '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Salir' + '</button>' +
          //     '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Ver mi reserva' + '</button><br></div>',
          //   showCancelButton: false,
          //   showConfirmButton: false,
          // });
          // let btn = document.getElementById("btnGiveOptionsOk");
          // btn.addEventListener("click", (e: Event) => {
          //   this.navCtrl.push(SelectBookingPage);
          //   Swal.close();
          // });
          // let btn2 = document.getElementById("btnGiveOptionsCancel");
          // btn2.addEventListener("click", (e: Event) => {
          //   Swal.close();
          // });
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
      console.log(table);
      if (table && table != null) {
        this.tableOpeningFamily = this.tableProvider.getCurrentTableOpeningFamily();
        if (this.tableOpeningFamily) {
          this.tableOpeningFamily.id = this.tableProvider.getCurrentFamilyOpenedId();
          this.tableProvider.updateCurrentFamily(this.tableOpeningFamily.id);
        }
        if (table.isBusy && this.tableOpeningFamily == null) {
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
        Swal({
          type: 'warning',
          title: 'Código Inválido',
          text: 'Vuelve a intentarlo o espera unos segundos.',
          showConfirmButton: true,
        });
      }
      this.clickedScanCode = false;
      this.clickedInputCode = false;
      this.events.unsubscribe('foundTableToOpenQR');
    });
    Swal({
      title: 'Unirme a una mesa',
      html: 'Escanea el codigo QR o ingresa el código debajo ' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Ingresar código' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Escanear QR' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    this.platform.registerBackButtonAction(() => {
      Swal.close(() => {
        this.platform.registerBackButtonAction(() => {
          this.platform.exitApp();
        })
      })
    })
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      if (!this.clickedScanCode) {
        this.clickedScanCode = true;
      }
      this.barcodeScanner.scan().then(barcodeData => {
        if (barcodeData.text) {
          this.tableProvider.getTableByQRCode(barcodeData.text);
        } else {
          Swal({
            type: 'warning',
            title: '¡Código Inválido!',
            text: 'Intenta nuevamente.',
            showConfirmButton: true,
          });
        }
      });
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      let number: RegExp = /^[0-9]+$/;
      Swal.close();
      this.platform.registerBackButtonAction(() => {
        alert.dismiss().then(() => {
          this.platform.registerBackButtonAction(() => {
            this.platform.exitApp();
          })
        });
      })
      let alert = this.alertCtrl.create({
        title: 'Ingresa el Código',
        inputs: [
          {
            name: 'Codigo',
            placeholder: 'codigo',
          },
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
              let numberTest = number.test(data.Codigo);
              if (numberTest == false) {
                let alert2 = this.alertCtrl.create({
                  title: 'Debe ingresar solo números',
                  buttons: [
                    {
                      text: 'Aceptar',
                      role: 'cancel',
                      handler: data => {
                      }
                    }
                  ]
                });
                alert2.present();
              }
              else {
                if (!this.clickedInputCode) {
                  this.clickedInputCode = true;
                  this.tableProvider.getTableByShortCode(data.Codigo);
                  this.clickedScanCode = false;
                }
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


  openTable(table, time) {
    let store: any;
    this.storeProvider.get(table.storeId).take(1).subscribe(store => {
      if (this.getIfOpen(store, time)) {
        let result = this.commonCodeProvider.checkIfDateIsWithinStoreTime(store,moment(time, 'YYYY-MM-DD'));;
        this.geolocation.getCurrentPosition().then((resp) => {
          this.user.lat = resp.coords.latitude;
          this.user.long = resp.coords.longitude;
          store.distanceFromUser = this.distance(this.user.lat, this.user.long, store.lat, store.long);
          if (result && store.distanceFromUser <= 4) {
            if (this.tableOpeningFamily != null) {
              let now = moment(time, 'YYYY-MM-DD HH:mm');
              let createdAt = moment(now.format(), moment.ISO_8601).format("DD-MM-YYYY HH:mm");
              let tableOpening = new TableOpening();
              tableOpening.userId = this.tableProvider.getUserId();
              tableOpening.storeId = store.id;
              tableOpening.bookingId = '';
              tableOpening.tableNumber = this.tableOpeningFamily.tableNumberId;
              tableOpening.tableCapacity = this.tableOpeningFamily.tableCapacity;
              tableOpening.userName = this.user.name;
              tableOpening.closed = false;
              tableOpening.openedAt = createdAt;
              tableOpening.orders = [];
              tableOpening.totalToPay = 0;
              this.generalProvider.getServerTime().then(time => {
                this.generalProvider.getServerIncremental().then(incremental => {
                  this.tableProvider.registerTableOpeningAndFamily(tableOpening,store, time, incremental).then(suc => {
                  },err => {
                    Swal({
                      type: 'warning',
                      title: 'Error',
                      text: 'No se ha podido abrir la mesa',
                      showConfirmButton: true,
                    });
                  })
                });
              });
            } else {
              this.navCtrl.push(TableOpeningPage, { store: store, isTakeAway: false, table: table });
            }
          } else if (!result) {
            Swal({
              type: 'warning',
              title: '¡Cierra Pronto!',
              text: 'El restaurante no acepta más aperturas de mesa dado que está proximo a la hora de cierre.',
              showConfirmButton: true,
            });
          } else if (store.distanceFromUser >= 4) {
            Swal({
              type: 'warning',
              title: '¿Fuera del Restaurante?',
              text: 'Para abrir una mesa debe encontrarse dentro del restaurante.',
              showConfirmButton: true,
            });
          }
        });

      } else {
        Swal({
          type: 'warning',
          title: '¡El resto esta cerrado!',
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
    if (store.open24Hours) {
      return this.commonCodeProvider.storeIsOpen(store.open, store.closes, store, time);
    } else {
      let canIopen = this.commonCodeProvider.checkIfDateIsWithinStoreTime(store,moment(time, 'YYYY-MM-DD'));
      // let firstShift = this.storeIsOpen(store.open, store.closes, store, time);
      if (store.secondShift) {
        return canIopen && (this.storeIsOpen(store.open, store.closes, store, time) || this.storeIsOpen(store.secondOpen, store.secondCloses, store, time));
      } else {
        return canIopen && this.storeIsOpen(store.open, store.closes, store, time);
      }
    }
  }
  storeIsOpen(open, close, store, time) {
    return this.commonCodeProvider.storeIsOpen(open, close, store, time);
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
