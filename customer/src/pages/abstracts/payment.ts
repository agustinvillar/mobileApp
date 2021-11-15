import { LoadingProvider } from '../../providers/loading/loading';
import { ViewController, NavParams } from 'ionic-angular';
import { Store } from '../../models/store';

export abstract class PayPage {

    protected amount: number;
    protected store: Store;
    protected type: number;
    protected service: number;
    protected entityId: string;
    protected discountAmount: number;
    protected offerCuponIds: string[] = [];

    constructor(protected loadingProvider: LoadingProvider, protected viewCtrl: ViewController, protected navParams: NavParams) {
        this.amount = this.navParams.get('amount');
        this.type = this.navParams.get('type');
        this.store = this.navParams.get('store');
        this.entityId = this.navParams.get('entityId');
        this.service = this.navParams.get('service') || 0;
        this.discountAmount = this.navParams.get('discountAmount') || 0;

        const offerCupons = this.navParams.get('offerCupons');
        if (offerCupons) {
            offerCupons.forEach(coupon => {
                if (coupon)
                    this.offerCuponIds.push(coupon.id);
            });
        }
    }

    abstract checkout();

    protected async approved(paymentId) {
        await this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: true, PaymentId: paymentId });
    }

    protected async rejected(message) {
        await this.loadingProvider.dismiss();
        this.viewCtrl.dismiss({ Payment: false, message: message });
    }
}