export class User {
  id?: string;
  email: string;
  name: string;
  photoUrl: string;
  firstLogin?: boolean;
  hasTableOpened?: boolean;
  favorites?: Array<string>;
  lat?: number;
  long?: number;
  constructor() {
  }
}
