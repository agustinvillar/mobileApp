import { Component } from '@angular/core';
import { Events, NavController, NavParams } from 'ionic-angular';
import { User } from '../../models/user';
import { EMPTY_LIST_IMG, INTERVAL_ERROR_CONNECTION } from '../../providers/constants';
import { TEXT_EXIT_APP, TEXT_ERROR_SERVER, TITLE_ERROR_SERVER } from '../../providers/messages';
import { UserProvider } from '../../providers/user/user';
import { TableProvider } from '../../providers/table/table';
import { SwalProvider } from '../../providers/swal/swal';
import { StoreProvider } from '../../providers/store/store';
import { LandingPage } from '../landing/landing';
import { TableOpening } from '../../models/tableOpening';
import { TableOpeningLandingPage } from '../tableOpeningLanding/tableOpeningLanding';
import { HomeSelectorPage } from '../homeSelector/homeSelector';
import { CloseTableCheckoutPage } from '../closeTableCheckout/closeTableCheckout';
import { LoadingProvider } from '../../providers/loading/loading';
import { PaymentResultPage } from '../paymentResult/paymentResult';
import { Platform } from 'ionic-angular/platform/platform';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

/**
 * Generated class for the ErrorNetworkPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@Component({
  selector: 'page-error-network',
  templateUrl: 'error-network.html',
})
export class ErrorNetworkPage {
  readonly EMPTY_LIST_IMG = EMPTY_LIST_IMG;
  readonly TITLE_ERROR_SERVER = TITLE_ERROR_SERVER;
  readonly TEXT_ERROR_SERVER = TEXT_ERROR_SERVER;
  readonly TEXT_EXIT_APP = TEXT_EXIT_APP;
  user: User;
  interval: any;

  /**
   * initialize constructor
   * @param platform 
   * @param navCtrl 
   * @param navParams 
   * @param userProvider 
   * @param tableProvider 
   * @param swalProvider 
   * @param storeProvider 
   * @param loadingProvider 
   * @param events 
   */
  constructor(
      public platform: Platform,
      public navCtrl: NavController,
      public navParams: NavParams,
      public userProvider: UserProvider,
      private tableProvider: TableProvider,
      private swalProvider: SwalProvider,
      public storeProvider: StoreProvider,
      public loadingProvider: LoadingProvider,
      public analyticsProvider: AnalyticsProvider,
      public events: Events
  ) {
      /**
       * get current user and redirect 
       */
      new Promise((resolve) => {
          this.interval = setInterval(() => {
              this.userProvider.getCurrent().subscribe(async (user) => {
                  if (user) {
                      this.checkTableOpeningFamily();
                      clearInterval(this.interval);
                  }
                  resolve(true);
              });
          }, INTERVAL_ERROR_CONNECTION);
      });

      this.analyticsProvider.trackPage(Views.ERROR_NETWORK);
  }
  /**
   * Exit App
   */
  exitApp() {
      if(this.platform.is('cordova')){
        this.platform.exitApp();
      }else{
        this.events.publish('user:logout');
      }
  }

  /**
   * Check if table open and set root screen
   */
  checkTableOpeningFamily() {
      this.tableProvider.tableOpeningFamilySubject.subscribe((res) => {
          if (res) {
              let tableFamily = res;
              let openedTable: TableOpening =
                  this.tableProvider.getTableOpeningFromFamily();
              this.storeProvider.getStoreById(tableFamily.storeId).then(
                  async (st) => {
                          let store = st;
                          if (tableFamily && openedTable) {
                              if (tableFamily.pending && !openedTable.paymentId) {
                                  this.tableProvider.stopSubscriptionToTableFamily();
                                  this.navCtrl.setRoot(HomeSelectorPage);
                                  this.swalProvider.cancelCash();
                                  this.loadingProvider.dismiss();
                                  return;
                              } else if (
                                  openedTable.payingForAll &&
                                  !openedTable.closed &&
                                  (!this.navCtrl.getActive() ||
                                      this.navCtrl.getActive().component !== CloseTableCheckoutPage)
                              ) {
                                  this.loadingProvider.present();
                                  this.navCtrl.insertPages(0, [{
                                          page: TableOpeningLandingPage,
                                          params: {
                                              storeId: tableFamily.storeId
                                          },
                                      },
                                      {
                                          page: CloseTableCheckoutPage,
                                          params: {
                                              store: store
                                          }
                                      },
                                  ]);
                              } else if (openedTable.paidByOther && !openedTable.closed) {
                                  await this.loadingProvider.dismiss();
                                  this.navCtrl.setRoot(TableOpeningLandingPage, {
                                      storeId: tableFamily.storeId,
                                  });
                              } else if (
                                  openedTable.cashPaymentConfirmed ||
                                  tableFamily.closed ||
                                  openedTable.closed
                              ) {
                                  if (
                                      !this.navCtrl.getActive() ||
                                      this.navCtrl.getActive().component !== PaymentResultPage
                                  ) {
                                      const consumption =
                                          openedTable &&
                                          (openedTable.discountAmmount > 0 ||
                                              openedTable.totalToPay > 0);
                                      this.events.publish('closeCashSwal');
                                      this.navCtrl.setRoot(PaymentResultPage, {
                                          store: store,
                                          noConsumption: !consumption,
                                          paymentAccepted: true,
                                          cash: openedTable.cashPaymentConfirmed,
                                      });
                                      this.loadingProvider.dismiss();
                                  }
                              } else if (this.tableProvider.getFirstTimeHeard()) {
                                  if (
                                      openedTable.confirmationCash &&
                                      !openedTable.cashPaymentConfirmed &&
                                      (!this.navCtrl.getActive() ||
                                          this.navCtrl.getActive().component !==
                                          CloseTableCheckoutPage)
                                  ) {
                                      this.navCtrl.insertPages(0, [{
                                              page: TableOpeningLandingPage,
                                              params: {
                                                  storeId: tableFamily.storeId
                                              },
                                          },
                                          {
                                              page: CloseTableCheckoutPage,
                                              params: {
                                                  store: store
                                              }
                                          },
                                      ]);
                                  } else {
                                      if (openedTable.isPayingFlow) {
                                          this.tableProvider.transactionIsOnPayPage(
                                              openedTable,
                                              false
                                          );
                                      }
                                      this.navCtrl.setRoot(TableOpeningLandingPage, {
                                          storeId: tableFamily.storeId,
                                      });
                                  }
                              }
                              this.tableProvider.setFirsTimeHeard(false);
                          }
                      },
                      (err) => {
                          this.swalProvider.showInfo(err, 'error');
                      }
              );
          }
      });
      if (
          this.user &&
          this.user.currentFamilyOpened &&
          this.user.currentFamilyOpened != ''
      ) {
          this.tableProvider.InitializeSubscriptionToTableOpeningFamily(
              this.user.currentFamilyOpened
          );
      } else {
          this.tableProvider.stopSubscriptionToTableFamily();
          this.navCtrl.setRoot(LandingPage);
      }
  }
}