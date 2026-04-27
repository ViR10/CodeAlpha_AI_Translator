import { useState, useEffect, useRef } from 'react';
import { ArrowRightLeft, Copy, Volume2, Loader2, Languages, Moon, Sun, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Language Map for Google Translate Free API (gtx)
const languageCodes: Record<string, string> = {
  'English': 'en', 'Spanish': 'es', 'French': 'fr', 'German': 'de',
  'Chinese (Simplified)': 'zh-CN', 'Chinese (Traditional)': 'zh-TW',
  'Japanese': 'ja', 'Korean': 'ko', 'Hindi': 'hi', 'Arabic': 'ar',
  'Russian': 'ru', 'Portuguese': 'pt', 'Italian': 'it', 'Dutch': 'nl',
  'Polish': 'pl', 'Turkish': 'tr', 'Vietnamese': 'vi', 'Thai': 'th',
  'Indonesian': 'id', 'Tagalog': 'tl', 'Urdu': 'ur'
};

const LANGUAGES = Object.keys(languageCodes);

export default function App() {
  const [sourceLang, setSourceLang] = useState('English');
  const [targetLang, setTargetLang] = useState('Spanish');
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [copied, setCopied] = useState(false);

  const sourceRef = useRef<HTMLTextAreaElement>(null);
  
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.style.background = 'var(--bg-gradient-dark)';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.style.background = 'var(--bg-gradient-light)';
    }
  }, [isDarkMode]);

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      setError('Please enter text to translate.');
      return;
    }
    if (sourceLang === targetLang) {
      setError('Source and target language are the same.');
      return;
    }

    setError('');
    setIsTranslating(true);

    try {
      const sl = languageCodes[sourceLang] || 'en';
      const tl = languageCodes[targetLang] || 'es';
      
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${sl}&tl=${tl}&dt=t`;
      
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ q: inputText.trim() }).toString()
      });
      
      if (!res.ok) throw new Error('API Response Error');
      
      const data = await res.json();
      
      let finalTranslation = '';
      if (data && data[0]) {
        for (let i = 0; i < data[0].length; i++) {
          finalTranslation += data[0][i][0];
        }
      } else {
        throw new Error('Unexpected response format');
      }

      setOutputText(finalTranslation);
    } catch (err) {
      setError('Translation failed. Please check your network connection.');
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSwap = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setInputText(outputText);
    setOutputText(inputText);
    setError('');
  };

  const handleCopy = () => {
    if (outputText) {
      navigator.clipboard.writeText(outputText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const playAudio = (text: string, lang: string) => {
    if (!window.speechSynthesis) return;
    
    const codeMap: Record<string, string> = {
      'English': 'en-US', 'Spanish': 'es-ES', 'French': 'fr-FR', 'German': 'de-DE',
      'Chinese (Simplified)': 'zh-CN', 'Chinese (Traditional)': 'zh-TW',
      'Japanese': 'ja-JP', 'Korean': 'ko-KR', 'Hindi': 'hi-IN', 'Arabic': 'ar-SA',
      'Russian': 'ru-RU', 'Portuguese': 'pt-PT', 'Italian': 'it-IT', 'Dutch': 'nl-NL',
      'Polish': 'pl-PL', 'Turkish': 'tr-TR', 'Vietnamese': 'vi-VN', 'Thai': 'th-TH',
      'Indonesian': 'id-ID', 'Urdu': 'ur-PK'
    };

    const utterThis = new SpeechSynthesisUtterance(text);
    if (codeMap[lang]) {
      utterThis.lang = codeMap[lang];
    }
    
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterThis);
  };

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 flex flex-col items-center p-4 py-8 md:p-8 overflow-x-hidden font-sans w-full selection:bg-slate-300 dark:selection:bg-slate-700">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-5xl flex flex-col gap-10 h-full flex-1"
      >
        
        <header className="flex justify-between items-center px-2 md:px-6">
          <div className="font-bold text-2xl tracking-tighter flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 dark:bg-white rounded-xl flex items-center justify-center text-white dark:text-slate-900 shadow-sm">
              <Languages size={20} strokeWidth={2.5} />
            </div>
            <span className="text-slate-900 dark:text-white">
              Translator
            </span>
          </div>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2.5 rounded-full hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-300 transition-colors"
            title="Toggle Theme"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </motion.button>
        </header>

        <AnimatePresence>
          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="px-6"
            >
              <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 rounded-xl text-center text-sm font-medium">
                {error}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex flex-col gap-6 flex-1 px-2 md:px-0">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-center min-h-[440px]">
            
            <motion.div 
              className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col h-[400px] relative transition-colors duration-300 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex justify-between items-center mb-6">
                <select 
                  value={sourceLang}
                  onChange={(e) => setSourceLang(e.target.value)}
                  className="appearance-none bg-transparent border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-200 cursor-pointer py-2 px-4 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors outline-none min-w-[140px]"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang} value={lang} className="dark:bg-slate-900 dark:text-white">{lang}</option>
                  ))}
                </select>
                <button 
                  onClick={() => playAudio(inputText, sourceLang)}
                  disabled={!inputText}
                  className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                  title="Listen"
                >
                  <Volume2 size={20} />
                </button>
              </div>

              <textarea
                ref={sourceRef}
                value={inputText}
                onChange={(e) => {
                  setInputText(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Type your text..."
                className="flex-1 w-full text-2xl md:text-[32px] font-medium leading-[1.3] outline-none resize-none bg-transparent placeholder:text-slate-300 dark:placeholder:text-slate-700 text-slate-900 dark:text-slate-50 transition-colors"
                spellCheck="false"
              />
              <div className="flex justify-between items-end mt-4">
                 <span className="text-xs font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600">
                  {inputText.length} letters
                </span>
              </div>
            </motion.div>

            <div className="hidden lg:flex flex-col gap-4 mx-4">
              <motion.button 
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.95 }}
                transition={{ duration: 0.3 }}
                onClick={handleSwap}
                className="w-12 h-12 flex items-center justify-center rounded-full glass-panel text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                title="Swap languages"
              >
                <ArrowRightLeft size={18} />
              </motion.button>
            </div>

            <div className="flex lg:hidden justify-center -my-6 z-10">
               <motion.button 
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95, rotate: 180 }}
                transition={{ duration: 0.3 }}
                onClick={handleSwap}
                className="w-12 h-12 flex items-center justify-center rounded-full glass-panel text-slate-600 dark:text-slate-400 shadow-xl border-slate-200 dark:border-slate-800"
              >
                <ArrowRightLeft size={18} className="rotate-90" />
              </motion.button>
            </div>

            <motion.div 
               className="glass-panel rounded-3xl p-6 md:p-8 flex flex-col h-[400px] relative transition-colors duration-300 hover:border-slate-300 dark:hover:border-slate-700"
            >
              <div className="flex justify-between items-center mb-6">
                <select 
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value)}
                  className="appearance-none bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white cursor-pointer py-2 px-4 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors outline-none min-w-[140px]"
                >
                  {LANGUAGES.map(lang => (
                    <option key={lang} value={lang} className="dark:bg-slate-900 dark:text-white">{lang}</option>
                  ))}
                </select>
                <div className="flex gap-2">
                  <button 
                    onClick={handleCopy}
                    disabled={!outputText || isTranslating}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50 relative"
                    title="Copy"
                  >
                    {copied ? <Check size={20} className="text-emerald-500" /> : <Copy size={20} />}
                  </button>
                  <button 
                    onClick={() => playAudio(outputText, targetLang)}
                    disabled={!outputText || isTranslating}
                    className="p-2 rounded-full text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:hover:text-white dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                    title="Listen"
                  >
                    <Volume2 size={20} />
                  </button>
                </div>
              </div>

              <div className="flex-1 w-full text-2xl md:text-[32px] font-medium leading-[1.3] text-slate-900 dark:text-slate-50 whitespace-pre-wrap overflow-y-auto">
                {isTranslating ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 dark:text-slate-500 gap-4 opacity-70">
                    <Loader2 className="animate-spin" size={32} />
                    <span className="text-xs font-semibold tracking-widest uppercase">Processing</span>
                  </div>
                ) : outputText ? (
                  <motion.div 
                    initial={{ opacity: 0, filter: "blur(4px)" }}
                    animate={{ opacity: 1, filter: "blur(0px)" }}
                    transition={{ duration: 0.4 }}
                  >
                    {outputText}
                  </motion.div>
                ) : (
                  <span className="text-slate-300 dark:text-slate-700 select-none">Translation...</span>
                )}
              </div>
            </motion.div>

          </div>
          
          <div className="flex justify-center mt-6">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleTranslate}
              disabled={isTranslating}
              className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 py-4 px-12 rounded-full font-bold text-lg shadow-xl shadow-slate-900/10 dark:shadow-white/10 hover:shadow-slate-900/20 cursor-pointer flex justify-center items-center disabled:opacity-50 disabled:cursor-not-allowed border-none w-full md:w-auto min-w-[300px] transition-all"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="animate-spin -ml-2 mr-3 h-5 w-5" />
                  Translating
                </>
              ) : (
                'Translate'
              )}
            </motion.button>
          </div>

        </div>
        
        <div className="flex justify-center mt-4 pb-8 text-[11px] uppercase tracking-widest font-semibold text-slate-400 dark:text-slate-600 gap-6">
          <div className="flex items-center">
            Translation Engine Ready
          </div>
        </div>

      </motion.div>
    </div>
  );
}
