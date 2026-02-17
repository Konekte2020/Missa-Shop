'use client';

import { useState, useEffect } from 'react';

type CountryConfig = {
    code: string;
    name: string;
    currency: string;
    symbol: string;
    flag: string;
    paymentPriority: string[];
};

const countryConfigs: Record<string, CountryConfig> = {
    HT: { code: 'HT', name: 'Haïti', currency: 'HTG', symbol: 'HTG', flag: '🇭🇹', paymentPriority: ['moncash', 'card', 'paypal'] },
    DR: { code: 'DR', name: 'Rép. Dominicaine', currency: 'DOP', symbol: 'RD$', flag: '🇩🇴', paymentPriority: ['card', 'paypal'] },
    CA: { code: 'CA', name: 'Canada', currency: 'CAD', symbol: 'C$', flag: '🇨🇦', paymentPriority: ['card', 'paypal'] },
    US: { code: 'US', name: 'États-Unis', currency: 'USD', symbol: '$', flag: '🇺🇸', paymentPriority: ['card', 'paypal'] },
    MX: { code: 'MX', name: 'Mexique', currency: 'MXN', symbol: '$', flag: '🇲🇽', paymentPriority: ['card', 'paypal'] },
};

export function useIntl() {
    const [country, setCountry] = useState<CountryConfig>(countryConfigs['US']); // Default to US or detect
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // In a real app, use a service like ipapi.co or cloudflare headers
        const detectCountry = async () => {
            try {
                // Mocking detection: check localStorage first
                const saved = localStorage.getItem('missa_detected_country');
                if (saved && countryConfigs[saved]) {
                    setCountry(countryConfigs[saved]);
                } else {
                    // Default to HT for demonstration if we want to show MonCash priority
                    setCountry(countryConfigs['HT']);
                }
            } catch (e) {
                console.error('Country detection failed', e);
            } finally {
                setLoading(false);
            }
        };

        detectCountry();
    }, []);

    const formatPriceIntl = (amountInUSD: number) => {
        // In a real app, use an exchange rate API
        // For now, simple mock multipliers
        const rates: Record<string, number> = { HTG: 130, DOP: 58, CAD: 1.35, USD: 1, MXN: 17 };
        const multiplier = rates[country.currency] || 1;
        const converted = amountInUSD * multiplier;

        return new Intl.NumberFormat(country.code === 'HT' ? 'fr-HT' : 'en-US', {
            style: 'currency',
            currency: country.currency,
        }).format(converted);
    };

    return { country, formatPriceIntl, loading, setCountry: (code: string) => setCountry(countryConfigs[code]) };
}
