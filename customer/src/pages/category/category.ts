import { Component } from '@angular/core';
import { NavController, NavParams, AlertController, Platform } from 'ionic-angular';
import { ItemPage } from "../item/item";
import { CartPage } from "../cart/cart";
import { Item } from "../../models/item";
import { CategoryStore } from "../../models/categoryStore";
import { Store } from "../../models/store";
import { ItemProvider } from "../../providers/item/item";
import { TableProvider } from "../../providers/table/table";
import Swal from 'sweetalert2'
import { TableOpeningFamily } from '../../models/tableOpeningFamily';

/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-category',
  templateUrl: 'category.html'
})
export class CategoryPage {
  items: Array<Item>;
  category: CategoryStore;
  store: Store;
  categoryPicture: any;
  isTakeAway: boolean = false;
  isBooking: boolean = false;
  bookingRef: any;
  tableOpeningFamily: TableOpeningFamily;

  constructor(public nav: NavController, public navParams: NavParams, public itemProvider: ItemProvider, 
    public alertController: AlertController, public tableProvider: TableProvider, public platform: Platform) {

    this.category = navParams.get('category');
    this.store = navParams.get('store');
    this.isTakeAway = this.navParams.get('isTakeAway');
    this.categoryPicture = navParams.get('categoryPicture');
    this.isBooking = this.navParams.get('isBooking');
    this.bookingRef = this.navParams.get('bookingRef');
    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    itemProvider.findByCategoryId(this.category.categoryId, this.store.id, 'name', 'asc').subscribe(
      items => {
        this.items = items;
        this.checkAvailableItems();
      }
    );
  }

  // view item detail
  viewItem(item) {
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      categoryPicture: this.categoryPicture,
      isTakeAway: this.isTakeAway,
      bookingRef: this.bookingRef,
      isBooking: this.isBooking
    })
  }

  goToCart(){
    if (this.isTakeAway){
      if (this.isBooking) {
        this.nav.push(CartPage,{ 
          isTakeAway: this.isTakeAway,
          store: this.store,
          isBooking: this.isBooking,
          bookingRef: this.bookingRef });
      } else {
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
      }
    }
    else{
      this.nav.push(CartPage,{isTakeAway: this.isTakeAway, store: this.store});
    }

  }

  mozo(){
    this.tableProvider.askForWaiter(this.tableOpeningFamily);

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
  ionViewWillEnter(){
    this.platform.registerBackButtonAction(() =>{
      this.nav.pop();
    })
  }

  checkAvailableItems() {
    // check si no hay platos activos en la categoria
    if (this.items.length === 0) {
      Swal({
        type: 'warning',
        title: '¡Aviso!',
        html: 'La categoría está momentáneamente no disponible.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnRed roundedButton">' + 'Ok' + '</button>',
        showConfirmButton: false
      });
      let btn = document.getElementById("btnGiveOptionsOk");
      btn.addEventListener("click", (e:Event) => {
        Swal.close();
        this.nav.pop();
      });
    }
  }
}
