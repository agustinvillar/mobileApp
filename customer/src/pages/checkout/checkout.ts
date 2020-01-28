import { Component } from '@angular/core';
import { NavController, AlertController, NavParams, Loading, LoadingController, Platform } from 'ionic-angular';
import { TableOpeningLandingPage } from "../tableOpeningLanding/tableOpeningLanding";
import { Cart } from "../../models/cart";
import { Store } from "../../models/store";
import { Extra } from "../../models/extra";
import { TableOpening } from "../../models/tableOpening";
import { TableProvider } from "../../providers/table/table";
import { OrderProvider } from "../../providers/order/order";
import { CartProvider } from "../../providers/cart/cart";
import Swal from 'sweetalert2'
import { StoreProvider } from '../../providers/store/store';
import { CommonCodeProvider } from '../../providers/commonCode/commonCode';
import { LogProvider } from '../../providers/log/log';
import { UserProvider } from '../../providers/user/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { SettingsProvider } from '../../providers/settings/settings';
import { User } from '../../models/user';
declare let swal: any;

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-checkout',
  templateUrl: 'checkout.html'
})
export class CheckoutPage {
  cart: Cart;
  isEditing = false;
  address: any;
  orderType: string;
  tableOpening: TableOpening;
  guestComment: any = '';
  store: Store;
  orderTotal : number;
  showCurrentTotal:number;
  extrasAvailable: Array<Extra>;
  extrasTotal: number;
  extrasSeleccionados?:Array<Extra>;
  loader: Loading;
  user: User;
  orderSwal: any;

  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public tableProvider: TableProvider,
              public cartProvider:CartProvider, public storeProvider:StoreProvider, 
              public logProvider:LogProvider, public userProvider: UserProvider, public generalProvider:GeneralProvider, public settingsProvider:SettingsProvider,public loadingCtrl: LoadingController,
              public platform: Platform) {
    this.cart = navParasm.get('cart');
    this.store = navParasm.get('store');
    this.orderTotal = navParasm.get('orderTotal');
    this.tableOpening = navParasm.get('tableOpening');
    this.isEditing = true;
    this.extrasSeleccionados = [];
    this.userProvider.getCurrent().subscribe(user =>{
      this.user = user;
    })    
    if (this.store.extras) {
      this.extrasAvailable = this.store.extras.filter(extra => {
        return extra.type === 'Mesa';
      });
    } else {
      this.extrasAvailable = [];
    }
    if(!this.tableOpening.extras){
      this.tableOpening.extras = new Array<Extra>();
    }
    this.showCurrentTotal = this.cart.total;
  }

  // edit address
  editAddress() {
    let prompt = this.alertController.create({
      title: 'Address',
      message: "",
      inputs: [
        {
          name: 'address',
          value: ''
        },
      ],
      buttons: [
        {
          text: 'Cancel',
          handler: data => {
          }
        },
        {
          text: 'Save',
          handler: data => {
          }
        }
      ]
    });

    prompt.present();
  }

  // place order button click
  buy() {
    // need to validate the address
    this.platform.registerBackButtonAction(() =>{

    })
    this.loader = this.loadingCtrl.create({
      content: 'haciendo el pedido...',
    });
    this.loader.present();
    let totalToPay = 0;
    if (this.tableOpening.tableNumber < 0|| this.tableOpening.tableNumber == null) {
      // show alert
      let alert = this.alertController.create({
        title: 'Info',
        subTitle: 'Ingrese la mesa utilizada',
        buttons: ['OK']
      });
      alert.present();
      alert.onDidDismiss(() =>{
        this.platform.registerBackButtonAction(() =>{
          
        })
      })
      return false;
    }

    this.tableOpening.extras = new Array<Extra>();
    if(this.extrasSeleccionados){
      for(let extra of this.extrasSeleccionados){
        this.tableOpening.extras.push(extra);
        this.cart.total +=  Number(extra.price);
        totalToPay +=  Number(extra.price);
      }
    }

    try{ 
      this.address = ""+this.tableOpening.tableNumber;
      totalToPay += Number(this.cart.total);
      let items =[];
      let itemMessage = "";
      let orders = [];
      let storeId = '';
      let storeName = "";
      for (let i in this.cart.stores) {
        if (this.cart.stores[i] && this.cart.stores[i].items && this.cart.stores[i].items.length) {
          if(this.cart.stores[i].items[0]){
            items.push(this.cart.stores[i].items[0]);
            orders.push(this.cart.stores[i]);
            storeId = this.cart.stores[i].id;
            storeName = this.cart.stores[i].name;
          }
        }
      }
      
      //agrego extra como orden para verlo en el admin, lo mejor seria manejarlo siempre como extra en OrderFamily
      this.tableOpening.extras.forEach(extra => {
        orders.push({
          'items': [{
              'name' : extra.name, 
              'price': +extra.price,
              'subTotal': +extra.price,
              'quantity': 1
            }]
          });
      });
      
      if(items){
        if(items.length>1){
          
          itemMessage =  items[0].name+" y "+(items.length-1)+" items mas";
        }else{
          itemMessage = items[0].name+"";
        }
      }
      console.log("mis ordenes", orders);
      this.generalProvider.getServerTime().then(time => {
        this.generalProvider.getServerIncremental().then(incremental => {
          this.settingsProvider.getOrderNumberAndIncrease().then( orderNum => {
            try{ 
                this.orderProvider.add(orders, this.address, this.tableOpening.id, 'Mesas',"", false, null, null, this.tableOpening.userName,"", incremental, time, storeId, storeName, orderNum);
                this.orderProvider.addOrderFamily(items,this.address, this.tableOpening.id, 'Mesas', undefined, false, null, null, this.tableOpening.userName, this.cart.stores[0].id,storeName, this.tableOpening.extras);
              this.tableProvider.setTableOpeningAddTotalToPay(this.tableOpening, totalToPay,itemMessage, this.guestComment);
              this.storeProvider.updateTableNotification(this.store, this.address).then(()=>{
                this.loader.dismiss();
                this.orderSwal = Swal({
                  type: 'success',
                  title: 'Tu pedido fue realizado!',
                  html: '<p style="text-align: center;"><strong>Tu pedido ha sido creado y esta a la espera de confirmaci&oacute;n del restaurante!</strong></p>'+
                '<p style="text-align: center;">Podras ver los cambios de estado de tu pedido bajo la seccion de Tus Ordenes. De todas formas, te enviaremos notificaciones cuando el estado sea actualizado.&nbsp;</p>'+
                '<p style="text-align: center;">Recuerda que siempre puedes pedir asistencia de un mozo!</p>',
                  showConfirmButton: true,
                  confirmButtonColor: '#4abdac',
                  confirmButtonText: 'OK',
                }).then((result) => {
                   this.cartProvider.emptyCart();
                   if(!this.tableOpening.closed){
                    this.nav.push(TableOpeningLandingPage, {store: this.store, tableOpening: this.tableOpening});
                   }
                });
              })
            }catch (err){
              this.generalProvider.getServerIncremental().then(time =>{
                let errors = {
                  error: err,
                  date: time,
                  userId:this.user.email,
                  page:"CheckoutPage",
                  function:"buy L164",
                  module:"mobileApp"
                }
                this.logProvider.addError(
                  errors
                )
                  this.generalProvider.logErrors(errors).then(res =>{
                      return true;
                  });
                  this.generalProvider.sendErrorViaEmail(errors);
                });
              this.loader.dismiss();
            }
          })
        });
      });
    }catch(err){
      this.generalProvider.getServerIncremental().then(time =>{
        let errors = {
          error: err,
          date: time,
          userId:this.user.email,
          page:"CheckoutPage",
          function:"buy L189",
          module:"mobileApp"
        }
        this.logProvider.addError(
          errors
        )
          this.generalProvider.logErrors(errors).then(res =>{
              return true;
          });
          this.generalProvider.sendErrorViaEmail(errors);
        });
      this.loader.dismiss();
    }
  
  }
ionViewWillLeave(){
  this.loader = null;
  this.orderSwal = null;
  // this.tableOpening.closed = true;
}


  seleccioneExtras(){
    this.extrasTotal = 0;
    for(let extra of this.extrasSeleccionados){
      this.extrasTotal += Number(extra.price);
    }
    this.showCurrentTotal = this.cart.total+this.extrasTotal;
  }

  // enable editing info
  enableEditing() {
    this.isEditing = true;
  }
}
