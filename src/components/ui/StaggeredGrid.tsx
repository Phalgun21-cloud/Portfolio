'use client'
import React, { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import imagesLoaded from 'imagesloaded'
import { cn } from '@/lib/utils'
import { FaGithub, FaSlack, FaTwitter, FaReact, FaNodeJs, FaPython, FaAws, FaDocker, FaHtml5, FaCss3Alt, FaFigma } from 'react-icons/fa'
import { SiTypescript, SiNextdotjs, SiTailwindcss, SiPostgresql, SiMongodb, SiRedis, SiVercel, SiDjango } from 'react-icons/si'

gsap.registerPlugin(ScrollTrigger)

export interface BentoItem {
    id: number | string
    title: string
    subtitle: string
    description: string
    icon: React.ReactNode
    content?: React.ReactNode
    image?: string
}

export interface StaggeredGridProps {
    images: string[]
    bentoItems: BentoItem[]
    centerText?: string
    credits?: {
        madeBy: { text: string; href: string }
        moreDemos: { text: string; href: string }
    }
    className?: string
    showFooter?: boolean
    scroller?: string | Element | Window | null
}

export function StaggeredGrid({
    images,
    bentoItems,
    centerText = "Halcyon",
    credits = {
        madeBy: { text: "@codrops", href: "https://x.com/codrops" },
        moreDemos: { text: "More demos", href: "https://tympanus.net/codrops/demos" }
    },
    className,
    showFooter = true,
    scroller
}: StaggeredGridProps) {
    const [isLoaded, setIsLoaded] = useState(false)
    const gridFullRef = useRef<HTMLDivElement>(null)
    const textRef = useRef<HTMLDivElement>(null)

    // Bento Grid State
    const [activeBento, setActiveBento] = useState<number>(0);

    const splitText = (text: string) => {
        return text.split('').map((char, i) => (
            <span key={i} className="char inline-block" style={{ willChange: 'transform' }}>{char === ' ' ? '\u00A0' : char}</span>
        ))
    }

    const containerRef = useRef<HTMLDivElement>(null)

    useGSAP(() => {
        if (!isLoaded) return

        // Animate Text Element
        if (textRef.current) {
            const chars = textRef.current.querySelectorAll('.char')
            gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    scroller: scroller || undefined,
                    start: 'top bottom',
                    end: 'center center',
                    scrub: 1,
                }
            })
                .from(chars, {
                    ease: 'sine.out',
                    yPercent: 300,
                    autoAlpha: 0,
                    stagger: {
                        each: 0.05,
                        from: 'center'
                    }
                })
        }

        // Animate Full Grid
        if (gridFullRef.current) {
            const gridFullItems = gridFullRef.current.querySelectorAll('.grid__item')
            
            // Group items by their visual column using offsetLeft
            const colMap = new Map<number, Element[]>();
            gridFullItems.forEach((item: Element) => {
                const left = (item as HTMLElement).offsetLeft;
                if (!colMap.has(left)) {
                    colMap.set(left, []);
                }
                colMap.get(left)!.push(item);
            });
            
            // Sort columns from left to right
            const sortedLefts = Array.from(colMap.keys()).sort((a, b) => a - b);
            const columns = sortedLefts.map(left => colMap.get(left)!);
            
            const numColumns = columns.length;
            const middleColumnIndex = Math.floor(numColumns / 2);

            columns.forEach((columnItems, columnIndex) => {
                const delayFactor = Math.abs(columnIndex - middleColumnIndex) * 0.2

                gsap.timeline({
                    scrollTrigger: {
                        trigger: containerRef.current,
                        scroller: scroller || undefined,
                        start: 'top bottom',
                        end: 'center center',
                        scrub: 1.5,
                    }
                })
                    .from(columnItems, {
                        yPercent: 450,
                        autoAlpha: 0,
                        scale: 0.8,
                        delay: delayFactor,
                        ease: 'back.out(1.5)',
                        duration: 1.2
                    })
                    .from(columnItems.map(item => item.querySelector('.grid__item-img')), {
                        transformOrigin: '50% 0%',
                        ease: 'back.out(1.5)',
                        duration: 1.2
                    }, 0)
            })
        }
    }, { dependencies: [isLoaded, scroller], scope: containerRef })

    useEffect(() => {
        const handleLoad = () => {
            document.body.classList.remove('loading')
            setIsLoaded(true)
        }

        // Wait for background images to load
        // Note: we target both regular images and bento images if possible
        const imgLoad = imagesLoaded(document.querySelectorAll('.grid__item-img'), { background: true }, handleLoad)

        // Fallback in case imagesLoaded doesn't trigger
        const timeout = setTimeout(handleLoad, 1000)

        return () => {
            clearTimeout(timeout)
        }
    }, [])

    // Prepare grid items: fill up to the end of Row 3 (21 slots)
    // This perfectly balances the 3rd row with 2 cards on each side of the bento container.
    const mixedGridItems: (string | 'BENTO_GROUP')[] = Array.from({ length: 21 }, (_, i) => images[i % images.length]);

    // Replace the slot where we want the bento group
    // Position at index 16 = Row 3 (middle row), spanning columns 3-5 (center)
    mixedGridItems[16] = 'BENTO_GROUP';

    const getIconByLabel = (label: string) => {
        switch(label.toLowerCase()) {
            case 'react': return <FaReact className="w-8 h-8 text-[#61DAFB] transition-all duration-300 group-hover:scale-110" />;
            case 'next.js': return <SiNextdotjs className="w-8 h-8 text-black dark:text-white transition-all duration-300 group-hover:scale-110" />;
            case 'typescript': return <SiTypescript className="w-8 h-8 text-[#3178C6] transition-all duration-300 group-hover:scale-110" />;
            case 'tailwind': return <SiTailwindcss className="w-8 h-8 text-[#06B6D4] transition-all duration-300 group-hover:scale-110" />;
            case 'nodejs': return <FaNodeJs className="w-8 h-8 text-[#339933] transition-all duration-300 group-hover:scale-110" />;
            case 'python': return <FaPython className="w-8 h-8 text-[#3776AB] transition-all duration-300 group-hover:scale-110" />;
            case 'django': return <SiDjango className="w-8 h-8 text-[#092E20] dark:text-[#092E20] transition-all duration-300 group-hover:scale-110" />;
            case 'postgresql': return <SiPostgresql className="w-8 h-8 text-[#4169E1] transition-all duration-300 group-hover:scale-110" />;
            case 'mongodb': return <SiMongodb className="w-8 h-8 text-[#47A248] transition-all duration-300 group-hover:scale-110" />;
            case 'redis': return <SiRedis className="w-8 h-8 text-[#DC382D] transition-all duration-300 group-hover:scale-110" />;
            case 'docker': return <FaDocker className="w-8 h-8 text-[#2496ED] transition-all duration-300 group-hover:scale-110" />;
            case 'aws': return <FaAws className="w-8 h-8 text-[#FF9900] transition-all duration-300 group-hover:scale-110" />;
            case 'vercel': return <SiVercel className="w-8 h-8 text-black dark:text-white transition-all duration-300 group-hover:scale-110" />;
            case 'html5': return <FaHtml5 className="w-8 h-8 text-[#E34F26] transition-all duration-300 group-hover:scale-110" />;
            case 'css3': return <FaCss3Alt className="w-8 h-8 text-[#1572B6] transition-all duration-300 group-hover:scale-110" />;
            case 'figma': return <FaFigma className="w-8 h-8 text-[#F24E1E] transition-all duration-300 group-hover:scale-110" />;
            default: return <FaGithub className="w-8 h-8 text-zinc-400 transition-all duration-300 group-hover:text-white group-hover:scale-110" />;
        }
    }

    return (
        <div
            ref={containerRef}
            className={cn("relative overflow-hidden w-full", className)}
            style={{
                '--grid-item-translate': '0px',
            } as React.CSSProperties}
        >
            <section className="flex justify-center items-center w-full relative mt-0 px-4">
                <div ref={textRef} className="flex flex-wrap justify-center text-center text-[clamp(1.5rem,5vw,4rem)] font-mono font-black italic tracking-[0.2em] text-cyan-400 drop-shadow-[0_0_10px_rgba(34,211,238,0.4)] leading-tight uppercase">
                    {splitText(centerText)}
                </div>
            </section>

            <section className="grid place-items-center w-full relative z-10">
                <div ref={gridFullRef} className="grid--full relative w-full mt-12 mb-4 max-w-4xl mx-auto p-2 md:p-4 grid gap-2 md:gap-3 grid-cols-3 md:grid-cols-7 grid-rows-[auto] md:grid-rows-[repeat(4,minmax(0,1fr))]">
                    <div className="grid-overlay absolute inset-0 z-[15] pointer-events-none opacity-0 bg-white/80 dark:bg-black/80 rounded-lg transition-opacity duration-500" />
                    {mixedGridItems.map((item, i) => {
                        if (item === 'BENTO_GROUP') {
                            if (!bentoItems || bentoItems.length === 0) return null;

                            return (
                                <div key="bento-group" className="grid__item bento-container col-span-3 row-span-1 md:row-span-2 relative z-20 flex flex-col md:flex-row items-stretch justify-center gap-2 h-full w-full will-change-transform mt-8 md:mt-0">
                                    {bentoItems.map((bentoItem, index) => {
                                        const isActive = activeBento === index;
                                        return (
                                            <div
                                                key={bentoItem.id}
                                                className={cn(
                                                    "relative cursor-pointer overflow-hidden rounded-2xl transition-all duration-700 ease-[cubic-bezier(0.25,1,0.5,1)] flex-shrink-0 group flex",
                                                    isActive
                                                        ? "bg-zinc-900/40 shadow-2xl backdrop-blur-md border border-white/10 md:flex-[3] w-full md:w-auto h-auto min-h-[220px]"
                                                        : "bg-zinc-950/50 backdrop-blur-sm border border-transparent md:flex-[1] w-full md:w-auto h-[90px] md:h-auto hover:bg-zinc-900/20"
                                                )}
                                                onMouseEnter={() => setActiveBento(index)}
                                                onClick={() => setActiveBento(index)}
                                            >
                                                {/* Border Overlay */}
                                                <div className={cn(
                                                    "absolute inset-0 rounded-2xl border z-50 pointer-events-none transition-colors duration-700",
                                                    isActive
                                                        ? "border-soft-blue/30"
                                                        : "border-zinc-800/50 group-hover:border-zinc-700"
                                                )} />

                                                {/* Active State Content */}
                                                <div className={cn(
                                                    "absolute inset-0 flex flex-col p-6 transition-all duration-500 ease-in-out",
                                                    isActive ? "opacity-100 translate-y-0 delay-150" : "opacity-0 translate-y-8 pointer-events-none"
                                                )} style={{ minWidth: '280px' }}>
                                                    <div className="flex items-center justify-between mb-4">
                                                        <h3 className="text-xl font-bold text-white drop-shadow-md leading-none tracking-tight font-heading">{bentoItem.title}</h3>
                                                        <div className="text-soft-blue drop-shadow-md">
                                                            {bentoItem.icon}
                                                        </div>
                                                    </div>
                                                    <p className="text-sm text-zinc-300 font-sans line-clamp-3">{bentoItem.description}</p>
                                                    {bentoItem.content && (
                                                        <div className="mt-4 flex-1">
                                                            {bentoItem.content}
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Inactive State */}
                                                <div className={cn(
                                                    "absolute inset-0 flex md:flex-col items-center justify-center gap-3 transition-all duration-500 ease-in-out p-4",
                                                    isActive ? "opacity-0 scale-75 pointer-events-none" : "opacity-100 scale-100 delay-150"
                                                )}>
                                                    <div className={cn(
                                                        "transition-colors duration-300",
                                                        isActive ? "text-soft-blue" : "text-zinc-500 group-hover:text-zinc-300"
                                                    )}>
                                                        {bentoItem.icon}
                                                    </div>
                                                    <span className="text-[13px] font-semibold text-zinc-400 group-hover:text-zinc-200 transition-colors uppercase tracking-[0.2em] hidden md:block" style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>{bentoItem.title}</span>
                                                    <span className="text-[13px] font-semibold text-zinc-400 group-hover:text-zinc-200 transition-colors uppercase tracking-[0.2em] md:hidden">{bentoItem.title}</span>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )
                        }

                        if (i === 17 || i === 18) return null;

                        if (typeof item === 'string') {
                            return (
                                <figure key={`img-${i}`} className="grid__item m-0 relative z-10 [perspective:800px] will-change-[transform,opacity] group cursor-pointer aspect-square">
                                    <div className="grid__item-img w-full h-full [backface-visibility:hidden] will-change-transform rounded-2xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.15)] border border-white/10 bg-gradient-to-br from-white/[0.08] to-transparent backdrop-blur-md flex items-center justify-center transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)] group-hover:scale-[1.08] group-hover:shadow-[0_0_30px_rgba(34,211,238,0.25)] group-hover:border-cyan-400/40 group-hover:bg-gradient-to-br group-hover:from-cyan-500/15 group-hover:to-transparent">
                                        
                                        {/* Inner Glow */}
                                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.15),transparent_70%)] pointer-events-none" />

                                        {/* Content Container */}
                                        <div className="relative z-10 flex flex-col items-center justify-center gap-3">
                                            {/* Icon */}
                                            {getIconByLabel(item)}

                                            {/* Text Reveal */}
                                            <div className="text-center opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300 delay-75 absolute -bottom-8 bg-black/80 px-2 py-1 rounded text-[10px] font-medium text-white whitespace-nowrap pointer-events-none">
                                                {item}
                                            </div>
                                        </div>
                                    </div>
                                </figure>
                            )
                        }
                        return null;
                    })}
                </div>
            </section>
        </div>
    )
}

export default StaggeredGrid
