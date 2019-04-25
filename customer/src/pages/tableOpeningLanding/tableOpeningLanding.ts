import { Component } from '@angular/core';
import { NavController, AlertController, NavParams } from 'ionic-angular';
import { HomePage } from "../home/home";
import { CartPage } from "../cart/cart";
import { CategoriesPage } from "../categories/categories";
import { CloseTableCheckoutPage } from "../closeTableCheckout/closeTableCheckout";
import { OrderProvider } from "../../providers/order/order";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { CartProvider } from "../../providers/cart/cart";
import { UserProvider } from "../../providers/user/user";
import { User } from "../../models/user";
import { Cart } from "../../models/cart";
import { TableOpening } from "../../models/tableOpening";
import { Order } from "../../models/order";
import { ToastController } from 'ionic-angular';
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { ShareTablePage } from '../shareTable/shareTable';
import { TableOpeningRefMemory } from '../../models/tableOpeningFamilyRefMemory';
declare let swal: any;


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-tableOpeningLanding',
  templateUrl: 'tableOpeningLanding.html'
})
export class TableOpeningLandingPage {
  cart: Cart;
  user: User;
  isEditing = false;
  address: any;
  store: any;
  tableNumber: any;
  host:boolean;
  tableOpened : TableOpening;
  tableOpeningsHost: Array<TableOpening>;
  ordersToPay: Array<Order>;
  tableOpeningFamily: TableOpeningFamily;
  countNotServed:number;
  countTotalOrders:number;


  constructor(public nav: NavController, public alertController: AlertController, public navParasm: NavParams,
              public orderProvider: OrderProvider, public cartProvider: CartProvider, public userProvider: UserProvider,
              public tableProvider: TableProvider, public storeProvider: StoreProvider, public toastCtrl: ToastController) {
                this.store = this.navParasm.get('store');             
                this.tableOpened = this.navParasm.get('tableOpening');

                console.log("mi mesa",this.tableOpened);
                this.tableOpeningFamily=null;
                this.host = false;
                // tableProvider.getCurrentTableOpeningFireBase(this.tableOpened).subscribe(result=> this.tableOpened = result);
                this.user = userProvider.getCurrentUser();
                this.user.hasTableOpened = true;
                userProvider.update(this.user);
                this.tableOpeningFamily=tableProvider.getCurrentTableOpeningFamily();
                console.log("mi tof",this.tableOpeningFamily);
                if(this.tableOpeningFamily){
                  console.log("estoy entrando a mirar host",this.tableOpeningFamily.hostUserId);
                  console.log("estoy entrando a mirar host",this.tableOpened.userId);
                  if(this.tableOpeningFamily.hostUserId == this.tableOpened.userId){
                    console.log("soy host!");
                    this.host =true;
                    tableProvider.subscribeToCurrentTableOpeningFamily().subscribe( res =>{
                      if(res){
                        this.tableOpeningFamily=res;
                      }
                    });
                  }
                }else{
                  this.nav.setRoot(HomePage);
                }
  }

  shareTableQR(){
    this.nav.push(ShareTablePage, {store: this.store});

  }

  goToCart(){
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    this.nav.push(CartPage,{store: this.store, isTakeAway: false});
  }

  mozo(){
    this.tableProvider.askForWaiter(this.tableOpened);
    Swal({
    title: 'Solicitud Mozo',
    type: 'info',
    html:"Enviarémos un mozo a su mesa!",
    showCloseButton: true,
    focusConfirm: false,
    confirmButtonText:'OK',
    confirmButtonColor: '#f14c13',
  });
  }

  editOrder(store){

    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    console.log(this.store)
    this.nav.push(CategoriesPage, {store: this.store, isTakeAway: false});
  }

  closeTableHost(){
   
  }

  async closeTable(){
    this.countNotServed = 0;
    this.countTotalOrders = 0;
    if (this.store == undefined || this.store == null)
    {
      this.store = this.storeProvider.getStoreInUse();
    }
    if(this.tableProvider.istHost()){
      this.tableOpeningsHost = await this.tableProvider.getAllTableOpeningsFromFamilyArray();
      console.log(" my array ",this.tableOpeningsHost);
      console.log(" my array length ",this.tableOpeningsHost.length);
      console.log(" my array de pos 0 ",this.tableOpeningsHost[0]);
      if(this.tableOpeningsHost && this.tableOpeningsHost!= null && this.tableOpeningsHost.length>0){
        for(var i=0; i<this.tableOpeningsHost.length; i++){
          console.log("do I enter now?");
          this.checkIfPendingOrders(this.tableOpeningsHost[i]);
        }
      }
      console.log("not served", this.countNotServed);
      console.log("total", this.countTotalOrders);
    }else{
      this.tableOpeningsHost = null;
      this.checkIfPendingOrders(this.tableOpened);
    }
    if(this.countNotServed>0){
      Swal({
        type: 'warning',
        title: 'Alguno de sus pedidos no ha sido servido aun',
        showCancelButton: true,
        showConfirmButton: true,
        reverseButtons: true,
        cancelButtonText: 'Cancelar',
        cancelButtonColor: '#f14c13',
        confirmButtonColor: '#4abdac',
        confirmButtonText: 'Continuar',
      }).then((result) => {
        if(result.value){
          if(this.countTotalOrders!=this.countNotServed){
           this.presentCloseTableQuestionSwal();
          }else{
           this.presentNoConsumptionSwal();
          }
        }
      });
    }else{
      if(this.countTotalOrders){
       this.presentCloseTableQuestionSwal();
      }else{
       this.presentNoConsumptionSwal();
      }
    }
  }
  checkIfPendingOrders(tableOpening:TableOpening){
      for(let i = 0; i < tableOpening.orders.length; i++){
        if(tableOpening.orders[i].status!="servido"){
          this.countNotServed++;
        }
        this.countTotalOrders++;
      }
  }

  presentCloseTableQuestionSwal(){
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: 'Seguro de cerrar tu mesa?',
      showCancelButton: true,
      showConfirmButton: true,
      reverseButtons: true,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    }).then((result) => {
      if(result.value){
        this.nav.setRoot(CloseTableCheckoutPage, {store: this.store, tableOpening: this.tableOpened, tableOpenings: this.tableOpeningsHost, tableFamily:this.tableOpeningFamily});
      }
    });
  }

  presentNoConsumptionSwal(){
    Swal({
      type: 'question',
      title: 'Cierre de Mesa',
      html: 'No se ha consumido nada, la mesa se cerrará automaticamente',
      showCancelButton: true,
      showConfirmButton: true,
      reverseButtons: true,
      cancelButtonText: 'Cancelar',
      cancelButtonColor: '#f14c13',
      confirmButtonColor: '#4abdac',
      confirmButtonText: 'Cerrar Mesa',
    }).then((result) => {
      if(result.value){
        this.closeTableWithOutOrders();
      }
    });
  }
    presentCloseTableConfirmation(){
      let toast = this.toastCtrl.create({
      message: "La mesa ha sido cerrada!",
      duration: 2000,
      closeButtonText: "X"
    });
    toast.present();
    }

    closeTableWithOutOrders(){
    this.user.hasTableOpened = false;
    console.log("mi mesa",this.tableOpened);

          this.userProvider.update(this.user)

      .then((res) => {
            this.cartProvider.clearCart();
        })
        .then((res) => {
              this.tableProvider.closeTableOpening(this.tableOpened,this.store);
          })
          .then((res) => {
                this.presentCloseTableConfirmation();
                this.nav.setRoot(HomePage);
            })
          .catch((err) => {
                console.log(err.message); // something bad happened
            });
  }
}
