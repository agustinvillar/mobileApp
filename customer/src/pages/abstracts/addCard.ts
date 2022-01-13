import { LoadingProvider } from './../../providers/loading/loading';
import { ViewController } from "ionic-angular";
import { Card } from '../../models/card';
import { AnalyticsProvider } from '../../providers/analytics/analytics';
import { LogEvents } from '../../providers/enums';

export abstract class AddCardPage {

    constructor(protected viewCtrl: ViewController, protected loading: LoadingProvider,
        protected analyticsProvider: AnalyticsProvider) { }

    abstract getCards(): Promise<Card[]>;

    dispose() {
        this.loading.dismiss();
        this.viewCtrl.dismiss();
    }

    finish() {
        this.getCards().then(cards => {
            this.loading.dismiss();
            this.viewCtrl.dismiss({ cards: cards });
        }).catch(e => {
            this.analyticsProvider.logEvent(LogEvents.ERROR_GET_CARDS);
            this.loading.dismiss();
            this.viewCtrl.dismiss();
        });
    }

}