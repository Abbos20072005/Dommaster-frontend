'use client';
import * as React from 'react';
import * as RPNInput from 'react-phone-number-input';

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

type Props = Omit<React.ComponentProps<typeof Input>, 'onChange' | 'value'> &
  Omit<RPNInput.Props<typeof RPNInput.default>, 'onChange'> & {
    onChange?: (value: RPNInput.Value) => void;
  };

const PhoneInput = ({ className, onChange, onFocus, ...props }: Props) => {
  return (
    <>
      {/* a dialog selects the text of its first field, which left «+998» highlighted */}
      {/* @ts-expect-error react-phone-number-input props are not assignable to the merged Props */}
      <RPNInput.default
        limitMaxLength
        className={cn('flex', className)}
        countries={['UZ']}
        countrySelectComponent={() => null}
        inputComponent={Input}
        onChange={(value) => onChange?.(value as RPNInput.Value)}
        onFocus={(event: React.FocusEvent<HTMLInputElement>) => {
          const input = event.target;
          setTimeout(() => {
            const end = input.value.length;
            if (input.selectionStart === 0 && input.selectionEnd === end)
              input.setSelectionRange(end, end);
          });
          onFocus?.(event);
        }}
        {...props}
      />
    </>
  );
};
PhoneInput.displayName = 'PhoneInput';

export { PhoneInput };
