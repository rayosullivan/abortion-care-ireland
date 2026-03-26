import { useState } from "react";
import { Search, Instagram, Twitter, Youtube } from "lucide-react";

const NAV_ITEMS = ["Fashion", "Beauty", "Wellness", "Living", "Travel", "Culture"];

const HERO = {
  category: "FASHION",
  headline: "The Spring Edit: Everything You Need for a Fresh Season Wardrobe",
  sub: "From soft tailoring to effortless linen, we've rounded up the pieces worth investing in right now.",
  image: "/images/lookbook/hero_spring.jpg",
  date: "March 2026",
};

const ARTICLES = [
  {
    category: "STYLE",
    title: "Quiet Luxury Is Staying — Here's How to Wear It Now",
    excerpt: "The understated aesthetic isn't going anywhere. These are the wardrobe staples that will see you through every season.",
    image: "/images/lookbook/quiet_luxury.jpg",
    date: "26 Mar 2026",
    readTime: "4 min read",
  },
  {
    category: "BEAUTY",
    title: "The Morning Skin Routine Dermatologists Actually Follow",
    excerpt: "We asked five dermatologists to share their own morning skincare steps. The answers might surprise you.",
    image: "/images/lookbook/skincare_routine.jpg",
    date: "25 Mar 2026",
    readTime: "6 min read",
  },
  {
    category: "LIVING",
    title: "Small Space, Big Style: How to Decorate a Studio Flat",
    excerpt: "Interior designers reveal their favourite tricks for making a compact home feel considered and calm.",
    image: "/images/lookbook/studio_flat.jpg",
    date: "24 Mar 2026",
    readTime: "5 min read",
  },
  {
    category: "WELLNESS",
    title: "The Evening Habits That Will Actually Change How You Sleep",
    excerpt: "Sleep specialists share the small adjustments that make the biggest difference to rest and recovery.",
    image: "/images/lookbook/sleep_wellness.jpg",
    date: "23 Mar 2026",
    readTime: "7 min read",
  },
  {
    category: "TRAVEL",
    title: "Europe's Most Beautiful Villages to Visit This Spring",
    excerpt: "Skip the crowds and discover these stunning off-the-beaten-track destinations while the weather is perfect.",
    image: "/images/lookbook/europe_village.jpg",
    date: "22 Mar 2026",
    readTime: "8 min read",
  },
  {
    category: "FASHION",
    title: "The Best New Season Bags Worth Every Penny",
    excerpt: "Structured, slouchy, or micro — these are the bags the fashion crowd are already carrying this season.",
    image: "/images/lookbook/fashion_bags.jpg",
    date: "21 Mar 2026",
    readTime: "3 min read",
  },
];

const TRENDING = [
  "The Capsule Wardrobe Guide",
  "Best SPFs for Every Skin Type",
  "How to Press Flowers at Home",
  "Linen Dresses for Summer",
  "The Return of Ballet Flats",
  "Affordable Cashmere Worth Buying",
];

export default function Lookbook() {
  const [activeNav, setActiveNav] = useState("Fashion");
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }} className="min-h-screen bg-stone-50 text-stone-900">
      <div className="bg-stone-900 text-stone-100 text-center py-2 text-xs tracking-widest uppercase font-sans">
        Free delivery on orders over €75 · New season arrivals now live
      </div>

      <header className="border-b border-stone-200 bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="flex items-center justify-between py-4">
            <div className="hidden md:flex items-center gap-6 font-sans text-xs tracking-widest uppercase text-stone-500">
              <a href="https://www.google.com" className="hover:text-stone-900 transition-colors cursor-pointer">Subscribe</a>
              <span className="hover:text-stone-900 transition-colors cursor-pointer">Newsletters</span>
            </div>

            <div className="flex-1 md:flex-none text-center">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-widest uppercase text-stone-900 leading-none">
                The Style Edit
              </h1>
              <p className="text-[10px] tracking-[0.3em] uppercase text-stone-400 font-sans mt-0.5">
                Fashion · Beauty · Culture
              </p>
            </div>

            <div className="hidden md:flex items-center gap-4">
              <button
                onClick={() => setSearchOpen(s => !s)}
                className="p-2 hover:bg-stone-100 rounded-full transition-colors"
              >
                <Search className="w-4 h-4 text-stone-600" />
              </button>
              <div className="flex gap-3 text-stone-400">
                <Instagram className="w-4 h-4 hover:text-stone-900 cursor-pointer transition-colors" />
                <Twitter className="w-4 h-4 hover:text-stone-900 cursor-pointer transition-colors" />
                <Youtube className="w-4 h-4 hover:text-stone-900 cursor-pointer transition-colors" />
              </div>
            </div>
          </div>

          {searchOpen && (
            <div className="pb-4 animate-in fade-in duration-200">
              <input
                autoFocus
                type="text"
                placeholder="Search The Style Edit..."
                className="w-full border-b-2 border-stone-900 bg-transparent py-2 text-sm font-sans text-stone-700 placeholder:text-stone-400 focus:outline-none"
              />
            </div>
          )}

          <nav className="border-t border-stone-100">
            <ul className="flex items-center gap-1 sm:gap-6 overflow-x-auto py-3 font-sans text-xs tracking-widest uppercase scrollbar-hide">
              {NAV_ITEMS.map(item => (
                <li key={item} className="shrink-0">
                  <button
                    onClick={() => setActiveNav(item)}
                    className={`pb-1 transition-colors ${
                      activeNav === item
                        ? "text-stone-900 border-b-2 border-stone-900"
                        : "text-stone-400 hover:text-stone-700"
                    }`}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <div className="lg:col-span-2">
            <div className="relative h-72 sm:h-96 rounded-2xl overflow-hidden mb-5">
              <img
                src={HERO.image}
                alt={HERO.headline}
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8">
                <span className="font-sans text-xs font-bold tracking-widest uppercase text-rose-300 mb-2">{HERO.category}</span>
                <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight mb-2">{HERO.headline}</h2>
                <p className="text-sm text-stone-200 font-sans hidden sm:block">{HERO.sub}</p>
              </div>
            </div>
            <p className="text-stone-600 font-sans text-sm leading-relaxed sm:hidden">{HERO.sub}</p>
            <div className="flex items-center gap-4 mt-3 font-sans text-xs text-stone-400">
              <span>{HERO.date}</span>
              <span>·</span>
              <span className="hover:text-stone-700 cursor-pointer">Read more →</span>
            </div>
          </div>

          <aside className="space-y-4">
            <h3 className="font-sans text-xs font-bold tracking-widest uppercase text-stone-400 border-b border-stone-200 pb-2">
              Trending Now
            </h3>
            {TRENDING.map((item, i) => (
              <div key={i} className="flex items-start gap-3 cursor-pointer group">
                <span className="text-2xl font-bold text-stone-200 group-hover:text-rose-200 transition-colors leading-none mt-0.5 w-7 shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <p className="font-sans text-sm text-stone-700 group-hover:text-stone-900 transition-colors leading-snug">
                  {item}
                </p>
              </div>
            ))}

            <div className="mt-6 bg-gradient-to-br from-rose-50 to-amber-50 rounded-xl p-5 border border-rose-100">
              <p className="font-sans text-xs font-bold tracking-widest uppercase text-rose-600 mb-1">Newsletter</p>
              <p className="text-sm font-sans text-stone-700 mb-3">Get the week's best in fashion and beauty, straight to your inbox.</p>
              <input
                type="email"
                placeholder="Your email address"
                className="w-full border border-stone-300 rounded-lg px-3 py-2 text-xs font-sans focus:outline-none focus:border-rose-400 bg-white mb-2"
              />
              <button className="w-full bg-stone-900 text-white text-xs font-sans font-bold tracking-widest uppercase py-2 rounded-lg hover:bg-stone-700 transition-colors">
                Subscribe
              </button>
            </div>
          </aside>
        </div>

        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-wide">Latest Stories</h2>
          <span className="font-sans text-xs tracking-widest uppercase text-stone-400 hover:text-stone-700 cursor-pointer">
            View all →
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
          {ARTICLES.map((article, i) => (
            <article key={i} className="group cursor-pointer">
              <div className="h-44 rounded-xl mb-3 overflow-hidden relative">
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div>
                <span className="font-sans text-[10px] font-bold tracking-widest uppercase text-rose-600">
                  {article.category}
                </span>
                <h3 className="text-base font-bold text-stone-900 leading-snug mt-1 mb-1.5 group-hover:text-rose-900 transition-colors">
                  {article.title}
                </h3>
                <p className="font-sans text-sm text-stone-500 leading-relaxed line-clamp-2">
                  {article.excerpt}
                </p>
                <div className="flex items-center gap-2 mt-2 font-sans text-xs text-stone-400">
                  <span>{article.date}</span>
                  <span>·</span>
                  <span>{article.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="bg-stone-900 rounded-2xl p-8 sm:p-12 text-center mb-12">
          <p className="font-sans text-xs tracking-widest uppercase text-rose-400 mb-3">The Style Edit Magazine</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-4">Never Miss a Story</h2>
          <p className="font-sans text-sm text-stone-400 mb-6 max-w-md mx-auto">
            Join over 150,000 readers who get the best in fashion, beauty and culture delivered every week.
          </p>
          <div className="flex gap-3 max-w-sm mx-auto">
            <input
              type="email"
              placeholder="Enter your email"
              className="flex-1 px-4 py-3 rounded-xl bg-stone-800 text-white text-sm font-sans placeholder:text-stone-500 focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
            <button className="px-5 py-3 bg-rose-600 hover:bg-rose-500 text-white font-sans text-sm font-bold rounded-xl transition-colors whitespace-nowrap">
              Sign Up
            </button>
          </div>
        </div>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10">
          <div className="grid sm:grid-cols-4 gap-8 mb-8 font-sans text-sm">
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs text-stone-900 mb-3">Sections</h4>
              <ul className="space-y-2 text-stone-500">
                {NAV_ITEMS.map(i => <li key={i} className="hover:text-stone-900 cursor-pointer">{i}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs text-stone-900 mb-3">About</h4>
              <ul className="space-y-2 text-stone-500">
                {["About Us", "Advertise", "Contact", "Careers"].map(i => <li key={i} className="hover:text-stone-900 cursor-pointer">{i}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs text-stone-900 mb-3">Follow Us</h4>
              <ul className="space-y-2 text-stone-500">
                {["Instagram", "TikTok", "Pinterest", "YouTube"].map(i => <li key={i} className="hover:text-stone-900 cursor-pointer">{i}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="font-bold uppercase tracking-widest text-xs text-stone-900 mb-3">Legal</h4>
              <ul className="space-y-2 text-stone-500">
                {["Privacy Policy", "Cookie Policy", "Terms of Use", "Accessibility"].map(i => <li key={i} className="hover:text-stone-900 cursor-pointer">{i}</li>)}
              </ul>
            </div>
          </div>
          <div className="border-t border-stone-100 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-2xl font-bold tracking-widest uppercase text-stone-900">The Style Edit</p>
            <p className="font-sans text-xs text-stone-400">© {new Date().getFullYear()} The Style Edit. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
