import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'trimStringPipe',
})
@Injectable()
export class TrimStringPipe implements PipeTransform {

  transform(text: string, limit: number): string {
    if (text) {
      return text.length > limit ? text.slice(0, limit).trim() + ' ...' : text;
    }
  }
}
