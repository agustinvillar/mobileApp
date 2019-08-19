import { Component } from '@angular/core';
import { NavController,AlertController, Events } from 'ionic-angular';
import { BookingProvider } from "../../providers/booking/booking";
import { StoreProvider } from "../../providers/store/store";
import { TableProvider } from "../../providers/table/table";
import { BookingOpeningPage } from "../bookingOpening/bookingOpening";
import { MapPage } from "../map/map";
import { AboutPage } from "../about/about";
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { TableOpening } from "../../models/tableOpening";
import { Bookings } from "../../models/bookings";
import { UserProvider } from "../../providers/user/user";
import { CategoriesPage } from '../categories/categories';
import moment from 'moment';
import { BookingsCalendar } from '../../models/bookingsCalendar';
import { AngularFirestore } from 'angularfire2/firestore';
import * as firebase from 'firebase';
import Swal from 'sweetalert2'


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-selectBooking',
  templateUrl: 'selectBooking.html'
})
export class SelectBookingPage {
  bookings: Array<Bookings>;
  filteredBookings: Array<Bookings>;
  // list of restaurant
  stores: any;
  bookingDisabled: boolean;
  user: any;
  tablesOpened: Array<TableOpening>;

  constructor(public afs: AngularFirestore,public nav: NavController, public bookingsProvider: BookingProvider,public alertController: AlertController,
    public userProvider: UserProvider, public tableProdiver: TableProvider, public storeProvider: StoreProvider,
    public events: Events) {
      this.user = userProvider.getCurrentUser();
    
    // get list bookings from firebase
    // bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
    this.filterDeteledBookings();
    let bookingsPromise =  this.getBookings();
    setTimeout(function(){
    }, 2000);

  }

  async getBookings() : Promise<void>{
    await this.bookingsProvider.all().subscribe(bookings => {
      this.bookings = bookings;
      this.filterDeteledBookings();
      this.bookings.sort(function(a,b){
        if(a.bookingDate > b.bookingDate || a.bookingHour > b.bookingHour){
          return 1
        }
        if(a.bookingDate < b.bookingDate || a.bookingHour < b.bookingHour){
          return -1
        }
        return 0;
      })
      for(let i = 0; i<this.bookings.length; i++){
          let now = moment();
          let now2 = moment().format("YYYY-MM-DD");
          let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
          let currentTime = moment(currentTimeString,"HH:mm");
          let bookingHourAdded = moment((this.bookings[i].bookingHour), 'HH:mm').add(30, 'minutes');
          let bookingHourSubstracted = moment((this.bookings[i].bookingHour), 'HH:mm').subtract(15, 'minutes');
    if(moment(this.bookings[i].bookingDate).format("YYYY-MM-DD") == now2 && currentTime.isAfter(bookingHourAdded) ||(moment(this.bookings[i].bookingDate).format("YYYY-MM-DD") > now2)){
        this.bookings[i].bookingState = 'caducada';
        this.bookingsProvider.update(this.bookings[i]);
      }
    if((currentTime.isAfter(bookingHourSubstracted) && currentTime.isBefore(bookingHourAdded)) == false || (moment(this.bookings[i].bookingDate).format("YYYY-MM-DD") == now2) == false){
      this.bookingDisabled = true;
    }
    else{
      this.bookingDisabled = false;
    }
    }
        });   
  }

  filterDeteledBookings(){
    if (this.bookings != null){
     this.bookings = this.bookings.filter((book) => {
      return book.bookingState != "eliminada";
    });
    }
  }

  seeDetails(store) {
    this.nav.push(AboutPage, {store: store});
  }

  // opens the booking
  confirmBooking(store, booking) {
    this.storeProvider.getStore(store.id);
    this.nav.push(BookingOpeningPage, {store: store, booking: booking});
  }

  deleteBooking(booking) {
    this.storeProvider.get(booking.store.id).take(1).subscribe(res => {
      if(res.isEditing){
        Swal({
          type: 'error',
          title: 'Oops',
          html: 'El restaurante esta en mantenimiento, intente nuevamente en unos minutos',
          showConfirmButton: true,
          confirmButtonColor: '#4abdac',
          confirmButtonText: 'Ok',
        });
      }else{
        if(booking.bookingState == 'cancelada'|| booking.bookingState == 'caducada'){
          this.bookingsProvider.deleteBooking(booking.id);
        }else{
          let date = moment(booking.bookingDate);
          let day = date.date();
      
           let month = date.month()+1;
          let alert = this.alertController.create({
            title: 'Cancelar Reserva',
            subTitle: 'Estás seguro de cancelar ésta reserva?',
            message: 'Recuerda que algunos restaurantes podrían cobrar costos por cancelar reservas aceptadas',
            buttons: [
              {
                text: 'No',
                handler: data => {
                }
              },
              {
                text: 'Si',
                handler: data => {
                   this.bookingsProvider.getBookingCalendarForDay(booking.store.id, day, month,booking.guestQuantity).take(1).subscribe(res=>{
                    if(res && res[0]){
                      this.cancelBookingTransaction(res[0],booking);
                    }
                  });
                }
              }
            ]
          });
          alert.present();
        }
      }
    });
  }
  
    cancelBookingTransaction(cal, booking){
     const documentReference = this.afs.doc<BookingsCalendar>('bookingsCalendar/' + cal.id);
     let store = this.storeProvider.get(booking.store.id).take(1).subscribe( store=> {
        // running the transaction
           firebase.firestore().runTransaction(t => {
                          // returning the transaction function
            return t.get(documentReference.ref)
              .then(doc => {
                 const calendar = doc.data();
                 let intervals = this.bookingsProvider.getIntervalsToCancel(store, booking.bookingHour, calendar);

                 t.update(documentReference.ref, {
                      intervals:intervals
                  });
                  booking.bookingState = 'cancelada';
                  this.bookingsProvider.update(booking);
                  });                                              
        }).then(res => {
       
        }, 
        err => {
        console.error(err)}
        );       
        
     });       
  }


  goToMap(store) {
    this.nav.push(MapPage, {bookingStore: store});
  }

  async addOrder(bookingId : string, store: any){
    //Pasar del store guardado en bookings al Store guardado en stores. (El otro no guarda las categories)
    var storeId = store.id;
    store = await this.storeProvider.getStoreAsync(storeId);
    store = await store.data();
    this.nav.push(CategoriesPage, {store: store, isBooking: true, isTakeAway: true, bookingRef: bookingId });
  }

  bookingOnHour(){
    for(let i=0; i<this.bookings.length; i++){
    let now = moment();
    let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
    let currentTime = moment(currentTimeString,"HH:mm");
    let bookingHourAdded = moment((this.bookings[i].bookingHour), 'HH:mm').add(30, 'minutes');
    let bookingHourSubstracted = moment((this.bookings[i].bookingHour), 'HH:mm').subtract(15, 'minutes');
    return currentTime.isAfter(bookingHourSubstracted) && currentTime.isBefore(bookingHourAdded);
  }
}
bookingOnDay(){
  for(let i = 0; i<this.bookings.length; i++){
  let now = moment().format("YYYY-MM-DD");
  return moment(this.bookings[i].bookingDate).format("YYYY-MM-DD") == now;
}
}
bookingOnHourAfter(){
  for(let i=0; i<this.bookings.length; i++){
  let now = moment();
  let currentTimeString = moment(now.format(), moment.ISO_8601).format("HH:mm");
  let currentTime = moment(currentTimeString,"HH:mm");
  let bookingHourAdded = moment((this.bookings[i].bookingHour), 'HH:mm').add(30, 'minutes');
  return currentTime.isAfter(bookingHourAdded);
}
}
}
