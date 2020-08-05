import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import { BrowserModule } from '@angular/platform-browser';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { Firebase } from '@ionic-native/firebase';
import { Geolocation } from '@ionic-native/geolocation';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { Market } from '@ionic-native/market';
import { MobileAccessibility } from '@ionic-native/mobile-accessibility';
import { Network } from '@ionic-native/network/';
import { Push } from '@ionic-native/push';
import { Screenshot } from '@ionic-native/screenshot';
import { SocialSharing } from '@ionic-native/social-sharing';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { WheelSelector } from '@ionic-native/wheel-selector';
import { IonicStorageModule } from '@ionic/storage';
import { SweetAlert2Module } from '@toverux/ngx-sweetalert2';
import { AngularFireModule } from 'angularfire2';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFirestoreModule } from "angularfire2/firestore";
import { BrMaskerModule } from 'brmasker-ionic-3';
import { MultiPickerModule } from 'ion-multi-picker';
import { CalendarModule } from "ion2-calendar";
import { IonicApp, IonicModule } from 'ionic-angular';
import { IonicImageViewerModule } from 'ionic-img-viewer';
import { Diagnostic, Keyboard, LocationAccuracy } from 'ionic-native';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { AboutPage } from '../pages/about/about';
import { AddCouponPage } from '../pages/addCoupon/addCoupon';
import { BookingCreationPage } from '../pages/bookingCreation/bookingCreation';
import { BookingCreationLandingPage } from '../pages/bookingCreationLanding/bookingCreationLanding';
import { CartPage } from '../pages/cart/cart';
import { CategoriesPage } from '../pages/categories/categories';
import { ChatDetailPage } from '../pages/chat-detail/chat-detail';
import { ChatsPage } from '../pages/chats/chats';
import { CloseTablePage } from '../pages/closeTable/closeTable';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { EnterCodePage } from '../pages/enterCode/enterCode';
import { ExtrasModalPage } from '../pages/extrasModal/extrasModal';
import { FavoritePage } from '../pages/favorite/favorite';
import { FilterByCategoryPage } from '../pages/filterByCategory/filterByCategory';
import { FiltersPage } from '../pages/filters/filters';
import { forgotPasswordPage } from '../pages/forgotPassword/forgotPassword';
import { GeoPayAddCardPage } from '../pages/geo-pay-add-card/geo-pay-add-card';
import { HelpPage } from '../pages/help/help';
import { HelpBooking } from '../pages/helpBooking/helpBooking';
import { HelpEatOnArrival } from '../pages/helpEatOnArrival/helpEatOnArrival';
import { HelpOpenTable } from '../pages/helpOpenTable/helpOpenTable';
import { HelpTakeAwayPage } from '../pages/helpTakeAway/helpTakeAway';
import { HomePage } from '../pages/home/home';
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { HoursModalPage } from '../pages/hoursModal/hoursModal';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import { ItemPage } from '../pages/item/item';
import { LandingPage } from '../pages/landing/landing';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { LoginPage } from '../pages/login/login';
import { LoginWithMailPage } from '../pages/loginWithMail/loginWithMail';
import { MapPage } from '../pages/map/map';
import { ModalOrderPage } from '../pages/modal-order/modal-order';
import { ModalShareReceiptPage } from '../pages/modal-share-receipt/modal-share-receipt';
import { ModalbookorderPage } from '../pages/modalbookorder/modalbookorder';
import { ModalCancelledPage } from '../pages/modalCancelled/modalCancelled';
import { ModalGuestsPage } from '../pages/modalGuests/modalGuests';
import { ModalJoinTablePage } from '../pages/modalJoinTable/modalJoinTable';
import { ModalqrPage } from '../pages/modalqr/modalqr';
import { ModalReceiptDetailsPage } from '../pages/modalReceiptDetails/modalReceiptDetails';
import { ModalReceiptsPage } from '../pages/modalReceipts/modalReceipts';
import { MercadoPagoAddCardPage } from '../pages/mpCardAdd/mpCardAdd';
import { NetworkunavailablePage } from '../pages/networkunavailable/networkunavailable';
import { OfferPage } from '../pages/offer/offer';
import { OrdersPage } from '../pages/orders/orders';
import { PayGeoPayPage } from '../pages/pay-geo-pay/pay-geo-pay';
import { PayMercadoPagoPage } from '../pages/pay-mercado-pago/pay-mercado-pago';
import { PayTACheckoutPage } from '../pages/payTACheckout/payTACheckout';
import { PhotosmodalPage } from '../pages/photosmodal/photosmodal';
import { PromotionmodalPage } from '../pages/promotionmodal/promotionmodal';
import { RegisterPage } from '../pages/register/register';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';
import { ReviewStorePage } from '../pages/reviewStore/reviewStore';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { SettingPage } from '../pages/setting/setting';
import { ShareAppPage } from '../pages/shareApp/shareApp';
import { ShareTablePage } from '../pages/shareTable/shareTable';
import { SplashPage } from '../pages/splash/splash';
import { StoreMapPage } from '../pages/storeMap/storeMap';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { SendCodePhonePage } from '../pages/verify-number-phone/verify-number-phone';
import { PipesModule } from '../pipes/pipes.module';
import { AdminNotificationBadgesProvider } from '../providers/adminNotificationBadges/adminNotificationBadges';
import { ApiStoreProvider } from "../providers/API/apiStoreProvider";
import { GeneralProvider } from '../providers/API/general/general';
import { BookingProvider } from '../providers/booking/booking';
import { CartProvider } from '../providers/cart/cart';
import { CategoryProvider } from '../providers/category/category';
import { CategoryStoreProvider } from '../providers/categoryStore/categoryStore';
import { ChatProvider } from '../providers/chat/chat';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { FcmProvider } from '../providers/fcm/fcm';
import { GeoPayProvider } from '../providers/geo-pay/geo-pay';
import { IntervalsProvider } from '../providers/intervals/intervals';
import { ItemProvider } from '../providers/item/item';
import { LoadingProvider } from '../providers/loading/loading';
import { LogProvider } from '../providers/log/log';
import { MercadoPagoProvider } from '../providers/mercado-pago/mercado-pago';
import { MessagingProvider } from "../providers/messagingProvider";
import { NetworkProvider } from '../providers/network/network';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { NotificationProvider } from "../providers/notification/notification";
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';
import { OfferCuponProvider } from '../providers/offerCupon/offerCupon';
import { OrderProvider } from '../providers/order/order';
import { PaymentProvider } from "../providers/payment/payment";
import { SettingsProvider } from '../providers/settings/settings';
import { StoreProvider } from '../providers/store/store';
import { SwalProvider } from '../providers/swal/swal';
import { TableProvider } from "../providers/table/table";
import { TakeAwayOpeningProvider } from '../providers/takeAway/takeAway';
import { UserProvider } from '../providers/user/user';
import { NotificationUserAlert } from '../shared/notificationUserAlert/notificationUserAlert';
import { CardsPage } from './../pages/cards/cards';
import { MyApp } from './app.component';


//TOGGLE TO TESTING

/*export const firebaseConfig = {
 apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
 authDomain: "comemosya.firebaseapp.com",
 databaseURL: "https://comemosya.firebaseio.com",
 projectId: "comemosya",
 storageBucket: "comemosya.appspot.com",
 messagingSenderId: "713407117701"
};*/
export const firebaseConfig = {
  apiKey: "AIzaSyCr5efpQ1cIpJmFw1Yjx6j2Wrm61q85h-M",
  authDomain: "menootest-9fa5a.firebaseapp.com",
  databaseURL: "https://menootest-9fa5a.firebaseio.com",
  projectId: "menootest-9fa5a",
  storageBucket: "menootest-9fa5a.appspot.com",
  messagingSenderId: "152369353977",
  appId: "1:152369353977:web:713eecbc2f9db9786d3e28"
};

@NgModule({
  declarations: [
    SendCodePhonePage,
    MyApp,
    AboutPage,
    forgotPasswordPage,
    ModalqrPage,
    CartPage,
    ModalOrderPage,
    SelectBookingPage,
    NetworkunavailablePage,
    BookingCreationPage,
    BookingCreationLandingPage,
    CloseTablePage,
    CloseTableCheckoutPage,
    StoreMapPage,
    CategoriesPage,
    PayTACheckoutPage,
    ModalbookorderPage,
    ChatDetailPage,
    ChatsPage,
    ResetpasswordPage,
    FiltersPage,
    FavoritePage,
    MapPage,
    HomePage,
    HelpPage,
    PromotionmodalPage,
    LocationerrorPage,
    IoslocationerrorPage,
    HelpTakeAwayPage,
    ModalShareReceiptPage,
    HelpEatOnArrival,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    OfferPage,
    RegisterPage,
    ReviewStorePage,
    SettingPage,
    ShareAppPage,
    ShareTablePage,
    SplashPage,
    HelpBooking,
    PhotosmodalPage,
    HelpOpenTable,
    ModalReceiptsPage,
    ModalReceiptDetailsPage,
    OrdersPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalGuestsPage,
    LandingPage,
    NotificationUserAlert,
    CardsPage,
    HoursModalPage,
    ExtrasModalPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    EnterCodePage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage
  ],
  imports: [
    HttpModule,
    HttpClientModule,
    IonicImageViewerModule,
    FormsModule,
    BrowserModule,
    IonicModule.forRoot(MyApp, {
      backButtonText: '',
      backButtonIcon: 'ios-arrow-back',
      iconMode: 'md',
      swipeBackEnabled: false,
      scrollAssist: false,
      autoFocusAssist: false,
      navExitApp: false
    }),
    AngularFireModule.initializeApp(firebaseConfig),
    SweetAlert2Module.forRoot(),
    AngularFirestoreModule, // imports firebase/firestore, only needed for database features
    AngularFireAuthModule,
    MultiPickerModule,
    NgxQRCodeModule,
    CalendarModule,
    ReactiveFormsModule,
    BrMaskerModule,
    HttpClientModule,
    // CardModule,
    IonicStorageModule.forRoot({
      name: '__menoo',
      driverOrder: ['sqlite', 'indexeddb', 'websql', 'localstorage']
    }),
    PipesModule
    // CloudModule.forRoot(cloudSettings)
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    SendCodePhonePage,
    MyApp,
    AboutPage,
    ModalOrderPage,
    ModalbookorderPage,
    ModalqrPage,
    NetworkunavailablePage,
    CartPage,
    forgotPasswordPage,
    ResetpasswordPage,
    SelectBookingPage,
    BookingCreationPage,
    BookingCreationLandingPage,
    PromotionmodalPage,
    StoreMapPage,
    CategoriesPage,
    PayTACheckoutPage,
    FiltersPage,
    CloseTablePage,
    CloseTableCheckoutPage,
    ChatDetailPage,
    ChatsPage,
    MapPage,
    HelpPage,
    HelpTakeAwayPage,
    FavoritePage,
    HomePage,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    OfferPage,
    RegisterPage,
    ReviewStorePage,
    SettingPage,
    PhotosmodalPage,
    ModalShareReceiptPage,
    ShareAppPage,
    ShareTablePage,
    SplashPage,
    HelpBooking,
    HelpEatOnArrival,
    HelpOpenTable,
    OrdersPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalReceiptsPage,
    ModalReceiptDetailsPage,
    ModalGuestsPage,
    LandingPage,
    IoslocationerrorPage,
    LocationerrorPage,
    CardsPage,
    HoursModalPage,
    ExtrasModalPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    EnterCodePage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage
  ],
  providers: [
    LocationAccuracy,
    StatusBar,
    Diagnostic,
    SplashScreen,
    Network,
    Geolocation,
    SocialSharing,
    MobileAccessibility,
    NewCategoryProvider,
    CategoryProvider,
    Keyboard,
    Market,
    Screenshot,
    CategoryStoreProvider,
    ItemProvider,
    OrderProvider,
    BookingProvider,
    OfferCuponProvider,
    TableProvider,
    MessagingProvider,
    StoreProvider,
    CartProvider,
    TakeAwayOpeningProvider,
    UserProvider,
    LoadingProvider,
    CartProvider,
    NotificationProvider,
    ChatProvider,
    NotificationUserProvider,
    CommonCodeProvider,
    WheelSelector,
    Push,
    BarcodeScanner,
    Firebase,
    SettingsProvider,
    ApiStoreProvider,
    LogProvider,
    GeneralProvider,
    InAppBrowser,
    AdminNotificationBadgesProvider,
    FcmProvider,
    SwalProvider,
    GeoPayProvider,
    MercadoPagoProvider,
    PaymentProvider,
    IntervalsProvider,
    NetworkProvider
    /* import services */
  ]
})
export class AppModule {
}
