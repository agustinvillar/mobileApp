import { Store } from '../../models/store';
import { Card } from './../../models/card';

export interface IPaymentProvider {

    getCards(store? : Store): Promise<Card[]>;
    deleteCard(card : Card, store? : Store) : Promise<Card[]>
    
}