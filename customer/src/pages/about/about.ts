import { Component } from '@angular/core';
import { ViewChild } from '@angular/core';
import { Navbar } from 'ionic-angular';
import { NavController,NavParams, AlertController, Platform } from 'ionic-angular';
import { TableOpeningPage } from "../tableOpening/tableOpening";
import { CategoriesPage } from "../categories/categories";
import { Cart } from "../../models/cart";
import { CartProvider } from "../../providers/cart/cart";
import { StoreProvider } from "../../providers/store/store";
import { UserProvider } from "../../providers/user/user";
import { MapPage } from '../map/map';
import moment from 'moment';
import { BookingCreationPage } from "../bookingCreation/bookingCreation";
import { Geolocation, Geoposition } from '@ionic-native/geolocation';
import {Observable} from 'rxjs';
declare var google: any;
import Swal from 'sweetalert2'
import { BookingOpeningPage } from '../bookingOpening/bookingOpening';
declare let swal: any;


@Component({
  selector: 'page-about',
  templateUrl: 'about.html'
})

export class AboutPage {
  @ViewChild(Navbar) navBar: Navbar;
  user: any;
  store: any;
  cart: Cart;
  isOpen : boolean = true;
  canIopen: boolean = false;
  hideElLugar : boolean = true;
  hideFoods: boolean = true;
  hideServices: boolean = true;

  isCloseDayCalendar:boolean = true;
  isTakeAwayOpen:boolean = true;

  openText: string;

  public map: any;

  constructor(public platform: Platform, public nav: NavController, public navParams: NavParams,public alertCtrl: AlertController,

    private geolocation: Geolocation, public cartProvider: CartProvider, storeProvider: StoreProvider, public userProvider: UserProvider,) {
      this.store = this.navParams.get('store');
      this.user = this.navParams.get('user');
      if (this.user == null || this.user == undefined){
      this.user = userProvider.getCurrentUser();
      }
      this.cart = this.cartProvider.get();

      this.canIopen = this.checkifCurrentTimeIsBeforeRestaurantMarginTime();
      this.isOpen = this.storeIsOpen(this.store.open, this.store.closes);
      this.isCloseDayCalendar = this.checkIfTodayIsClosedDayCalendar();
      this.checkTakeAwayAvailability();

      this.geolocation.getCurrentPosition().then((resp) => {
        let lat = resp.coords.latitude;
        let long = resp.coords.longitude;
        let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
        this.store.distanceFromUser = this.financial(distanceCalulated);
      });
    }

  checkifCurrentTimeIsBeforeRestaurantMarginTime(){
    var rightNow = moment();
    var rightNow = moment(rightNow, "HH:mm");
    var endTime = moment(this.store.closes, "hh:mm");
    if(this.store.closes<=this.store.open){
      endTime.add(1, 'day');
    }
    var maxTime = endTime.subtract(this.store.openTableMargin, 'minutes');

    var result = maxTime.diff(rightNow, 'minutes', true);
    return result>0;
  }

  bookmark(){
    if (this.store.isFav){
      //remove
      let newFav = this.user.favorites.filter(e => e !== this.store.id);
      this.user.favorites = newFav;
    }
    else{
      //add
      this.user.favorites.push(this.store.id);
    }
    this.store.isFav = !this.store.isFav;
    this.userProvider.update(this.user);
  }

  ionViewDidLoad() {
    // init map
    this.initializeMap();
    this.navBar.backButtonClick = (e:UIEvent)=>{
      if (this.cart.total > 0)
      {
        console.log('el carrito es :', this.cart);
        let alert = this.alertCtrl.create({
          title: 'Atención',
          message: 'Si sale del restaurante los pedidos realizados se eliminaran.',
          buttons: [
            {
              text: 'Cancelar',
              handler: data => {
                console.log('Cancel clicked');
              }
            },
            {
              text: 'Salir',
              handler: data => {
                this.cartProvider.emptyCart();
                this.nav.pop();
              }
            }
          ]
        });
        return alert.present();
      }
      this.nav.pop();
   }
  }
checkTakeAwayAvailability(){
this.isTakeAwayOpen = this.isCloseDayCalendar && this.store.availability;
}

  checkIfTodayIsClosedDayCalendar(){
    let now = moment();
    let dif;
    if(this.store.closedDays && this.store.closedDays.length != 0){
      for(let mom of this.store.closedDays){
        dif = now.diff(mom, 'hours');
        if(now.isSame(mom, 'day')){
          return false;
        }
      }
    }
    return true;
  }

    storeIsOpen(open, close) {
      if (this.store.open == null || this.store.closes == null ){
        return false;
      }

      let now = moment();
      let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
      if(!this.store.availability ||  !this.checkIfTodayIsClosedDayCalendar()){
        return false;
      }else if(this.store.open24Hours){
        this.isOpen = true;
        this.canIopen = true;
        this.openText = "24 horas";
        return true;
      }
      this.openText = this.store.open +"h a "+ this.store.closes+"h";
      let beginningTime = moment(open,"HH:mm");
      let endTime = moment(close,"HH:mm");
      let currentTime = moment(currentTimeString,"HH:mm");

      let splittedCurrentTime = currentTimeString.split(':')[0];
      let splitedEndTime = close.split(':')[0];
      
      if (Number(splitedEndTime) < 6 ){
        if (Number(splittedCurrentTime)>6)
        {
          return (beginningTime.isBefore(currentTime));
        }
        else
        {
          return currentTime.isBefore(endTime);
        }
      }
      else
      {
        return (beginningTime.isBefore(currentTime) && currentTime.isBefore(endTime));
      }
    }

  createBooking(store) {
    this.nav.push(BookingCreationPage, {store: store});
  }

  openTakeAway(store){
    this.checkTakeAwayAvailability()
    if(this.isTakeAwayOpen){
      this.nav.push(CategoriesPage, {store: this.store, isTakeAway: true});
    }
  }
giveOptions(store){
  Swal({
    type: 'info',
    title: 'Próximo a '+store.name,
    html: 'Deseas abrir una mesa ahora? '+
    '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Reservar' + '</button>' +
    '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Abrir ahora' + '</button><br></div>',
    showCancelButton: false,
    showConfirmButton: false,
  });
  let btn = document.getElementById("btnGiveOptionsOk");
  btn.addEventListener("click", (e:Event) => {
    Swal.close();
    this.openTable(store);
  });
  let btn2 = document.getElementById("btnGiveOptionsCancel");
  btn2.addEventListener("click", (e:Event) => {
    Swal.close();
    this.createBooking(store);
  });
}







  openTable(store) {
    if(this.checkifCurrentTimeIsBeforeRestaurantMarginTime()){
        this.nav.push(TableOpeningPage, {store: this.store, isTakeAway: false, table:null});
    }else{
      Swal({
        type: 'warning',
        title: 'Cierra proximamente!',
        text: 'El restaurante no acepta mas aperturas de mesa dado que está proximo a la hora de cierre',
        showConfirmButton: true,
      });
      this.isOpen =false;
    }
  }

  goToMap(store) {
    this.nav.push(MapPage, {store: store});
  }

  initializeMap() {
    let latitude = this.store.lat;
    let longitude = this.store.long;

    // create a new map by passing HTMLElement
    let mapEle: HTMLElement = document.getElementById('map_canvas');

    // create LatLng object
    let myLatLng = {lat: latitude, lng: longitude};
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

    google.maps.event.addListenerOnce(this.map, 'idle', () => {
      let marker = new google.maps.Marker({
        position: myLatLng,
        map: this.map,
        icon: "assets/icon/map-marker-2-48.ico"
      });
      mapEle.classList.add('show-map');
    });

  }

  doRefresh(refresher) {
    this.geolocation.getCurrentPosition().then((resp) => {
      let lat = resp.coords.latitude;
      let long = resp.coords.longitude;
      let distanceCalulated = this.distance(lat, long, this.store.lat, this.store.long);
      this.store.distanceFromUser = this.financial(distanceCalulated);

    });
    setTimeout(() => {
      refresher.complete();
    }, 500);
  }

  distance(lat1, lon1, lat2, lon2) {
     let p = 0.017453292519943295;    // Math.PI / 180
     let c = Math.cos;
     let a = 0.5 - c((lat2 - lat1) * p)/2 +
             c(lat1 * p) * c(lat2 * p) *
             (1 - c((lon2 - lon1) * p))/2;

     return 12742 * Math.asin(Math.sqrt(a)); // 2 * R; R = 6371 km
   }

  financial(x){
     return Number.parseFloat(x).toFixed(2);
  }

  redirectInstagram(){
      window.open(this.store.instagram, '_system', 'location=no');

  }

  redirectWebPage(){

      window.open(this.store.webPageLink);

  }

  redirectFacebook(){
      if(this.platform.is('android')){
        window.open('fb://facewebmodal/f?href='+this.store.facebook, '_system', 'location=no');
      }else if(this.platform.is('iOS')){
        window.open('fb://page/'+this.store.facebookId, '_system', 'location=no');
      }else{
        window.open(this.store.facebook, '_system', 'location=no');
      }
    }

    redirectTwitter(){
         window.open(this.store.twitter, '_system', 'location=no');
      }

      showElLugar(){
        this.hideElLugar= !this.hideElLugar;
      }

      showFoods(){
        this.hideFoods = !this.hideFoods;
      }

      showServices(){
        this.hideServices = !this.hideServices;
      }
    giveQueueOptions(){
        Swal({
          title: '<strong>Restaurante Lleno</strong>',
          type: 'info',
          html:'Lamentablemente actualmente el restaurante esta lleno, quiere que sea agregado a la cola o reservar a futuro?'+
          '<br><br><div class="swalButtonContainer"><button id="btnQueue" type="button" role="button"" class="customSwalBtnRed">' + 'Ponerme en cola' + '</button>' +
          '<button id="btnBook" type="button" role="button" class="customSwalBtnGreen" >' + 'Reservar' + '</button><br></div>',
          showCancelButton: false,
          showConfirmButton: false,
        });
        let btn = document.getElementById('btnQueue');
        btn.addEventListener("click", (e: Event) =>{
          this.user.subscribed = true;
          Swal({
            title: "Agregado Correctamente a Lista de Espera",
            type: "info",
            html:'Recibirá una notificacion una vez que el restaurante tenga algun lugar libre!'+
            '<br><br><div class="swalButtonContainer"><button id="btnAccept" type="button" role="button"" class="customSwalBtnRed">' + 'Aceptar' + '</button>',
            showCancelButton: false,
            showConfirmButton: false
        });
        let btn3 = document.getElementById("btnAccept");
        btn3.addEventListener("click", (e:Event) =>{
          Swal.close();
        })
        });
        let btn2 = document.getElementById('btnBook');
        btn2.addEventListener("click", (e: Event) =>{
          this.nav.push(BookingCreationPage, {store: this.store});
          Swal.close();
        });
    }
}
