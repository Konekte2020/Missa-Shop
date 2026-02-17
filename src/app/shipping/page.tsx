'use client';

import React, { useEffect, useState } from 'react';
import SimpleContentPage from '@/components/SimpleContentPage';
import { supabase } from '@/lib/supabase';

export default function ShippingPage() {
    const [content, setContent] = useState('');

    useEffect(() => {
        const fetchConfig = async () => {
            const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
            if (data?.value?.shipping_policy) {
                setContent(data.value.shipping_policy);
            } else {
                setContent(`Nous livrons dans plusieurs zones géographiques avec des délais optimisés.

Haïti : Livraison sous 24h-48h à Port-au-Prince et principales villes.
République Dominicaine : Livraison sous 3-5 jours ouvrés.
États-Unis / Canada : Livraison internationale sous 5-10 jours ouvrés.
Mexique : Livraison sous 7-12 jours ouvrés.`);
            }
        };
        fetchConfig();
    }, []);

    return (
        <SimpleContentPage
            title="Livraison & Retours"
            content={content}
        />
    );
}
