import { Component } from '@angular/core';
import { NavController,AlertController } from 'ionic-angular';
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
  user: any;
  tablesOpened: Array<TableOpening>;

  constructor(public afs: AngularFirestore,public nav: NavController, public bookingsProvider: BookingProvider,public alertController: AlertController,
    public userProvider: UserProvider, public tableProdiver: TableProvider, public storeProvider: StoreProvider) {
      this.user = userProvider.getCurrentUser();
      
    // get list bookings from firebase
    // bookingsProvider.all().subscribe(bookings => this.bookings = bookings);
    this.filterDeteledBookings();
    let bookingsPromise =  this.getBookings();
    setTimeout(function(){
      console.log(this.bookings);
    }, 2000);

  }

  async getBookings() : Promise<void>{
    await this.bookingsProvider.all().subscribe(bookings => {
      this.bookings = bookings;
      this.filterDeteledBookings();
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
    this.storeProvider.get(booking.store.id).subscribe(res => {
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
        if(booking.bookingState == 'cancelada'){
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
                  console.log('Cancel clicked');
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
        // running the transaction
           firebase.firestore().runTransaction(t => {
                          // returning the transaction function
            return t.get(documentReference.ref)
              .then(doc => {
                let flag = true;
                 const calendar = doc.data();
                 for(let interval of calendar.intervals){
                   if(interval.time == booking.bookingHour){
                       flag = false;
                       interval.qty++;
                         t.update(documentReference.ref, {
                            intervals: calendar.intervals
                        });
                        this.bookingsProvider.deleteBooking(booking.id);
                        this.filterDeteledBookings();
                        }
                   
                  }
                  if(flag){
                    throw "reserva no encontrada";
                  }   
                  });                                              
        }).then(res => {console.log('Transaction completed!');
       
        }, 
        err => {
        console.error(err)}
        );              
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
}
