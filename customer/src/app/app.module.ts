import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
import { BrowserModule } from '@angular/platform-browser';
import { AppRate } from '@ionic-native/app-rate';
import { Device } from '@ionic-native/device';
import { Facebook } from '@ionic-native/facebook';
import { Firebase } from '@ionic-native/firebase';
import { FirebaseAnalytics } from '@ionic-native/firebase-analytics';
import { Geolocation } from '@ionic-native/geolocation';
import { GooglePlus } from '@ionic-native/google-plus';
import { InAppBrowser } from '@ionic-native/in-app-browser';
import { LaunchNavigator } from '@ionic-native/launch-navigator';
import { Market } from '@ionic-native/market';
import { MobileAccessibility } from '@ionic-native/mobile-accessibility';
import { NativeGeocoder } from '@ionic-native/native-geocoder';
import { Network } from '@ionic-native/network/';
import { PhotoViewer } from '@ionic-native/photo-viewer';
import { Push } from '@ionic-native/push';
import { QRScanner } from '@ionic-native/qr-scanner';
import { Screenshot } from '@ionic-native/screenshot';
import { SocialSharing } from '@ionic-native/social-sharing';
import { SplashScreen } from '@ionic-native/splash-screen';
import { StatusBar } from '@ionic-native/status-bar';
import { WheelSelector } from '@ionic-native/wheel-selector';
import { IonicStorageModule } from '@ionic/storage';
// Import the AF2 Module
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
import { EmptyListImgComponent } from '../components/emptyListImg/emptyListImg';
import { PromosBannerComponent } from '../components/promosBanner/promosBanner';
import { RecommendedItemsComponent } from '../components/recommendedItems/recommendedItems';
import { SkeletonBoxComponent } from '../components/skeleton/skeletonBox';
import { StoresListComponent } from '../components/storesList/storesList';
// import pages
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
import { ExtrasPage } from '../pages/extras/extras';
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
import { ModalPayForAllPage } from '../pages/modal-pay-for-all/modal-pay-for-all';
import { ModalShareReceiptPage } from '../pages/modal-share-receipt/modal-share-receipt';
import { ModalbookorderPage } from '../pages/modalbookorder/modalbookorder';
import { ModalCancelledPage } from '../pages/modalCancelled/modalCancelled';
import { ModalGuestsPage } from '../pages/modalGuests/modalGuests';
import { ModalJoinTablePage } from '../pages/modalJoinTable/modalJoinTable';
import { ModalReceiptDetailsPage } from '../pages/modalReceiptDetails/modalReceiptDetails';
import { ModalReceiptsPage } from '../pages/modalReceipts/modalReceipts';
import { MercadoPagoAddCardPage } from '../pages/mpCardAdd/mpCardAdd';
import { NetworkunavailablePage } from '../pages/networkunavailable/networkunavailable';
import { NewsmodalPage } from '../pages/newsmodal/newsmodal';
import { OfferPage } from '../pages/offer/offer';
import { OrdersPage } from '../pages/orders/orders';
import { PageDebtCheckoutPage } from '../pages/pageDebtCheckout/pageDebtCheckout';
import { PayGeoPayPage } from '../pages/pay-geo-pay/pay-geo-pay';
import { PayMercadoPagoPage } from '../pages/pay-mercado-pago/pay-mercado-pago';
import { PayTACheckoutPage } from '../pages/payTACheckout/payTACheckout';
import { PhotosmodalPage } from '../pages/photosmodal/photosmodal';
import { PrivacyPolicyPage } from '../pages/privacy-policy/privacy-policy';
import { PromoStoresPage } from '../pages/promoStores/promoStores';
import { PromotionmodalPage } from '../pages/promotionmodal/promotionmodal';
import { QrScannerPage } from '../pages/qrScanner/qrScanner';
import { RegisterPage } from '../pages/register/register';
import { ResetpasswordPage } from '../pages/resetpassword/resetpassword';
import { ReviewStorePage } from '../pages/reviewStore/reviewStore';
import { SelectBookingPage } from '../pages/selectBooking/selectBooking';
import { SelectLocationPage } from '../pages/selectLocation/selectLocation';
import { SettingPage } from '../pages/setting/setting';
import { ShareAppPage } from '../pages/shareApp/shareApp';
import { ShareTablePage } from '../pages/shareTable/shareTable';
import { SplashPage } from '../pages/splash/splash';
import { StoreMapPage } from '../pages/storeMap/storeMap';
import { TableOpeningLandingPage } from '../pages/tableOpeningLanding/tableOpeningLanding';
import { TermsAndConditions } from '../pages/termsAndConditions/termsAndConditions';
import { SendCodePhonePage } from '../pages/verify-number-phone/verify-number-phone';
import { AdminNotificationBadgesProvider } from '../providers/adminNotificationBadges/adminNotificationBadges';
import { AnalyticsProvider } from '../providers/analytics/analytics';
// import providers
import { ApiStoreProvider } from "../providers/API/apiStoreProvider";
import { GeneralProvider } from '../providers/API/general/general';
import { ApprateProvider } from '../providers/apprate/apprate';
import { BookingProvider } from '../providers/booking/booking';
import { CartProvider } from '../providers/cart/cart';
import { CategoryProvider } from '../providers/category/category';
import { CategoryStoreProvider } from '../providers/categoryStore/categoryStore';
import { ChatProvider } from '../providers/chat/chat';
import { CommonCodeProvider } from '../providers/commonCode/commonCode';
import { DeliSoftProvider } from '../providers/deliSoft/delisoft';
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
import { NewsProvider } from '../providers/news/news';
import { NotificationProvider } from "../providers/notification/notification";
import { NotificationUserProvider } from '../providers/notificationUser/notificationUser';
import { OfferCuponProvider } from '../providers/offerCupon/offerCupon';
import { OrderProvider } from '../providers/order/order';
import { PaymentProvider } from "../providers/payment/payment";
import { SettingsProvider } from '../providers/settings/settings';
import { SRIntegrationProvider } from '../providers/SRIntegration/SRIntegration';
import { StoreProvider } from '../providers/store/store';
import { SwalProvider } from '../providers/swal/swal';
import { TableProvider } from "../providers/table/table";
import { TakeAwayOpeningProvider } from '../providers/takeAway/takeAway';
import { UserProvider } from '../providers/user/user';
// end import pages
import { NotificationUserAlert } from '../shared/notificationUserAlert/notificationUserAlert';
import { CardsPage } from './../pages/cards/cards';
import { MyApp } from './app.component';
import { newDesignModule } from './new-design/new-design.module';




// AF2 Settings
//DEPLOY CHANGES
//TOGGLE TO TESTING
 
//   export const firebaseConfig = {
//    apiKey: "AIzaSyDolanUYZSAV6r2sY0Uta4nCPihHyk0iFo",
//    authDomain: "comemosya.firebaseapp.com",
//    databaseURL: "https://comemosya.firebaseio.com",
//    projectId: "comemosya",
//    storageBucket: "comemosya.appspot.com",
//    messagingSenderId: "713407117701"
//  };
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
    QrScannerPage,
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
    MapPage,
    HomePage,
    HelpPage,
    PromotionmodalPage,
    PrivacyPolicyPage,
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
    NewsmodalPage,
    FilterByCategoryPage,
    TableOpeningLandingPage,
    ModalGuestsPage,
    LandingPage,
    NotificationUserAlert,
    CardsPage,
    HoursModalPage,
    ExtrasPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    EnterCodePage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage,
    ModalPayForAllPage,
    PageDebtCheckoutPage,
    TermsAndConditions,
    RecommendedItemsComponent,
    PromosBannerComponent,
    EmptyListImgComponent,
    StoresListComponent,
    SkeletonBoxComponent,
    PromoStoresPage,
    SelectLocationPage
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
    newDesignModule
    // CloudModule.forRoot(cloudSettings)
  ],
  bootstrap: [IonicApp],
  entryComponents: [
    SendCodePhonePage,
    MyApp,
    AboutPage,
    ModalOrderPage,
    ModalbookorderPage,
    QrScannerPage,
    NetworkunavailablePage,
    CartPage,
    forgotPasswordPage,
    ResetpasswordPage,
    SelectBookingPage,
    NewsmodalPage,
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
    PrivacyPolicyPage,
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
    ExtrasPage,
    ModalJoinTablePage,
    ModalCancelledPage,
    AddCouponPage,
    EnterCodePage,
    PayMercadoPagoPage,
    PayGeoPayPage,
    GeoPayAddCardPage,
    MercadoPagoAddCardPage,
    ModalPayForAllPage,
    PageDebtCheckoutPage,
    TermsAndConditions,
    RecommendedItemsComponent,
    PromosBannerComponent,
    EmptyListImgComponent,
    StoresListComponent,
    SkeletonBoxComponent,
    PromoStoresPage,
    SelectLocationPage
  ],
  providers: [
    LocationAccuracy,
    StatusBar,
    NativeGeocoder,
    Diagnostic,
    PhotoViewer,
    SplashScreen,
    FirebaseAnalytics,
    Device,
    Network,
    Geolocation,
    SocialSharing,
    MobileAccessibility,
    NewCategoryProvider,
    CategoryProvider,
    Keyboard,
    Market,
    AppRate,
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
    Firebase,
    SettingsProvider,
    ApiStoreProvider,
    LogProvider,
    GeneralProvider,
    InAppBrowser,
    AdminNotificationBadgesProvider,
    FcmProvider,
    SwalProvider,
    SRIntegrationProvider,
    GeoPayProvider,
    MercadoPagoProvider,
    PaymentProvider,
    IntervalsProvider,
    NetworkProvider,
    Facebook,
    GooglePlus,
    NewsProvider,
    AnalyticsProvider,
    ApprateProvider,
    QRScanner,
    LaunchNavigator,
    DeliSoftProvider,
    /* import services */
  ]
})
export class AppModule {
}
