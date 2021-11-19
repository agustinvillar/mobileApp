
import { Injectable } from '@angular/core';

@Injectable()

export class CreditCardProvider {
  /**
   * get image card type
   * @param type 
   * @returns 
   */
  getIconCard(type: string) {

      let image = 'unknown.svg';

      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('mastercard')) {
          image = 'mastercard.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('master')) {
          image = 'mastercard.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('visa')) {
          image = 'visa.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('american')) {
          image = 'american.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('cabal')) {
          image = 'cabal.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('oca')) {
          image = 'oca.svg';
      }
      if (type.toLocaleLowerCase().replace(/\s+/g, '').includes('diners')) {
          image = 'diners.svg';
      }
      
      return `assets/img/cards/${image}`;
  }
}