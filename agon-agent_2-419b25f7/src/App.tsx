import React, { useState, useMemo, useEffect } from 'react';
import { 
  Play, Instagram, Video, Bot, Briefcase, Palette, Search, Copy, Share2, 
  X, Heart, Clock, TrendingUp 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { prompts as initialPrompts, mainCategories, subcategories } from './data/prompts';
import type { Prompt } from './data/prompts';

interface Toast {
  id: number;
  message: string;
  type: 'success' | 'error';
}

function App() {
  const [prompts, setPrompts] = useState<Prompt[]>(initialPrompts);
  const [currentPage, setCurrentPage] = useState<'home' | 'explore' | 'trending' | 'latest' | 'about'>('home');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);

  // Owner password (change this to something only you know)
  const ADMIN_PASSWORD = 'prasad8788';
  const [newPrompt, setNewPrompt] = useState({
    title: '',
    description: '',
    promptText: '',
    category: 'youtube',
    subcategory: '',
    example: '',
  });

  // Load from localStorage
  useEffect(() => {
    const savedPrompts = localStorage.getItem('promptgrow_prompts');
    if (savedPrompts) {
      setPrompts([...initialPrompts, ...JSON.parse(savedPrompts)]);
    }
  }, []);

  // Secret owner keyboard shortcut: Ctrl + Shift + A → asks for password
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setPasswordInput('');
        setShowPasswordPrompt(true);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Save to localStorage when prompts change
  useEffect(() => {
    const userPrompts = prompts.filter(p => p.id > 60); // initial are up to 60
    localStorage.setItem('promptgrow_prompts', JSON.stringify(userPrompts));
  }, [prompts]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
    setTimeout(() => setToast(null), 2800);
  };

  const verifyPasswordAndOpenAdd = () => {
    if (passwordInput === ADMIN_PASSWORD) {
      setShowPasswordPrompt(false);
      setPasswordInput('');
      setShowAddModal(true);
      showToast('Access granted ✓');
    } else {
      showToast('Incorrect password', 'error');
      setPasswordInput('');
    }
  };

  const copyToClipboard = async (text: string, label: string = 'Prompt') => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} copied to clipboard!`);
    } catch (err) {
      showToast('Failed to copy', 'error');
    }
  };

  const sharePrompt = (prompt: Prompt) => {
    const text = `${prompt.title}\n\n${prompt.description}\n\n${prompt.promptText}`;
    copyToClipboard(text, 'Shareable prompt');
  };

  const filteredPrompts = useMemo(() => {
    let result = [...prompts];

    // Search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.promptText.toLowerCase().includes(term) ||
        p.subcategory.toLowerCase().includes(term)
      );
    }

    // Category filter
    if (selectedCategory) {
      result = result.filter(p => p.category === selectedCategory);
    }

    // Subcategory filter
    if (selectedSubcategory) {
      result = result.filter(p => 
        p.subcategory.toLowerCase() === selectedSubcategory.toLowerCase()
      );
    }

    return result;
  }, [prompts, searchTerm, selectedCategory, selectedSubcategory]);

  const trendingPrompts = useMemo(() => {
    return [...prompts]
      .sort((a, b) => b.copies - a.copies)
      .slice(0, 8);
  }, [prompts]);

  const latestPrompts = useMemo(() => {
    return [...prompts]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8);
  }, [prompts]);

  const handleAddPrompt = () => {
    if (!newPrompt.title || !newPrompt.description || !newPrompt.promptText) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    const prompt: Prompt = {
      id: Date.now(),
      title: newPrompt.title,
      description: newPrompt.description,
      promptText: newPrompt.promptText,
      category: newPrompt.category,
      subcategory: newPrompt.subcategory || 'General',
      copies: 0,
      date: new Date().toISOString().split('T')[0],
      example: newPrompt.example || undefined,
    };

    setPrompts(prev => [prompt, ...prev]);
    
    // Clear form but keep modal open for adding more prompts
    setNewPrompt({
      title: '', description: '', promptText: '', category: 'youtube', subcategory: '', example: ''
    });
    
    showToast('New prompt added successfully! You can add another one.');
    // Do not close modal or change page
  };

  const incrementCopies = (id: number) => {
    setPrompts(prev => prev.map(p => 
      p.id === id ? { ...p, copies: p.copies + 1 } : p
    ));
  };

  const getCategoryIcon = (catId: string) => {
    switch (catId) {
      case 'youtube': return Play;
      case 'instagram': return Instagram;
      case 'reels': return Video;
      case 'chatgpt': return Bot;
      case 'business': return Briefcase;
      case 'design': return Palette;
      default: return Play;
    }
  };

  // Clear filters
  const clearFilters = () => {
    setSearchTerm('');
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  const currentSubcategories = selectedCategory ? subcategories[selectedCategory as keyof typeof subcategories] : [];

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans">
      {/* NAVBAR */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-zinc-950/90 backdrop-blur-lg border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 via-purple-500 to-violet-500 rounded-xl flex items-center justify-center">
                <span className="text-white font-bold text-2xl">P</span>
              </div>
              <div>
                <div className="font-semibold text-2xl tracking-tighter">Viral Prompt Hub</div>
                <div className="text-[10px] text-zinc-500 -mt-1">VIRAL PROMPTS</div>
              </div>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-8 text-sm">
            <button 
              onClick={() => { setCurrentPage('home'); clearFilters(); }}
              className={`transition-colors hover:text-white ${currentPage === 'home' ? 'text-white' : 'text-zinc-400'}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setCurrentPage('explore'); clearFilters(); }}
              className={`transition-colors hover:text-white ${currentPage === 'explore' ? 'text-white' : 'text-zinc-400'}`}
            >
              Explore
            </button>
            <button 
              onClick={() => { setCurrentPage('trending'); clearFilters(); }}
              className={`transition-colors hover:text-white ${currentPage === 'trending' ? 'text-white' : 'text-zinc-400'}`}
            >
              Trending
            </button>
            <button 
              onClick={() => { setCurrentPage('latest'); clearFilters(); }}
              className={`transition-colors hover:text-white ${currentPage === 'latest' ? 'text-white' : 'text-zinc-400'}`}
            >
              Latest
            </button>
            <button 
              onClick={() => { setCurrentPage('about'); clearFilters(); }}
              className={`transition-colors hover:text-white ${currentPage === 'about' ? 'text-white' : 'text-zinc-400'}`}
            >
              About
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative w-72 hidden md:block">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500">
                <Search size={18} />
              </div>
              <input
                type="text"
                placeholder="Search prompts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 pl-11 py-2.5 rounded-2xl text-sm focus:outline-none focus:border-purple-500 placeholder:text-zinc-500"
              />
            </div>
            

          </div>
        </div>
      </nav>

      <div className="pt-20">

        {/* HERO */}
        {currentPage === 'home' && (
          <div className="relative h-[640px] flex items-center justify-center overflow-hidden">
            <div className="absolute inset-0 bg-[url('/images/hero.jpg')] bg-cover bg-center"></div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/80 to-zinc-950"></div>
            
            <div className="relative z-10 max-w-4xl mx-auto text-center px-6">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1 rounded-full text-sm mb-6 border border-white/20">
                ✨ 1,800+ PROMPTS • UPDATED DAILY
              </div>
              
              <h1 className="text-7xl md:text-[92px] font-bold tracking-tighter leading-none mb-6">
                READY-TO-COPY<br />PROMPTS THAT<br /><span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">GROW YOUR REACH</span>
              </h1>
              
              <p className="text-xl text-zinc-400 max-w-md mx-auto mb-10">
                The largest library of high-converting prompts for creators, marketers, and professionals.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <motion.button 
                  onClick={() => setCurrentPage('explore')}
                  whileHover={{ scale: 1.03 }}
                  className="px-10 py-4 bg-white text-black rounded-2xl font-semibold text-lg flex items-center justify-center gap-3 hover:bg-zinc-200"
                >
                  BROWSE ALL PROMPTS
                </motion.button>
                <motion.button 
                  onClick={() => setCurrentPage('trending')}
                  whileHover={{ scale: 1.03 }}
                  className="px-10 py-4 border border-white/30 hover:bg-white/5 rounded-2xl font-medium text-lg flex items-center justify-center gap-3 transition-colors"
                >
                  SEE WHAT'S TRENDING
                </motion.button>
              </div>
            </div>
          </div>
        )}

        {/* ADSENSE PLACEHOLDER - TOP BANNER */}
        <div className="max-w-7xl mx-auto px-6 py-3">
          <div className="h-9 bg-zinc-900 border border-dashed border-zinc-700 rounded-xl flex items-center justify-center text-xs text-zinc-500">
            ••• ADVERTISEMENT SPACE •••
          </div>
        </div>

        {/* MAIN CONTENT */}
        <div className="max-w-7xl mx-auto px-6 pb-24">
          {/* HOME PAGE */}
          {currentPage === 'home' && (
            <>
              {/* CATEGORIES GRID */}
              <div className="mb-16">
                <div className="flex items-end justify-between mb-8">
                  <div>
                    <div className="uppercase tracking-[3px] text-xs text-purple-400">START HERE</div>
                    <h2 className="text-5xl font-semibold tracking-tight">Popular Categories</h2>
                  </div>
                  <button onClick={() => setCurrentPage('explore')} className="text-purple-400 hover:text-purple-300 flex items-center gap-2 text-sm">
                    VIEW ALL <span>→</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {mainCategories.map((category, index) => {
                    const IconComponent = getCategoryIcon(category.id);
                    return (
                      <motion.div
                        key={category.id}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                        onClick={() => {
                          setSelectedCategory(category.id);
                          setCurrentPage('explore');
                        }}
                        className="group bg-zinc-900 border border-zinc-800 hover:border-purple-500/50 rounded-3xl p-8 transition-all duration-300 cursor-pointer overflow-hidden relative"
                      >
                        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${category.color} flex items-center justify-center mb-8 group-hover:scale-110 transition-transform`}>
                          <IconComponent size={32} className="text-white" />
                        </div>
                        
                        <h3 className="text-3xl font-semibold mb-2 tracking-tight">{category.name}</h3>
                        <p className="text-zinc-400 text-[15px] mb-8">Curated prompts • {category.count}+ copies</p>
                        
                        <div className="inline-flex items-center text-xs uppercase tracking-widest border border-white/20 px-4 py-2 rounded-full group-hover:bg-purple-500/10 transition-colors">
                          EXPLORE →
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* TRENDING ON HOME */}
              <div className="mb-16">
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="text-orange-400" />
                    <h2 className="text-4xl font-semibold tracking-tighter">Trending Prompts</h2>
                  </div>
                  <button onClick={() => setCurrentPage('trending')} className="text-sm flex items-center gap-1.5 text-zinc-400 hover:text-white">
                    VIEW ALL <span className="text-lg">↗</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {trendingPrompts.slice(0, 4).map((prompt, _idx) => (
                    <PromptCard 
                      key={prompt.id} 
                      prompt={prompt} 
                      onClick={() => setSelectedPrompt(prompt)}
                      onCopy={() => {
                        copyToClipboard(prompt.promptText);
                        incrementCopies(prompt.id);
                      }}
                      onShare={() => sharePrompt(prompt)}
                    />
                  ))}
                </div>
              </div>

              {/* LATEST */}
              <div>
                <div className="flex justify-between items-center mb-8">
                  <div className="flex items-center gap-3">
                    <Clock className="text-sky-400" />
                    <h2 className="text-4xl font-semibold tracking-tighter">Fresh Prompts</h2>
                  </div>
                  <button onClick={() => setCurrentPage('latest')} className="text-sm flex items-center gap-1.5 text-zinc-400 hover:text-white">
                    VIEW ALL <span className="text-lg">↗</span>
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {latestPrompts.slice(0, 4).map((prompt) => (
                    <PromptCard 
                      key={prompt.id} 
                      prompt={prompt} 
                      onClick={() => setSelectedPrompt(prompt)}
                      onCopy={() => {
                        copyToClipboard(prompt.promptText);
                        incrementCopies(prompt.id);
                      }}
                      onShare={() => sharePrompt(prompt)}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* EXPLORE PAGE */}
          {currentPage === 'explore' && (
            <div className="flex flex-col lg:flex-row gap-8">
              {/* FILTERS SIDEBAR */}
              <div className="lg:w-72 flex-shrink-0">
                <div className="sticky top-24">
                  <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="uppercase text-xs tracking-[2px] text-zinc-400">FILTERS</h3>
                      <button onClick={clearFilters} className="text-xs text-purple-400 hover:underline">Clear all</button>
                    </div>

                    {/* CATEGORIES */}
                    <div className="mb-9">
                      <div className="text-sm text-zinc-400 mb-4">CATEGORIES</div>
                      <div className="space-y-1">
                        {mainCategories.map(cat => (
                          <button
                            key={cat.id}
                            onClick={() => {
                              setSelectedCategory(cat.id === selectedCategory ? null : cat.id);
                              setSelectedSubcategory(null);
                            }}
                            className={`w-full text-left px-5 py-[13px] rounded-2xl flex items-center gap-3 text-sm transition-all ${selectedCategory === cat.id ? 'bg-purple-500/10 text-white border border-purple-500/30' : 'hover:bg-zinc-800'}`}
                          >
                            <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center flex-shrink-0`}>
                              {React.createElement(getCategoryIcon(cat.id), { size: 18, className: "text-white" })}
                            </div>
                            <span>{cat.name}</span>
                            <div className="ml-auto text-xs text-zinc-500 tabular-nums">({cat.count})</div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* SUBCATEGORIES - Enhanced as Chips */}
                    {selectedCategory && (
                      <div>
                        <div className="text-sm text-zinc-400 mb-4">SUBCATEGORIES ({currentSubcategories.length})</div>
                        <div className="flex flex-wrap gap-2 max-h-[420px] overflow-auto pr-2 custom-scroll pb-2">
                          {currentSubcategories.map((sub, i) => (
                            <button
                              key={i}
                              onClick={() => setSelectedSubcategory(sub === selectedSubcategory ? null : sub)}
                              className={`text-sm px-5 py-2 rounded-2xl transition-all border ${selectedSubcategory === sub 
                                ? 'bg-purple-500 text-white border-purple-500' 
                                : 'bg-zinc-800 border-zinc-700 hover:border-purple-500/50 hover:bg-zinc-700'}`}
                            >
                              {sub}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* MINI AD */}
                  <div className="mt-8 bg-zinc-900/70 border border-dashed border-zinc-700 rounded-3xl p-6 text-center">
                    <div className="text-[10px] tracking-widest mb-1">SPONSOR</div>
                    <div className="text-sm text-zinc-400">Looking to promote your AI tool?</div>
                    <div className="text-xs mt-4 text-purple-400">partner@promptgrow.xyz</div>
                  </div>
                </div>
              </div>

              {/* PROMPTS GRID */}
              <div className="flex-1">
                {/* Platform Quick Filter */}
                <div className="mb-8">
                  <div className="text-sm text-zinc-400 mb-3">PLATFORMS</div>
                  <div className="flex flex-wrap gap-3">
                    {mainCategories.map((cat) => {
                      const Icon = getCategoryIcon(cat.id);
                      const isActive = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedCategory(isActive ? null : cat.id);
                            setSelectedSubcategory(null);
                          }}
                          className={`group flex items-center gap-3 px-6 py-3 rounded-3xl border transition-all text-sm font-medium ${isActive 
                            ? 'bg-white text-black border-white' 
                            : 'border-zinc-700 hover:border-zinc-500 hover:bg-zinc-900'}`}
                        >
                          <div className={`w-7 h-7 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 ${isActive ? 'bg-black text-white' : `bg-gradient-to-br ${cat.color}`}`}>
                            <Icon size={17} />
                          </div>
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h2 className="text-4xl tracking-tighter font-semibold">
                      {selectedCategory 
                        ? mainCategories.find(c => c.id === selectedCategory)?.name 
                        : 'All Prompts'}
                    </h2>
                    <p className="text-zinc-400 mt-1.5">{filteredPrompts.length} prompts found</p>
                  </div>
                  
                  {(selectedCategory || selectedSubcategory || searchTerm) && (
                    <button 
                      onClick={clearFilters}
                      className="px-5 py-2 text-sm rounded-full border border-zinc-700 hover:bg-zinc-900"
                    >
                      Clear filters
                    </button>
                  )}
                </div>

                {filteredPrompts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredPrompts.map((prompt, index) => (
                      <PromptCard 
                        key={prompt.id} 
                        prompt={prompt} 
                        onClick={() => setSelectedPrompt(prompt)}
                        onCopy={() => {
                          copyToClipboard(prompt.promptText);
                          incrementCopies(prompt.id);
                        }}
                        onShare={() => sharePrompt(prompt)}
                        delay={index * 0.015}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20">
                    <div className="mx-auto w-16 h-16 bg-zinc-900 rounded-full flex items-center justify-center mb-6">
                      <Search className="text-zinc-400" size={32} />
                    </div>
                    <h3 className="text-xl">No prompts found</h3>
                    <p className="text-zinc-400 mt-3">Try changing your search or filters</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TRENDING PAGE */}
          {currentPage === 'trending' && (
            <div>
              <div className="mb-12">
                <div className="flex items-center gap-4 mb-3">
                  <div className="text-orange-400">
                    <TrendingUp size={42} />
                  </div>
                  <div>
                    <div className="uppercase text-xs tracking-widest text-orange-400">HOT RIGHT NOW</div>
                    <h1 className="text-6xl font-bold tracking-tighter">Trending Prompts</h1>
                  </div>
                </div>
                <p className="text-xl text-zinc-400 max-w-md">Most copied by the community this week</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-8">
                {trendingPrompts.map((p, index) => (
                  <PromptCard 
                    key={p.id} 
                    prompt={p} 
                    onClick={() => setSelectedPrompt(p)}
                    onCopy={() => {
                      copyToClipboard(p.promptText);
                      incrementCopies(p.id);
                    }}
                    onShare={() => sharePrompt(p)}
                    delay={index * 0.02}
                    large
                  />
                ))}
              </div>
            </div>
          )}

          {/* LATEST PAGE */}
          {currentPage === 'latest' && (
            <div>
              <div className="mb-12">
                <div className="uppercase text-xs tracking-[2px] text-sky-400 mb-1">JUST ADDED</div>
                <h1 className="text-6xl font-bold tracking-tighter">Latest Prompts</h1>
                <p className="mt-3 text-xl text-zinc-400">Freshly added prompts from the community and our team</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {latestPrompts.map((p, _idx) => (
                  <PromptCard 
                    key={p.id} 
                    prompt={p} 
                    onClick={() => setSelectedPrompt(p)}
                    onCopy={() => {
                      copyToClipboard(p.promptText);
                      incrementCopies(p.id);
                    }}
                    onShare={() => sharePrompt(p)}
                    delay={_idx * 0.025}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
          
          {/* ABOUT PAGE */}
          {currentPage === 'about' && (
            <div>
              <div className="mb-12">
                <div className="uppercase text-xs tracking-[2px] text-purple-400 mb-1">
                  ABOUT
                </div>

                <h1 className="text-6xl font-bold tracking-tighter">
                  Viral Prompt Hub
                </h1>

                <p className="mt-3 text-xl text-zinc-400 max-w-md">
                  Helping you create faster, smarter, and better with AI prompts
                </p>
              </div>

              <div className="max-w-3xl text-zinc-400 text-lg leading-relaxed space-y-6">
                <p>
                  Viral Prompt Hub is a platform designed to provide powerful, 
                  ready-to-use AI prompts for creators, students, and professionals.
                </p>

                <p>
                  Whether you're writing content, generating ideas, or improving 
                  productivity, our prompts help you get better results in less time.
                </p>

                <p>
                  Our goal is to simplify AI usage and make creativity accessible to everyone.
                </p>
              </div>
            </div>
          )}
        
      {/* FOOTER */}
      <footer className="bg-black border-t border-zinc-900 py-20">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-5 gap-y-12">
          <div className="col-span-2">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <span className="font-black text-lg">P</span>
              </div>
              <span className="font-semibold text-3xl tracking-tight">Viral Prompt Hub</span>
            </div>
            
            <p className="max-w-xs text-zinc-400 text-[15px]">
              The ultimate destination for creators who want faster, better content.
            </p>
            
            <div className="mt-8 text-xs text-zinc-500">© 2025 Viral Prompt Hub. All Rights Reserved.</div>
          </div>
          
          <div>
            <div className="font-medium mb-4">PLATFORM</div>
            <div className="space-y-2.5 text-sm text-zinc-400">
              <div>Browse Prompts</div>
              <div>Submit Prompt</div>
              <div>Trending</div>
            </div>
          </div>
          
          <div>
            <div className="font-medium mb-4">RESOURCES</div>
            <div className="space-y-2.5 text-sm text-zinc-400">
              <div>Prompt Engineering</div>
              <div>Creator Community</div>
              <div>Blog</div>
              <div>Help Center</div>
            </div>
          </div>
          
          <div>
            <div className="font-medium mb-4">LEGAL</div>
            <div className="space-y-2.5 text-sm text-zinc-400">
              <div>Privacy</div>
              <div>Terms</div>
              <div>Cookies</div>
            </div>
          </div>

          <div>
            <div className="font-medium mb-4">CONTACT</div>
            <div className="space-y-2.5 text-sm text-zinc-400">
              <a href="mailto:promptgrow1@gmail.com" className="hover:text-white transition-colors">promptgrow1@gmail.com</a>
            </div>
          </div>
        </div>
        
        <div className="text-center text-xs text-zinc-600 mt-20">
          • Fast • Beautiful • Useful
        </div>
      </footer>

      {/* PROMPT DETAIL MODAL */}
      <AnimatePresence>
        {selectedPrompt && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4" onClick={() => setSelectedPrompt(null)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.92, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 30 }}
              transition={{ type: "spring", bounce: 0.02, duration: 0.4 }}
              className="bg-zinc-900 w-full max-w-[780px] rounded-3xl overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              <div className="px-9 pt-8 pb-6 border-b border-zinc-800 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`text-xs uppercase tracking-widest px-4 py-1 rounded-full border ${selectedPrompt.category === 'youtube' ? 'border-red-500/30 text-red-400' : ''} ${selectedPrompt.category === 'instagram' ? 'border-pink-400/30 text-pink-400' : ''} ${selectedPrompt.category === 'chatgpt' ? 'border-emerald-400/30 text-emerald-400' : ''}`}>
                      {selectedPrompt.category.toUpperCase()}
                    </div>
                    <div className="text-xs uppercase tracking-widest px-4 py-1 bg-zinc-800 rounded-full">
                      {selectedPrompt.subcategory}
                    </div>
                  </div>
                  
                  <h3 className="text-4xl font-semibold tracking-tight leading-none pr-8">{selectedPrompt.title}</h3>
                </div>
                <button onClick={() => setSelectedPrompt(null)} className="text-zinc-400 hover:text-white p-2 -mr-2 -mt-1">
                  <X size={26} />
                </button>
              </div>
              
              <div className="p-9">
                <div className="mb-8">
                  <div className="uppercase text-xs tracking-widest text-zinc-500 mb-3">DESCRIPTION</div>
                  <p className="text-lg text-zinc-300 leading-relaxed">{selectedPrompt.description}</p>
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="uppercase text-xs tracking-widest text-zinc-500">THE PROMPT</div>
                    <div className="text-xs text-emerald-400 flex items-center gap-1">
                      <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" /> {selectedPrompt.copies.toLocaleString()} COPIES
                    </div>
                  </div>
                  
                  <div className="bg-black/60 p-8 rounded-2xl font-mono text-sm leading-relaxed text-zinc-300 border-l-4 border-purple-500 whitespace-pre-wrap max-h-[320px] overflow-auto">
                    {selectedPrompt.promptText}
                  </div>
                </div>

                {selectedPrompt.example && (
                  <div className="mt-9">
                    <div className="uppercase text-xs tracking-widest text-zinc-500 mb-3">EXAMPLE OUTPUT</div>
                    <div className="bg-zinc-950 border border-zinc-800 p-8 rounded-2xl text-zinc-400 text-[15px] leading-relaxed max-h-[200px] overflow-auto">
                      {selectedPrompt.example}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex border-t border-zinc-800 p-4">
                <button 
                  onClick={() => {
                    copyToClipboard(selectedPrompt.promptText);
                    incrementCopies(selectedPrompt.id);
                  }}
                  className="flex-1 flex items-center justify-center gap-3 py-4 bg-white hover:bg-zinc-100 active:bg-white text-black rounded-2xl font-semibold transition"
                >
                  <Copy size={20} /> COPY PROMPT
                </button>
                
                <button 
                  onClick={() => sharePrompt(selectedPrompt)}
                  className="flex-1 flex items-center justify-center gap-3 py-4 ml-3 border border-zinc-700 hover:bg-zinc-900 rounded-2xl font-medium transition"
                >
                  <Share2 size={20} /> SHARE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* PASSWORD PROTECTION MODAL */}
      <AnimatePresence>
        {showPasswordPrompt && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/90 p-6" onClick={() => setShowPasswordPrompt(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              className="bg-zinc-900 w-full max-w-md rounded-3xl p-10 text-center"
              onClick={e => e.stopPropagation()}
            >
              <div className="mb-8">
                <div className="mx-auto w-16 h-16 bg-gradient-to-br from-purple-500 to-violet-500 rounded-2xl flex items-center justify-center mb-6">
                  🔒
                </div>
                <h3 className="text-3xl font-semibold tracking-tight mb-2">Owner Access</h3>
                <p className="text-zinc-400">Enter password to add new prompts</p>
              </div>

              <input 
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') verifyPasswordAndOpenAdd();
                }}
                className="w-full bg-black border border-zinc-700 focus:border-purple-500 rounded-2xl px-6 py-4 text-center text-lg outline-none mb-6"
                placeholder="••••••••"
                autoFocus
              />

              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    setShowPasswordPrompt(false);
                    setPasswordInput('');
                  }}
                  className="flex-1 py-4 text-sm border border-zinc-700 rounded-2xl hover:bg-zinc-950"
                >
                  CANCEL
                </button>
                <button 
                  onClick={verifyPasswordAndOpenAdd}
                  className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-violet-600 rounded-2xl font-semibold"
                >
                  VERIFY
                </button>
              </div>
              
              <div className="text-[10px] text-zinc-600 mt-8">
                Password: prasad8788 (change in code)
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ADD PROMPT MODAL */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 p-4" onClick={() => setShowAddModal(false)}>
            <motion.div 
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.88 }}
              className="bg-zinc-900 w-full max-w-md rounded-3xl p-6 max-h-[92vh] overflow-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-8">
                <div>
                  <div className="text-purple-400 text-xs tracking-[1px]">CONTRIBUTE</div>
                  <h3 className="text-3xl font-semibold">Add New Prompt</h3>
                </div>
                <button onClick={() => setShowAddModal(false)}>
                  <X size={28} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="block text-xs tracking-widest text-zinc-400 mb-2">TITLE</label>
                  <input 
                    type="text" 
                    value={newPrompt.title}
                    onChange={e => setNewPrompt({...newPrompt, title: e.target.value})}
                    className="w-full bg-black border border-zinc-700 focus:border-purple-500 rounded-2xl px-6 py-4 outline-none"
                    placeholder="E.g. Viral TikTok Hook Generator"
                  />
                </div>
                
                <div>
                  <label className="block text-xs tracking-widest text-zinc-400 mb-2">SHORT DESCRIPTION</label>
                  <textarea 
                    value={newPrompt.description}
                    onChange={e => setNewPrompt({...newPrompt, description: e.target.value})}
                    className="w-full bg-black border border-zinc-700 focus:border-purple-500 rounded-2xl px-6 py-4 outline-none h-16 resize-y"
                    placeholder="What does this prompt help users achieve?"
                  />
                </div>
                
                <div>
                  <label className="block text-xs tracking-widest text-zinc-400 mb-2">PROMPT TEXT</label>
                  <textarea 
                    value={newPrompt.promptText}
                    onChange={e => setNewPrompt({...newPrompt, promptText: e.target.value})}
                    className="w-full bg-black border border-zinc-700 focus:border-purple-500 rounded-2xl px-6 py-4 outline-none h-28 font-mono text-sm overflow-auto resize-y max-h-[160px]"
                    placeholder="Paste the full prompt here..."
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs tracking-widest text-zinc-400 mb-2">CATEGORY</label>
                    <select 
                      value={newPrompt.category}
                      onChange={(e) => {
                        const newCat = e.target.value as any;
                        setNewPrompt({
                          ...newPrompt, 
                          category: newCat,
                          subcategory: '' // reset subcategory when category changes
                        });
                      }}
                      className="w-full bg-black border border-zinc-700 focus-within:border-purple-500 rounded-2xl px-6 py-4 outline-none"
                    >
                      {mainCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs tracking-widest text-zinc-400 mb-2">SUBCATEGORY</label>
                    <select 
                      value={newPrompt.subcategory}
                      onChange={e => setNewPrompt({...newPrompt, subcategory: e.target.value})}
                      className="w-full bg-black border border-zinc-700 focus-within:border-purple-500 rounded-2xl px-6 py-4 outline-none"
                    >
                      <option value="">Select Subcategory</option>
                      {subcategories[newPrompt.category as keyof typeof subcategories]?.map((sub, i) => (
                        <option key={i} value={sub}>{sub}</option>
                      ))}
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs tracking-widest text-zinc-400 mb-2">EXAMPLE OUTPUT (OPTIONAL)</label>
                  <textarea 
                    value={newPrompt.example}
                    onChange={e => setNewPrompt({...newPrompt, example: e.target.value})}
                    className="w-full bg-black border border-zinc-700 focus:border-purple-500 rounded-2xl px-6 py-4 outline-none h-20 overflow-auto resize-y max-h-[120px]"
                    placeholder="Paste example if you have one..."
                  />
                </div>
              </div>

              <div className="flex gap-4 mt-10">
                <button 
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-4 text-sm border border-zinc-700 rounded-2xl hover:bg-zinc-950"
                >
                  CANCEL
                </button>
                <button 
                  onClick={handleAddPrompt}
                  className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-violet-600 rounded-2xl font-semibold"
                >
                  PUBLISH PROMPT
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* TOAST */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-8 py-4 rounded-2xl shadow-xl flex items-center gap-3 z-[300] text-sm
              ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-red-600'}`}
          >
            {toast.type === 'success' ? <Heart className="text-white" /> : null}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface PromptCardProps {
  prompt: Prompt;
  onClick: () => void;
  onCopy: () => void;
  onShare: () => void;
  delay?: number;
  large?: boolean;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, onClick, onCopy, onShare, delay = 0, large = false }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      onClick={onClick}
      className={`group bg-zinc-900 border border-zinc-800 hover:border-zinc-600 rounded-3xl p-7 cursor-pointer transition-all duration-300 flex flex-col ${large ? 'min-h-[290px]' : ''}`}
    >
      <div className="flex justify-between items-start mb-6">
        <div className={`text-xs font-mono uppercase tracking-widest px-4 py-1 rounded-full border border-white/10 text-zinc-400`}>
          {prompt.subcategory}
        </div>
        <div className="text-right">
          <div className="text-[11px] text-emerald-400 tabular-nums">+{prompt.copies}</div>
        </div>
      </div>

      <h4 onClick={onClick} className="font-semibold text-[22px] leading-tight tracking-[-0.3px] mb-4 group-hover:text-purple-400 transition-colors line-clamp-2">
        {prompt.title}
      </h4>
      
      <p className="text-zinc-400 text-[15px] line-clamp-3 flex-1">{prompt.description}</p>

      <div className="flex gap-3 mt-auto pt-8 border-t border-white/5 text-sm">
        <button 
          onClick={(e) => { e.stopPropagation(); onCopy(); }}
          className="flex-1 py-3.5 bg-white text-zinc-950 hover:bg-white/90 transition rounded-2xl flex items-center justify-center gap-2 font-medium"
        >
          <Copy size={17} /> COPY
        </button>
        
        <button 
          onClick={(e) => { e.stopPropagation(); onShare(); }}
          className="flex-1 py-3.5 border border-white/20 hover:bg-white/5 transition rounded-2xl flex items-center justify-center gap-2"
        >
          <Share2 size={17} /> SHARE
        </button>
      </div>
    </motion.div>
  );
};

export default App;

