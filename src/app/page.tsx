'use client';

import React, { useEffect, useState } from 'react';
import Hero from '@/components/Hero';
import CategoryShowcase from '@/components/CategoryShowcase';
import ProductCard from '@/components/ProductCard';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Truck, ShieldCheck, CreditCard, Globe, ListChecks } from 'lucide-react';
import { supabase } from '@/lib/supabase';

const featuredProducts = [
  {
    id: '1',
    name: 'Ensemble Lingerie Soie Rose',
    price: 85.00,
    image: 'https://images.unsplash.com/photo-1579344403164-f65582f3c706?q=80&w=1974&auto=format&fit=crop',
    slug: 'ensemble-lingerie-soie-rose',
    category: 'Lingerie Femme',
    isTrending: true,
  },
  {
    id: '2',
    name: 'Escarpins Midnight Black',
    price: 120.50,
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=2080&auto=format&fit=crop',
    slug: 'escarpins-midnight-black',
    category: 'Chaussures',
    isTrending: false,
  },
  {
    id: '3',
    name: 'Top Dentelle Blanc',
    price: 45.00,
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?q=80&w=1974&auto=format&fit=crop',
    slug: 'top-dentelle-blanc',
    category: 'Mode Femme',
    isTrending: true,
  },
  {
    id: '4',
    name: 'Sneakers Urban Grey',
    price: 95.00,
    image: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?q=80&w=1974&auto=format&fit=crop',
    slug: 'sneakers-urban-grey',
    category: 'Chaussures',
    isTrending: false,
  },
];

const features = [
  {
    icon: ListChecks,
    title: 'Catalogue Complet',
    desc: 'Tout notre stock en un clic.',
    link: '/catalog'
  },
  {
    icon: Truck,
    title: 'Livraison Rapide',
    desc: 'Haiti, RD, USA, Canada, Mexique.',
  },
  {
    icon: ShieldCheck,
    title: 'Qualité Premium',
    desc: 'Produits testés et approuvés.',
  },
  {
    icon: CreditCard,
    title: 'Paiement Sécurisé',
    desc: 'Stripe, PayPal, MonCash.',
  },
];

export default function Home() {
  const [cms, setCms] = useState({
    featured_title: 'Les Tendances du Moment',
    wholesale_title: 'Achat en gros & Business',
    wholesale_desc: 'Vous êtes commerçant ou souhaitez distribuer nos produits ? Profitez de nos tarifs wholesale compétitifs et d\'un accompagnement personnalisé.'
  });

  useEffect(() => {
    const fetchCMS = async () => {
      const { data } = await supabase.from('store_settings').select('value').eq('key', 'config').single();
      if (data?.value) {
        setCms({
          featured_title: data.value.featured_title || cms.featured_title,
          wholesale_title: data.value.wholesale_title || cms.wholesale_title,
          wholesale_desc: data.value.wholesale_desc || cms.wholesale_desc,
        });
      }
    };
    fetchCMS();
  }, []);

  return (
    <div className="flex flex-col pt-10">
      <Hero />

      {/* Features Bar */}
      <div className="bg-white py-12 border-y border-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {features.map((feature, idx) => (
              <div key={idx} className="group">
                {feature.link ? (
                  <Link href={feature.link} className="flex flex-col items-center text-center hover:scale-105 transition-transform cursor-pointer">
                    <div className="mb-4 text-primary-dark bg-primary-dark/10 p-4 rounded-2xl group-hover:bg-primary-dark group-hover:text-white transition-colors">
                      <feature.icon className="w-8 h-8" />
                    </div>
                    <h3 className="font-bold text-sm mb-1">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </Link>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <div className="mb-4 text-primary-dark bg-primary-dark/10 p-4 rounded-2xl">
                      <feature.icon className="w-8 h-8" />
                    </div>
                    <h3 className="font-bold text-sm mb-1">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <CategoryShowcase />

      {/* Featured Products */}
      <section className="py-24 bg-[#fafafa]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold tracking-tight mb-2">{cms.featured_title}</h2>
              <p className="text-muted-foreground">Découvrez nos produits les plus populaires.</p>
            </div>
            <Link href="/catalog?filter=trending" className="text-sm font-semibold border-b-2 border-accent pb-1 hover:text-accent transition-colors">
              Tout voir
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Wholesale Banner */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-[3rem] overflow-hidden h-[500px] flex items-center">
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=2070&auto=format&fit=crop')" }}
          />
          <div className="absolute inset-0 bg-black/60" />
          <div className="relative z-10 px-8 md:px-20 max-w-3xl text-white">
            <h2 className="text-5xl md:text-7xl font-black mb-8 tracking-tighter leading-none">{cms.wholesale_title}</h2>
            <p className="text-xl opacity-90 mb-12 leading-relaxed max-w-xl">
              {cms.wholesale_desc}
            </p>
            <Link href="/wholesale" className="inline-flex items-center justify-center px-10 py-5 bg-white text-black font-black uppercase text-sm tracking-widest rounded-full hover:bg-accent hover:text-white transition-all transform hover:scale-105 shadow-2xl">
              Demande Wholesale
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
