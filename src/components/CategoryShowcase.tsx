'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';

const categories = [
    {
        name: 'Lingerie Femme',
        href: '/catalog?category=lingerie-femme',
        image: 'https://images.unsplash.com/photo-1579344403164-f65582f3c706?q=80&w=1974&auto=format&fit=crop',
        size: 'large',
    },
    {
        name: 'Lingerie Homme',
        href: '/catalog?category=lingerie-homme',
        image: 'https://images.unsplash.com/photo-1591195853828-11db59a44f6b?q=80&w=2070&auto=format&fit=crop',
        size: 'small',
    },
    {
        name: 'Collection Enfants',
        href: '/catalog?category=enfants',
        image: 'https://images.unsplash.com/photo-1519702777735-711e99131a95?q=80&w=2070&auto=format&fit=crop',
        size: 'small',
    },
    {
        name: 'Chaussures',
        href: '/catalog?category=chaussures',
        image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=2012&auto=format&fit=crop',
        size: 'wide',
    },
];

const CategoryShowcase = () => {
    return (
        <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-end mb-12">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight mb-2">Parcourir par catégorie</h2>
                    <p className="text-muted-foreground">Trouvez exactement ce que vous cherchez.</p>
                </div>
                <Link href="/catalog" className="text-sm font-semibold border-b-2 border-primary pb-1 hover:text-primary transition-colors">
                    Voir tout le catalogue
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 h-[800px] md:h-[600px]">
                {categories.map((cat, idx) => (
                    <motion.div
                        key={cat.name}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                        className={cn(
                            'relative rounded-3xl overflow-hidden group cursor-pointer',
                            cat.size === 'large' ? 'md:col-span-2 md:row-span-2' : '',
                            cat.size === 'wide' ? 'md:col-span-2' : ''
                        )}
                    >
                        <Link href={cat.href}>
                            <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                                style={{ backgroundImage: `url(${cat.image})` }}
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors duration-300" />
                            <div className="absolute bottom-6 left-6 right-6 flex justify-between items-end">
                                <div className="text-white">
                                    <h3 className="text-xl font-bold">{cat.name}</h3>
                                    <span className="text-sm opacity-80 group-hover:opacity-100 transition-opacity">Découvrir</span>
                                </div>
                            </div>
                        </Link>
                    </motion.div>
                ))}
            </div>
        </section>
    );
};

// Simple CN helper for this component until it's properly imported
function cn(...classes: string[]) {
    return classes.filter(Boolean).join(' ');
}

export default CategoryShowcase;
