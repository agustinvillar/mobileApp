import { ViewController } from "ionic-angular";
import { Card } from '../../models/card';
import { LoadingProvider } from './../../providers/loading/loading';

export abstract class AddCardPage {

    constructor(protected viewCtrl: ViewController, protected loading: LoadingProvider) { }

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
            this.loading.dismiss();
            this.viewCtrl.dismiss();
        });
    }

}