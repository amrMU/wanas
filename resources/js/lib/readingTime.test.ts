import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import ReadingTimePicker, {
    formatReadingTime,
} from '@/pages/components/ReadingTimePicker';

it.each([
    ['00:00', '١٢:٠٠ صباحًا'],
    ['07:05', '٧:٠٥ صباحًا'],
    ['12:35', '١٢:٣٥ مساءً'],
    ['23:59', '١١:٥٩ مساءً'],
])('shows %s as an unambiguous Arabic twelve-hour time', (time, expected) => {
    expect(formatReadingTime(time)).toBe(expected);
});

it('offers labelled time choices and preserves a non-preset minute', () => {
    const html = renderToStaticMarkup(
        createElement(ReadingTimePicker, {
            value: '23:59',
            onChange: () => {},
        }),
    );
    expect(html).toContain('aria-label="الساعة"');
    expect(html).toContain('aria-label="الدقيقة"');
    expect(html).toContain('value="59" selected=""');
    expect(html).toContain('بداية اليوم');
    expect(html).not.toContain('type="time"');
});
