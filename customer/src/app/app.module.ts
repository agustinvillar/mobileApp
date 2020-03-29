import { TokenizeCardPage } from './../pages/tokenizeCard/tokenizeCard';
import { PayPage } from './../pages/pay/pay';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { CardsPage } from './../pages/cards/cards';
import { FormsModule } from '@angular/forms';
import { NgModule } from '@angular/core';
import { IonicImageViewerModule } from 'ionic-img-viewer';
import { IonicApp, IonicModule } from 'ionic-angular';
import { MyApp } from './app.component';
import { BrowserModule } from '@angular/platform-browser';
import { StatusBar } from '@ionic-native/status-bar';
import { SplashScreen } from '@ionic-native/splash-screen';
import { IonicStorageModule } from '@ionic/storage';
import { Diagnostic, Keyboard } from 'ionic-native';
import { Geolocation } from '@ionic-native/geolocation';
import { Firebase } from '@ionic-native/firebase';
import { HttpModule } from '@angular/http';
// import { CloudSettings, CloudModule } from '@ionic/cloud-angular';
import { ReactiveFormsModule } from '@angular/forms';
import { BrMaskerModule } from 'brmasker-ionic-3';
import { HttpClientModule } from '@angular/common/http';

// Import the AF2 Module
import { AngularFireModule } from 'angularfire2';
import { AngularFireAuthModule } from 'angularfire2/auth';
import { AngularFirestoreModule } from "angularfire2/firestore"
import { MultiPickerModule } from 'ion-multi-picker';
import { WheelSelector } from '@ionic-native/wheel-selector';
import { SweetAlert2Module } from '@toverux/ngx-sweetalert2';
import { BarcodeScanner } from '@ionic-native/barcode-scanner';
import { NgxQRCodeModule } from 'ngx-qrcode3';
import { CalendarModule } from "ion2-calendar";



// import providers
import { ApiStoreProvider } from "../providers/API/apiStoreProvider";
import { PaymentProvider } from "../providers/payment/payment";
import { CategoryProvider } from '../providers/category/category';
import { CategoryStoreProvider } from '../providers/categoryStore/categoryStore';
import { ItemProvider } from '../providers/item/item';
import { TakeAwayOpeningProvider } from '../providers/takeAway/takeAway';
import { OrderProvider } from '../providers/order/order';
import { BookingProvider } from '../providers/booking/booking';
import { TableProvider } from "../providers/table/table";
import { MessagingProvider } from "../providers/messagingProvider";
import { StoreProvider } from '../providers/store/store';
import { CartProvider } from '../providers/cart/cart';
import { UserProvider } from '../providers/user/user';
import { OfferCuponProvider } from '../providers/offerCupon/offerCupon';
import { LoadingProvider } from '../providers/loading/loading';
import { NotificationProvider } from "../providers/notification/notification";
import { ChatProvider } from '../providers/chat/chat';
import { NewCategoryProvider } from '../providers/newCategory/newCategory';
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';
import { AdminNotificationBadgesProvider } from '../providers/adminNotificationBadges/adminNotificationBadges';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { Push } from '@ionic-native/push';
import { SwalProvider } from '../providers/swal/swal';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';

// import pages
import { AboutPage } from '../pages/about/about';
import { ModalOrderPage } from '../pages/modal-order/modal-order';
import { AdminBookingCreatorPage } from '../pages/adminBookingCreator/adminBookingCreator';
import { AboutTAPage } from '../pages/aboutTA/aboutTA';
import { AddressPage } from '../pages/address/address';
import { CartPage } from '../pages/cart/cart';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { BookingOpeningPage } from '../pages/bookingOpening/bookingOpening';
import { BookingCreationPage } from '../pages/bookingCreation/bookingCreation';
import { BookingCreationLandingPage } from '../pages/bookingCreationLanding/bookingCreationLanding';
import { TableOpeningPage } from '../pages/tableOpening/tableOpening';
import { CheckoutLandingPage } from '../pages/checkoutLanding/checkoutLanding';
import { PayTACheckoutPage } from '../pages/payTACheckout/payTACheckout';
import { CloseTablePage } from '../pages/closeTable/closeTable';
import { PromotionmodalPage } from '../pages/promotionmodal/promotionmodal';
import { CloseTableCheckoutPage } from '../pages/closeTableCheckout/closeTableCheckout';
import { CreditCardAddPage } from '../pages/creditCardAdd/creditCardAdd';
import { StoreMapPage } from '../pages/storeMap/storeMap';
import { CategoriesPage } from '../pages/categories/categories';
import { CategoryPage } from '../pages/category/category';
import { ChatDetailPage } from '../pages/chat-detail/chat-detail';
import { ChatsPage } from '../pages/chats/chats';
import { CheckoutPage } from '../pages/checkout/checkout';
import { CheckoutTAPage } from '../pages/checkoutTA/checkoutTA';
import { FavoritePage } from '../pages/favorite/favorite';
import { FiltersPage } from '../pages/filters/filters';
import { MapPage } from '../pages/map/map';
import { HomePage } from '../pages/home/home';
import { HelpPage } from '../pages/help/help';
import { HelpTakeAwayPage } from '../pages/helpTakeAway/helpTakeAway';
import { HomeSelectorPage } from '../pages/homeSelector/homeSelector';
import { ItemPage } from '../pages/item/item';
import { LoginPage } from '../pages/login/login';
import { LoginWithMailPage } from '../pages/loginWithMail/loginWithMail';
import { NewsPage } from '../pages/news/news';
import { OfferPage } from '../pages/offer/offer';
import { RegisterPage } from '../pages/register/register';
import { ReviewStorePage } from '../pages/reviewStore/reviewStore';
import { SettingPage } from '../pages/setting/setting';
import { ShareAppPage } from '../pages/shareApp/shareApp';
import { ShareTablePage } from '../pages/shareTable/shareTable';
import { SplashPage } from '../pages/splash/splash';
import { UserPage } from '../pages/user/user';
import { OrdersPage } from '../pages/orders/orders';
import { FilterByCategoryPage } from '../pages/filterByCategory/filterByCategory';
import { OrderEditPage } from '../pages/orderEdit/orderEdit';
import { HelpBooking } from '../pages/helpBooking/helpBooking';
import { HelpOpenTable } from '../pages/helpOpenTable/helpOpenTable';
import { HelpEatOnArrival } from '../pages/helpEatOnArrival/helpEatOnArrival';
import { ModalReceiptsPage } from '../pages/modalReceipts/modalReceipts';
import { ModalReceiptDetailsPage } from '../pages/modalReceiptDetails/modalReceiptDetails';
import { SettingsProvider } from '../providers/settings/settings';
import { ModalGuestsPage } from '../pages/modalGuests/modalGuests';
import { Network } from '@ionic-native/network/';
import { NetworkunavailablePage } from '../pages/networkunavailable/networkunavailable';
import { LandingPage } from '../pages/landing/landing';
import { LocationerrorPage } from '../pages/locationerror/locationerror';
import { LogProvider } from '../providers/log/log';
import { IoslocationerrorPage } from '../pages/ioslocationerror/ioslocationerror';
import { ModalqrPage } from '../pages/modalqr/modalqr';
import { GeneralProvider } from '../providers/API/general/general';
import { PhotosmodalPage } from '../pages/photosmodal/photosmodal';
import { HoursModalPage } from '../pages/hoursModal/hoursModal';
import { ExtrasModalPage } from '../pages/extrasModal/extrasModal';
import { ModalJoinTablePage } from '../pages/modalJoinTable/modalJoinTable';
// end import pages

import { NotificationUserAlert } from '../shared/notificationUserAlert/NotificationUserAlert';
import { ModalbookorderPage } from '../pages/modalbookorder/modalbookorder';
import { FcmProvider } from '../providers/fcm/fcm';
import { forgotPasswordPage } from '../pages/forgotPassword/forgotPassword';
import { AdministratebookPage } from '../pages/administratebook/administratebook';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';

// AF2 Settings
//TOGGLE TESTING PRODUCTION
// export const firebaseConfig = {
//   apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
//   authDomain: "comemosya.firebaseapp.com",
//   databaseURL: "https://comemosya.firebaseio.com",
//   projectId: "comemosya",
//   storageBucket: "comemosya.appspot.com",
//   messagingSenderId: "713407117701"
// };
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
    MyApp,
    AboutPage,
    AboutTAPage,
    forgotPasswordPage,
    ModalqrPage,
    AddressPage,
    CartPage,
    ModalOrderPage,
    SelectBookingPage,
    NetworkunavailablePage,
    BookingOpeningPage,
    BookingCreationPage,
    BookingCreationLandingPage,
    TableOpeningPage,
    CloseTablePage,
    CloseTableCheckoutPage,
    StoreMapPage,
    CategoriesPage,
    CheckoutLandingPage,
    PayTACheckoutPage,
    CategoryPage,
    ModalbookorderPage,
    ChatDetailPage,
    ChatsPage,
    CheckoutPage,
    CheckoutTAPage,
    CreditCardAddPage,
    AdministratebookPage,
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
    HelpEatOnArrival,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    NewsPage,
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
    UserPage,
    OrdersPage,
    OrderEditPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    AdminBookingCreatorPage,
    ModalGuestsPage,
    LandingPage,
    NotificationUserAlert,
    CardsPage,
    PayPage,
    TokenizeCardPage,
    HoursModalPage,
    ExtrasModalPage,
    ModalJoinTablePage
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
      autoFocusAssist: false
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
    })
    // CloudModule.forRoot(cloudSettings)
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    MyApp,
    AboutPage,
    ModalOrderPage,
    ModalbookorderPage,
    AboutTAPage,
    ModalqrPage,
    NetworkunavailablePage,
    AddressPage,
    CartPage,
    forgotPasswordPage,
    ResetpasswordPage,
    SelectBookingPage,
    BookingOpeningPage,
    BookingCreationPage,
    BookingCreationLandingPage,
    TableOpeningPage,
    PromotionmodalPage,
    StoreMapPage,
    CategoriesPage,
    CheckoutLandingPage,
    PayTACheckoutPage,
    CategoryPage,
    CreditCardAddPage,
    FiltersPage,
    CloseTablePage,
    CloseTableCheckoutPage,
    AdministratebookPage,
    ChatDetailPage,
    ChatsPage,
    MapPage,
    HelpPage,
    HelpTakeAwayPage,
    CheckoutPage,
    CheckoutTAPage,
    FavoritePage,
    HomePage,
    HomeSelectorPage,
    ItemPage,
    LoginPage,
    LoginWithMailPage,
    NewsPage,
    OfferPage,
    RegisterPage,
    ReviewStorePage,
    SettingPage,
    PhotosmodalPage,    
    ShareAppPage,
    ShareTablePage,
    SplashPage,
    HelpBooking,
    HelpEatOnArrival,
    HelpOpenTable,
    OrderEditPage,
    UserPage,
    OrdersPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalReceiptsPage,
    ModalReceiptDetailsPage,
    AdminBookingCreatorPage,
    ModalGuestsPage,
    LandingPage,
    IoslocationerrorPage,
    LocationerrorPage,
    CardsPage,
    PayPage,
    TokenizeCardPage,
    HoursModalPage,
    ExtrasModalPage,
    ModalJoinTablePage
  ],
  providers: [
    StatusBar,
    Diagnostic,
    SplashScreen,
    Network,
    NewCategoryProvider,
    CategoryProvider,
    Keyboard,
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
    PaymentProvider,
    ChatProvider,
    NotificationUserProvider,
    CommonCodeProvider,
    Geolocation,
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
    SRIntegrationProvider
    /* import services */
  ]
})
export class AppModule {
}
