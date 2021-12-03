import { Component } from '@angular/core';
import { IonicPage, NavController, NavParams } from 'ionic-angular';
import { UserCreditsProvider } from '../../providers/userCredits/userCredits';
import { LoadingProvider } from './../../providers/loading/loading';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import { CreditsDetail } from '../../models/CreditsDetail';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { Views } from '../../providers/enums';

/**
 * Generated class for the CreditPage page.
 *
 * See https://ionicframework.com/docs/components/#navigation for more info on
 * Ionic pages and navigation.
 */

@IonicPage()
@Component({
  selector: 'page-credit',
  templateUrl: 'credit.html',
})
export class CreditPage {

  /**
   * declare user credits
   */
  public details: CreditsDetail[] = [];

  /**
   * declare user
   */
  public user: User;

  /**
   * declate total credit
   */

  public total: number = 0;
  /**
   * declare loader
   */
  public loader: Boolean = false;


  constructor(
    public navCtrl: NavController,
    public creditProvider: UserCreditsProvider,
    private loadingProvider: LoadingProvider,
    public navParams: NavParams,
    public userProvider: UserProvider,
    public analyticsProvider: AnalyticsProvider
  ) {
    
  }

  ionViewDidLoad() {
    this.getUserCredits();
    this.analyticsProvider.trackPage(Views.CREDIT);
  }

  /**
   * Get total available and history of credits used
   */
  async getUserCredits() {
    this.loadingProvider.present();
    this.total = await this.creditProvider.getTotal();
    this.details = await this.creditProvider.getDetail();
    this.loader = true;
    this.loadingProvider.dismiss();
  }

}
