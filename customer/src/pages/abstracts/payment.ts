import { LoadingProvider } from '../../providers/loading/loading';
import { ViewController, NavParams } from 'ionic-angular';
import { Store } from '../../models/store';

export abstract class PayPage {

    protected amount: number;
    protected store: Store;
    protected type: number;
    protected service: number;
    protected entityId: string;

    constructor(protected loadingProvider: LoadingProvider, protected viewCtrl: ViewController, protected navParams: NavParams) {
        this.amount = this.navParams.get('amount');
        this.type = this.navParams.get('type');
        this.store = this.navParams.get('store');
        this.service = this.navParams.get('service');
        this.entityId = this.navParams.get('entityId');
        this.service = this.service ? this.service : 0;
    }

    abstract checkout();

    protected approved(paymentId) {
        this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: true, PaymentId: paymentId });
    }

    protected rejected() {
        this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: false });
    }
}