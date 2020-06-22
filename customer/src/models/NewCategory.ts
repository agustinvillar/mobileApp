export class NewCategory {
  id?: string;
  name: string;
  photo?: string;
  storesWithCat?: Array<string>;
  fileName: string;
  loaded?: boolean;

  constructor() {
  }
}
