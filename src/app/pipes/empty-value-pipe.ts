import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'emptyValue',
})
export class EmptyValuePipe implements PipeTransform {
  transform(value: string | null | undefined, fallback = '—'): string {
    if (value == null || value.trim() === '') {
      return fallback;
    }
    return value;
  }
}
