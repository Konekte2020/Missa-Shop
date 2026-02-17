'use client';

import React from 'react';

const SimpleContentPage = ({ title, content }: { title: string, content: string }) => {
    return (
        <div className="max-w-4xl mx-auto px-4 py-32">
            <h1 className="text-4xl font-bold mb-8 tracking-tighter">{title}</h1>
            <div className="prose prose-slate max-w-none text-muted-foreground leading-relaxed">
                {content.split('\n').map((line, i) => (
                    <p key={i} className="mb-4">{line}</p>
                ))}
            </div>
        </div>
    );
};

export default SimpleContentPage;
