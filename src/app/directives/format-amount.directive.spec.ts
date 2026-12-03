/**
 * Copyright since 2025 Mifos Initiative
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at http://mozilla.org/MPL/2.0/.
 */

import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { FormatAmountDirective } from './format-amount.directive';

import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';

@Component({
  standalone: true,
  imports: [
    FormatAmountDirective,
    ReactiveFormsModule
  ],
  template: `
    <input
      data-testid="currency-input"
      [mifosxFormatAmount]="formatConfig"
      [formControl]="amountControl"
      [sufix]="suffix"
    />
    <input data-testid="empty-config-input" [mifosxFormatAmount]="''" />
  `
})
class FormatAmountHostComponent {
  formatConfig = 'USD:$:1.2-2';
  suffix = '';
  amountControl = new FormControl<number | null>(1234.5);
}

describe('FormatAmountDirective', () => {
  let fixture: ComponentFixture<FormatAmountHostComponent>;
  let component: FormatAmountHostComponent;
  let currencyInput: HTMLInputElement;
  let emptyConfigInput: HTMLInputElement;

  beforeEach(async () => {
    jest.useFakeTimers();

    await TestBed.configureTestingModule({
      imports: [FormatAmountHostComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FormatAmountHostComponent);
    component = fixture.componentInstance;
    currencyInput = fixture.nativeElement.querySelector('[data-testid="currency-input"]');
    emptyConfigInput = fixture.nativeElement.querySelector('[data-testid="empty-config-input"]');
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('formats initial form control value on init', () => {
    fixture.detectChanges();
    jest.runAllTimers();

    expect(currencyInput.value).toBe('$1,234.50');
  });

  it('does not throw when mifosxFormatAmount receives an empty string', () => {
    expect(() => {
      fixture.detectChanges();
      jest.runAllTimers();
    }).not.toThrow();

    expect(emptyConfigInput.value).toBe('');
  });

  it('restores raw control value on focus and formats on blur', () => {
    fixture.detectChanges();
    jest.runAllTimers();

    currencyInput.dispatchEvent(new Event('focus'));
    expect(currencyInput.value).toBe('1234.5');

    currencyInput.value = '2500';
    currencyInput.dispatchEvent(new Event('blur'));
    expect(currencyInput.value).toBe('$2,500.00');
  });

  it('clears input on focus when control value is null instead of displaying "null"', () => {
    component.amountControl.setValue(null);
    fixture.detectChanges();
    jest.runAllTimers();

    currencyInput.dispatchEvent(new Event('focus'));
    expect(currencyInput.value).toBe('');
  });

  it('returns empty string on blur when input is empty even if suffix is configured', () => {
    component.suffix = ' USD';
    component.amountControl.setValue(null);
    fixture.detectChanges();
    jest.runAllTimers();

    currencyInput.value = '';
    currencyInput.dispatchEvent(new Event('blur'));
    expect(currencyInput.value).toBe('');
  });

  it('appends suffix when formatting a valid numeric value', () => {
    component.suffix = ' USD';
    fixture.detectChanges();
    jest.runAllTimers();

    expect(currencyInput.value).toBe('$1,234.50 USD');
  });

  it('does not throw when input value is non-numeric on blur', () => {
    fixture.detectChanges();
    jest.runAllTimers();

    currencyInput.value = 'invalid-number';
    expect(() => currencyInput.dispatchEvent(new Event('blur'))).not.toThrow();
    expect(currencyInput.value).toBe('invalid-number');
  });
});
