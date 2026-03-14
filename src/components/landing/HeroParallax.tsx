"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Link } from "@/i18n/navigation";

type Props = {
  tagline: string;
  heroTitle: string;
  heroSubtitle: string;
  planCta: string;
  exploreCta: string;
};

export function HeroParallax({ tagline, heroTitle, heroSubtitle, planCta, exploreCta }: Props) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
      const y = (e.clientY - rect.top - rect.height / 2) / rect.height;
      setMouse({ x: x * 12, y: y * 12 });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    const section = sectionRef.current;
    section?.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      section?.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const parallaxOffset = Math.min(scrollY * 0.3, 150);

  return (
    <section
      ref={sectionRef}
      className="relative min-h-[100vh] overflow-hidden"
    >
      <div className="absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-[-5%] transition-transform duration-300 ease-out"
          style={{
            transform: `translate(${mouse.x}px, ${mouse.y}px) scale(1.08)`,
          }}
        >
          <Image
            src="https://images.unsplash.com/photo-1634198030698-1506f52140c6?w=1920&q=95"
            alt=""
            fill
            className="object-cover"
            priority
            quality={95}
            sizes="100vw"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 pattern-geometric opacity-40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_0%,rgba(212,168,83,0.15),transparent)]" />
        <div className="absolute inset-0 glass-shine" />
      </div>

      <div
        ref={contentRef}
        className="relative mx-auto flex min-h-[100vh] max-w-7xl flex-col items-center justify-center px-6 py-32 text-center"
        style={{ transform: `translateY(${parallaxOffset * 0.2}px)` }}
      >
        <p
          className={`mb-6 font-outfit text-sm font-bold uppercase tracking-[0.4em] text-oman-gold transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          style={{ textShadow: "0 0 20px rgba(212,168,83,0.5)" }}
        >
          {tagline}
        </p>
        <h1
          className={`font-playfair text-5xl font-extrabold tracking-tight text-gradient-hero transition-all duration-700 delay-100 ${
            isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-8 scale-95"
          } md:text-7xl lg:text-8xl`}
          style={{
            textShadow: "0 4px 30px rgba(0,0,0,0.3), 0 0 40px rgba(212,168,83,0.2)",
          }}
        >
          {heroTitle}
        </h1>
        <p
          className={`mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-white/95 transition-all duration-700 delay-200 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
          style={{ textShadow: "0 2px 12px rgba(0,0,0,0.4)" }}
        >
          {heroSubtitle}
        </p>
        <div
          className={`mt-14 flex flex-wrap justify-center gap-5 transition-all duration-700 delay-300 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <Link
            href="/planner"
            className="group cartoon-btn rounded-[2rem] bg-white px-10 py-4 font-bold text-oman-teal shadow-glow-teal transition-all duration-300 hover:scale-110 hover:shadow-glow-teal active:scale-95"
          >
            {planCta}
            <span className="ml-2 inline-block transition-transform duration-300 group-hover:translate-x-2 group-hover:scale-110">
              →
            </span>
          </Link>
          <Link
            href="/destinations"
            className="group cartoon-btn rounded-[2rem] border-2 border-white/90 bg-white/20 px-10 py-4 font-bold text-white backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-white/40 hover:border-white active:scale-95"
          >
            {exploreCta}
          </Link>
        </div>
        <div
          className={`absolute bottom-10 left-1/2 -translate-x-1/2 transition-opacity duration-500 delay-500 ${
            isVisible ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="animate-bounce-slow flex flex-col items-center gap-1">
            <span className="block h-12 w-7 rounded-full border-[3px] border-white/70 shadow-glow" />
            <span className="text-xs font-medium text-white/80">Scroll</span>
          </div>
        </div>
      </div>
    </section>
  );
}
