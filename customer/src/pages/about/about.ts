import { Component } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Navbar, ModalController, MenuController } from 'ionic-angular';
import { NavController, NavParams, Platform } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { UserProvider, ViewTypes } from "../../providers/user/user";
import { CommonCodeProvider } from "../../providers/commonCode/commonCode";
import { MapPage } from '../map/map';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";
import { Geolocation } from '@ionic-native/geolocation';
import Swal from 'sweetalert2'
import { HomePage } from '../home/home';
import * as moment from 'moment';
import { Store } from '../../models/store';
import { Item } from '../../models/item';
import { PromotionmodalPage } from '../promotionmodal/promotionmodal';
import { GeneralProvider } from '../../providers/API/general/general';
import { PhotosmodalPage } from '../photosmodal/photosmodal';
import { StoreProvider } from '../../providers/store/store';
import { SettingsProvider } from '../../providers/settings/settings';
import { Subscription } from 'rxjs';
import { ItemProvider } from '../../providers/item/item';
import { ItemPage } from '../item/item';
import { CartPage } from '../cart/cart';
import { SwalProvider } from '../../providers/swal/swal';
import { LoadingProvider } from '../../providers/loading/loading';
import { NOT_SHOW_STORE_BEYOND } from "../../providers/constants";
import { ErrorLog } from '../../models/ErrorLog';
import { SocialSharing } from 'ionic-native';
declare var google: any;


@Component({
  selector: 'page-about',
  templateUrl: 'about.html'
})

export class AboutPage {
  @ViewChild('navbar') navBar: Navbar;
  user: any;
  store: Store;
  cart: Cart;
  isOpen: boolean = true;
  slideOptsOne = {
    initialSlide: 0,
    slidesPerView: 1,
    autoplay:true
   };
  today: string;
  canIopen: boolean = false;
  alertPresented: any;
  hideElLugar : boolean = true;
  hidePhotos: boolean = true;
  hideFoods: boolean = true;
  hideServices: boolean = true;
  distanceBeyond: number = NOT_SHOW_STORE_BEYOND;
  isCloseDayCalendar: boolean = true;
  isTakeAwayOpen: boolean = true;

  openText: string;
  navigation: number = 0;
  subscription:Subscription;
  itemsSubs: Array<Subscription> = [];
  menu: Array<{name: string, items: Array<Item>}> = [];
  
  readonly filters = {
    info: 'info',
    menu: 'menu'
  };
  infoFilter: string = this.filters.info;
  showDescription: string = '';

  public map: any;

  constructor(
    public platform: Platform, public nav: NavController, public navParams: NavParams, private swalProvider: SwalProvider,
    private geolocation: Geolocation, public itemProvider: ItemProvider, public generalProvider: GeneralProvider,
    public cartProvider: CartProvider, public userProvider: UserProvider, public commonCodeProvider: CommonCodeProvider, 
    public modalCtrl: ModalController, public menuCtrl: MenuController, public navCtrl: NavController, 
    public loadingProvider: LoadingProvider, public storeProvider:StoreProvider, public settingsProvider:SettingsProvider
  ) {
      this.alertPresented = false;
      this.store = this.navParams.get('store');
      this.today = moment(moment.now()).format("DD [de] MMM");
      this.subscription = this.storeProvider.storesSubject.subscribe(res=>{
        let restoExist = res.find(sto =>{
          return sto.id == this.store.id;
        })
        if(restoExist && !restoExist.isEditing){
          this.store = restoExist; 
          this.storeChecks();
          this.checkIfItsEditing(this.store);
          this.initItemsSubs();
        }
      });
      this.applyNavigation();
      this.user = this.navParams.get('user');
      if (this.user == null || this.user == undefined){
      this.user = userProvider.getCurrentUser();
      }
      this.cart = this.cartProvider.get();
      platform.registerBackButtonAction(() =>{
        let view = this.nav.getActive();
        if(view.component.name == "AboutPage"){
          if(this.navCtrl.canGoBack()) {
            if (this.cart.total > 0)
            {
              this.confirmLeaving();
            }
            else{
              this.nav.pop();
            }
          }
          else{
            platform.exitApp();
          }
        }
      });
      this.setFavoriteProperty();
    }
    
  setFavoriteProperty(){
    if (this.user && this.user.favorites && this.store && this.user.favorites.includes(this.store.id))
      this.store.isFav = true;
    else
      this.store.isFav = false;
  }

  ionViewDidLeave(){
      this.platform.registerBackButtonAction(() =>{
        if(this.navCtrl.canGoBack()) {
          this.navCtrl.pop();
        }
        else{
          this.platform.exitApp();
        }
      });
    
    this.cart = this.cartProvider.get();
    this.storeChecks();
  }

  ionViewDidLoad() {
    if (this.infoFilter == this.filters.info) { this.initializeMap(); }
  }

  ionViewDidEnter(){
    this.navBar.backButtonClick = () => {
      if (this.cart.total > 0) {
        this.confirmLeaving();
      }else{
        this.nav.pop();
      }
    }
  }

  ionViewWillLeave(){
    if (this.subscription) { this.subscription.unsubscribe(); }    
    this.itemsSubs.forEach(sub => {
      if (sub) {  sub.unsubscribe(); }
    });
  }

  confirmLeaving() {
    this.swalProvider.showClearCart();
      
    let btn = document.getElementById("btnTakeAwayConfirm");
    btn.addEventListener("click", () => {
      Swal.close();
      this.cartProvider.emptyCart();
      this.nav.pop();
    });
    let btn2 = document.getElementById("btnTakeAwayDismiss");
    btn2.addEventListener("click", () => {
      Swal.close();
    });
  }

  applyNavigation() {
    switch (this.userProvider.getNavigation()) {
      case ViewTypes.BOOKING: {
        this.navigation = 0;
        break;
      }
      case ViewTypes.EAT_IN_RESTAURANT: {
        this.navigation = 1;
        break;
      }
      case ViewTypes.TAKE_AWAY: {
        this.navigation = 2;
        this.infoFilter = this.filters.menu;
        break;
      }
    }
  }
    ionViewWillEnter(){
      this.platform.registerBackButtonAction(() =>{
        let view = this.nav.getActive();
        if(view.component.name == "AboutPage"){
          if(this.navCtrl.canGoBack()) {
            this.cart.total > 0 ? this.confirmLeaving() : this.nav.pop();
          }
        }
      });
      this.menuCtrl.enable(false);
  }

  showSegment() {
    if (this.infoFilter === this.filters.menu) {
      if (this.itemsSubs.length === 0) {
        this.initItemsSubs();     
      }
    } else {
      this.initializeMap();
    }
  }

  toggleDescription(name: string) {
    this.showDescription= (this.showDescription !== name) ? name : '';
  }

  initItemsSubs() {    
    this.menu = [];
    this.store.categoryStore.forEach(category => {
      this.loadingProvider.present('Cargando menú...');
      let sub = this.itemProvider.findByCategoryId(category.categoryId, this.store.id, 'name', 'asc').subscribe(
        items => {
          this.menu.push({
            name: category.name,
            items: items
          });          
          this.hideLoader();
        }
      );
      this.itemsSubs.push(sub);
    })
  }

  storeChecks() {
    this.generalProvider.getServerTime().then(time => {
      let result = this.commonCodeProvider.storeIsOpen(this.store, time);
      this.isOpen = result.status!=false;
      this.openText = result.text;
      this.store.hasAvailability = this.checkStoreHasAvailability();
      this.isCloseDayCalendar = this.commonCodeProvider.checkIfTodayIsClosedDayCalendar(this.store, time)
      this.checkTakeAwayAvailability();
      this.geolocation.getCurrentPosition().then((resp) => {
        let lat = resp.coords.latitude;
        let long = resp.coords.longitude;
        let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
        this.store.distanceFromUser = Number(this.financial(distanceCalulated));
      });
    });
  }
  checkIfItsEditing(store) {
    if (store.isEditing || !store.inProduction || store.isBlocked) {
      this.swalProvider.showInfo('El restaurante está en mantenimiento', 'error');
      this.nav.setRoot(HomePage);
    }
  }

  checkStoreHasAvailability() {
    if (this.store.tables) {
      for (let table of this.store.tables) {
        if (!table.isBusy) {
          return true;
        }
      }
    }
    return false;
  }

  bookmark() {
    if(!this.user.favorites){
      this.user.favorites = [];
    }
    if (this.store.isFav) {
      //remove
      let newFav = this.user.favorites.filter(e => e !== this.store.id);
      this.store.isFav = false;
      this.user.favorites = newFav;
    }
    else {
      //add
      if (!this.user.favorites) {
        this.user.favorites = [];
      }
      this.user.favorites.push(this.store.id);
      this.store.isFav = true;
    }
    this.userProvider.updateFavs(this.user);
  }

  checkTakeAwayAvailability() {
    this.isTakeAwayOpen = this.isCloseDayCalendar && this.store.availability;
  }

  createBooking(store) {
    this.nav.push(BookingCreationPage, { store: store });
  }

  //Tal vez mostrar eso cuando van a reservar en un restaurante cercano 
  giveOptions(store) {
    Swal({
      type: 'info',
      title: 'Próximo a ' + store.name,
      html: 'Deseas abrir una mesa ahora? ' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed roundedButton">' + 'Reservar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen roundedButton">' + 'Abrir ahora' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.openTable(store);
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
      this.createBooking(store);
    });
  }

  openTable(store) {
    this.loadingProvider.present('Cargando...');
    this.generalProvider.getServerTime().then(time => {
      let now =moment(time, 'YYYY-MM-DD HH:mm');
      let i = now.day();
      if (this.store.daysSchedule && this.store.daysSchedule[i] && this.commonCodeProvider.checkIfDateIsWithinStoreTime(this.store.daysSchedule[i], now)) {
        this.loadingProvider.dismiss();
        this.nav.push(TableOpeningPage, { store: this.store, isTakeAway: false, table: null });
      } else {
        this.loadingProvider.dismiss();
        this.swalProvider.showInfo(
          'El restaurante no acepta más aperturas de mesa dado que está proximo a la hora de cierre', 
          'error'
        );
        this.isOpen = false;
      }
    });
  }

  goToMap(store) {
    this.nav.push(MapPage, { store: store });
  }

  initializeMap() {
    let latitude = this.store.lat;
    let longitude = this.store.long;

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas_store');

    // create LatLng object
    let myLatLng = { lat: latitude, lng: longitude };
    var myOptions = {
      zoom: 15,
      center: myLatLng,
      mapTypeControlOptions: {
        mapTypeIds: []
      }, // here´s the array of controls
      disableDefaultUI: true, // a way to quickly hide all controls
      mapTypeControl: true,
      scaleControl: true,
      zoomControl: false,
      zoomControlOptions: {
        style: google.maps.ZoomControlStyle.SMALL
      },
      mapTypeId: google.maps.MapTypeId.ROADMAP
    };

    this.map = new google.maps.Map(mapEle, myOptions);

    let icon = {
      url: "assets/icon/menoo_map_marker.svg",
      anchor: new google.maps.Point(25,50),
      scaledSize: new google.maps.Size(50,50)
    }

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      let marker = new google.maps.Marker({
        position: myLatLng,
        map: this.map,
        icon: icon
      });
      marker.setMap(this.map);
      mapEle.classList.add('show-map');
    });
  }

  hideLoader() {
    this.loadingProvider.dismiss();
  }

  doRefresh(refresher) {
    this.geolocation.getCurrentPosition().then((resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;
      let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
      this.store.distanceFromUser = Number(this.financial(distanceCalulated));

    });
    setTimeout(() => {
      refresher.complete();
    }, 500);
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

  redirectInstagram() {
    window.open(this.store.instagram, '_system', 'location=no');

  }

  redirectWebPage() {

    window.open(this.store.webPageLink);

  }

  redirectFacebook() {
    if (this.platform.is('android')) {
      window.open('fb://facewebmodal/f?href=' + this.store.facebook, '_system', 'location=no');
    } else if (this.platform.is('iOS')) {
      window.open('fb://page/' + this.store.facebookId, '_system', 'location=no');
    } else {
      window.open(this.store.facebook, '_system', 'location=no');
    }
  }

  redirectTwitter() {
    window.open(this.store.twitter, '_system', 'location=no');
  }
  
  openPhotosModal(){
  const modalPhoto = this.modalCtrl.create(PhotosmodalPage, {store: this.store});
  modalPhoto.present();
  }
  showPromotionModal(promotion) {
    let modal = this.modalCtrl.create(PromotionmodalPage, { promotion: promotion }, { cssClass: 'promotionModal' });
    modal.present();
  }

  viewItem(item) {
    this.nav.push(ItemPage, {
      item: item,
      store: this.store,
      isTakeAway: true
    })
  }

  getCategoryPhoto(item: Item){
    if(item.categoryFilters && item.categoryFilters.length > 0){
      let aux = item.categoryFilters;
      item.thumbnail = aux.pop().photo;
      return item.thumbnail;
    }
    else{
      item.thumbnail ='assets/img/ionic.png';
      return item.thumbnail;
    }
}

  goToCart(){   
    this.nav.push(CartPage, {
      isTakeAway: true, store: this.store
    });
  }

  socialShare(){
    SocialSharing.share(this.store.name, null, null, null)
    .then((data) =>
    {
      console.log('Shared');
    })
    .catch((e) => {
      const error: ErrorLog = {
        error: JSON.stringify(e),
        page: "AboutPage",
        function: "share L51",
        module: "mobileApp"
      }
    });
  }
}
