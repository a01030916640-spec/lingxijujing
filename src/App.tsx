/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Clipboard, 
  Check, 
  User, 
  FileText, 
  Zap, 
  Search, 
  Layout, 
  Camera, 
  Wind,
  Layers,
  ChevronRight,
  Info
} from 'lucide-react';

// --- 类型定义 ---
type Platform = 'midjourney' | 'flux' | 'sdxl' | 'jimeng' | 'kling' | 'doubao';
type Mode = 'base' | 'scene' | 'emotion';

interface Character {
  id: string;
  name: string;
  tag: string;
  description: string;
  anchors: string[];
  clothing: string;
  relationship: string;
  details: string;
}

interface PromptItem {
  title: string;
  desc: string;
  text: string;
}

// --- 数据常量 ---
const CHARACTER: Character = {
  id: 'linwan',
  name: '林晚',
  tag: '高一致性角色',
  description: '都市现实题材女主型角色，急诊医生，克制、疲惫、专业、压抑。',
  anchors: ['女性', '30-35 岁', '清瘦', '东亚面孔', '头发低位随手扎起', '明显黑眼圈或疲惫眼周', '略紧的下颌线'],
  clothing: '略皱白大褂，配深灰针织衫',
  relationship: '与陈砚相识，关系紧张且有历史',
  details: '固定锚点：东亚女性、医生职业痕迹明显、疲惫但强撑、低位扎发、白大褂与深灰内搭。'
};

const PROMPT_DATA: Record<Mode, Record<Platform, PromptItem>> = {
  base: {
    midjourney: {
      title: "林晚 · 基础版 · Midjourney",
      desc: "英文为主，简洁、有画面层次、强调主体和镜头感。",
      text: "A realistic live-action East Asian female ER doctor in her early thirties, slim build, tired eyes, tense jawline, dark hair tied back loosely, wearing a slightly wrinkled white lab coat over a dark gray knit top, restrained and professional temperament, grounded film still realism, natural skin texture, believable facial structure, subtle clinical lighting"
    },
    flux: {
      title: "林晚 · 基础版 · Flux",
      desc: "支持超长描述，极其精准的细节还原。",
      text: "Live-action East Asian female emergency doctor, early 30s, slim and slightly worn down, visible fatigue around the eyes, tightened jawline, dark hair tied back casually, wrinkled white lab coat, dark gray knit sweater underneath, restrained, professional, emotionally suppressed, realistic film still, believable skin and facial texture, understated hospital interior atmosphere"
    },
    sdxl: {
      title: "林晚 · 基础版 · SDXL",
      desc: "结构化提示词，包含正向与负向引导。",
      text: "Positive:\nA live-action East Asian woman, early 30s, emergency doctor, slim build, tired eyes, subtle dark circles, tense jawline, dark hair tied back casually, wearing a slightly wrinkled white lab coat over a dark gray knit sweater, restrained professional presence, realistic film still, natural skin texture.\n\nNegative:\nanime, illustration, cartoon, doll face, plastic skin, over-retouched face, extra fingers, extra limbs, deformed hands, glossy skin, fantasy costume"
    },
    jimeng: {
      title: "林晚 · 基础版 · 即梦",
      desc: "中文优化，针对国产美感设计。",
      text: "一位三十出头的东亚女性急诊医生，身形清瘦，眼下疲劳感明显，下颌线微微绷紧，深色头发随手低扎，穿略皱的白大褂，内搭深灰色针织衫，气质克制专业，真人写实，电影剧照风格，自然皮肤质感，真实五官结构，医院环境氛围"
    },
    kling: {
      title: "林晚 · 基础版 · 可灵",
      desc: "侧重镜头动作连贯性。",
      text: "三十出头的东亚女急诊医生，清瘦，眼周疲惫，低位扎发，白大褂有轻微褶皱，深灰针织内搭，神情克制，站在诊所内，真人写实，电影剧照质感，光线冷白自然，人物真实可信"
    },
    doubao: {
      title: "林晚 · 基础版 · 豆包",
      desc: "强理解语义，直白描述。",
      text: "一个三十出头的女急诊医生，东亚面孔，身形偏瘦，眼下有疲劳感，头发随手扎起，穿着略皱的白大褂和深灰针织衫，整体感觉克制压抑但很专业，真人写实，像电影剧照，皮肤和五官都要真实自然"
    }
  },
  scene: {
    midjourney: {
      title: "林晚 · 场景版 · Midjourney",
      desc: "强调洗手池镜面前的构图。",
      text: "A live-action East Asian female ER doctor in her early thirties standing at a sink inside an old neighborhood clinic at 2 a.m., slim build, tired eyes, tense jawline reflected in the mirror, dark hair tied back loosely, slightly wrinkled white lab coat over a dark gray knit top, reddened knuckles from repeated hand washing, cold fluorescent light, grounded realistic film still, intimate medium shot"
    },
    flux: {
      title: "林晚 · 场景版 · Flux",
      desc: "极其庞大的场景逻辑描述。",
      text: "Live-action East Asian female emergency doctor, early 30s, slim, visibly exhausted, standing by a sink in an old urban clinic late at night, repeatedly washing her hands until her knuckles turn red, mirror catching her tense jawline, loose tied-back dark hair, wrinkled white lab coat, dark gray sweater, cold clinical lighting, realistic film still, emotionally restrained"
    },
    sdxl: {
      title: "林晚 · 场景版 · SDXL",
      desc: "精准定位光照与环境。",
      text: "Positive:\nA realistic live-action East Asian female ER doctor, early 30s, slim build, tired eyes, loose tied-back dark hair, tense jawline, slightly wrinkled white coat over a dark gray knit top, standing at a sink in an old clinic at night, reddened hands from repeated washing, mirror reflection, cold fluorescent hospital light.\n\nNegative:\nanime, illustration, fantasy lighting, plastic skin, glamour makeup, cinematic lighting flare"
    },
    jimeng: {
      title: "林晚 · 场景版 · 即梦",
      desc: "全中文场景氛围还原。",
      text: "凌晨两点的旧城区小诊所里，一位三十出头的东亚女急诊医生站在洗手池前反复搓手，指节发红，镜子里映出她微微绷紧的下颌线，深色头发低扎，穿略皱的白大褂和深灰针织衫，冷白灯光，压抑克制，真人写实，电影剧照风格"
    },
    kling: {
      title: "林晚 · 场景版 · 可灵",
      desc: "适用于视频生成预备。",
      text: "旧城区小诊所深夜场景，一位三十出头的东亚女急诊医生站在洗手池前，反复洗手，手指关节发红，镜中能看到她紧绷的下颌线，低位扎发，略皱白大褂，深灰内搭，冷白灯光，真人写实，电影剧照感，中景"
    },
    doubao: {
      title: "林晚 · 场景版 · 豆包",
      desc: "生活化细腻描述。",
      text: "深夜两点的小诊所里，一个三十出头的女急诊医生站在洗手池前反复搓手，手指发红，镜子里能看到她紧绷的脸部线条，头发随手扎起，穿白大褂和深灰针织衫，整个人很疲态但在强撑，真人写实，像现实题材电影剧照"
    }
  },
  emotion: {
    midjourney: {
      title: "林晚 · 情绪版 · Midjourney",
      desc: "通过姿态捕捉自责与压抑。",
      text: "A realistic live-action East Asian female ER doctor in her early thirties, slim, standing still after a failed rescue, tired eyes, jaw held tight, dark hair tied back loosely, slightly wrinkled white lab coat, deep gray knit top, suppressed guilt and emotional exhaustion, cold clinical light, intimate close-up, grounded film still realism"
    },
    flux: {
      title: "林晚 · 情绪版 · Flux",
      desc: "微表情级描述。",
      text: "Live-action East Asian female emergency doctor, early 30s, slim build, exhausted and emotionally restrained after a failed resuscitation, visible fatigue around the eyes, jaw tense, dark hair loosely tied back, wrinkled white lab coat over a dark gray sweater, guilt held under control, cold hospital light, realistic film still"
    },
    sdxl: {
      title: "林晚 · 情绪版 · SDXL",
      desc: "强调人物特写对比度。",
      text: "Positive:\nA live-action East Asian female ER doctor, early 30s, slim, tired eyes, dark circles, tense jawline, dark hair tied back casually, wrinkled white lab coat, emotionally suppressed guilt after a failed emergency rescue, cold clinical lighting, close-up film still realism.\n\nNegative:\nanime, illustration, glossy skin, over-beautified face, extra fingers, distorted hands, smiling, looking at camera"
    },
    jimeng: {
      title: "林晚 · 情绪版 · 即梦",
      desc: "精准中文情绪刻画。",
      text: "一位三十出头的东亚女急诊医生，刚经历失败抢救后的压抑与自责情绪，眼下疲劳感明显，下颌线发紧，低位扎发，略皱白大褂配深灰针织衫，冷白医院灯光下近景特写，情绪克制但明显沉重，真人写实，电影剧照风格"
    },
    kling: {
      title: "林晚 · 情绪版 · 可灵",
      desc: "侧重人物内心活动的视觉化。",
      text: "三十出头的东亚女医生近景特写，经历失败抢救后的强烈压抑和自责，眼周疲惫，下颌线紧绷，低位扎发，白大褂略皱，深灰针织内搭，冷白光，表情克制，真人写实，电影感近景"
    },
    doubao: {
      title: "林晚 · 情绪版 · 豆包",
      desc: "直观的情绪引导。",
      text: "一个三十出头的女急诊医生，在失败抢救后强压情绪，眼下很困倦，脸部线条紧绷，头发低扎，穿略皱的白大褂和深灰针织衫，近景，冷白灯光，情绪压抑自责，真人写实，现实电影剧照感"
    }
  }
};

const PLATFORMS: { id: Platform; name: string }[] = [
  { id: 'midjourney', name: 'Midjourney' },
  { id: 'flux', name: 'Flux' },
  { id: 'sdxl', name: 'SDXL' },
  { id: 'jimeng', name: '即梦' },
  { id: 'kling', name: '可灵' },
  { id: 'doubao', name: '豆包' }
];

const MODES: { id: Mode; name: string; icon: any }[] = [
  { id: 'base', name: '基础版', icon: User },
  { id: 'scene', name: '场景版', icon: Camera },
  { id: 'emotion', name: '情绪版', icon: Wind }
];

const SCRIPT_TEXT = `凌晨两点，旧城区小诊所还亮着灯。林晚，三十二岁，女，急诊医生，穿着皱了的白大褂，里面是深灰色针织衫，头发随手扎起，眼下有明显倦意。她刚结束一场失败的抢救，站在洗手池前反复搓手，指节发红，镜子里映出她发紧的下颌线。

门被推开，陈砚，三十五岁，男，刑警，黑色夹克上沾着夜雨，手里捏着一个透明证物袋。他没有立刻说话，只看着林晚。两人显然认识，但气氛紧绷。林晚没有回头，只说：“如果你是来问那孩子的事，我现在不想谈。”`;

export default function App() {
  const [activeMode, setActiveMode] = useState<Mode>('base');
  const [activePlatform, setActivePlatform] = useState<Platform>('midjourney');
  const [isCopied, setIsCopied] = useState(false);

  const currentPrompt = useMemo(() => PROMPT_DATA[activeMode][activePlatform], [activeMode, activePlatform]);

  const handleCopy = () => {
    navigator.clipboard.writeText(currentPrompt.text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FDFCFB] text-[#221A16] font-sans selection:bg-[#9F4F2F] selection:text-white">
      {/* 纹理背景 */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] z-[0]" 
           style={{ backgroundImage: 'linear-gradient(#221A16 1px, transparent 1px), linear-gradient(90deg, #221A16 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
      
      {/* 头部区域 */}
      <header className="relative z-10 border-b border-[#EAE1D6] bg-white/80 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#9F4F2F] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#9F4F2F]/20">
              <Zap size={20} fill="currentColor" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">灵犀剧镜</h1>
              <p className="text-xs text-[#6C5D53] font-medium uppercase tracking-widest">Character Consistency Workbench</p>
            </div>
          </div>
          <nav className="flex items-center gap-6 text-sm font-semibold text-[#6C5D53]">
            <a href="#" className="hover:text-[#9F4F2F] transition-colors">剧本分析</a>
            <a href="#" className="hover:text-[#9F4F2F] transition-colors">资产库</a>
            <a href="#" className="text-[#9F4F2F] border-b-2 border-[#9F4F2F] pb-1">提示词工作台</a>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* 左侧：角色与剧本分析 */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* 角色卡 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl border border-[#EAE1D6] p-6 shadow-sm shadow-[#382319]/5 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#9F4F2F]/5 rounded-bl-full -mr-10 -mt-10" />
              <div className="flex justify-between items-start mb-6 relative">
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-[#5A6540]/10 text-[#5A6540] text-[10px] font-bold tracking-wider uppercase mb-2">
                    {CHARACTER.tag}
                  </span>
                  <h2 className="text-3xl font-bold font-serif">{CHARACTER.name}</h2>
                </div>
                <div className="w-12 h-12 bg-[#F7F3EE] rounded-2xl flex items-center justify-center text-[#9F4F2F]">
                  <User size={24} />
                </div>
              </div>

              <div className="space-y-4">
                <p className="text-sm leading-relaxed text-[#6C5D53]">
                  {CHARACTER.description}
                </p>
                
                <div className="space-y-2">
                  <h3 className="text-xs font-bold text-[#9F4F2F] uppercase tracking-wider flex items-center gap-2">
                    <Layers size={14} /> 核心锚点 (Consistency Anchors)
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {CHARACTER.anchors.map((anchor, i) => (
                      <span key={i} className="px-2 py-1 bg-[#F9F7F4] border border-[#EAE1D6] rounded-md text-[11px] text-[#221A16] font-medium">
                        {anchor}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-4 bg-[#F9F7F4] rounded-2xl border border-dashed border-[#EAE1D6] text-xs leading-relaxed text-[#6C5D53]">
                  <strong>复用口令：</strong> {CHARACTER.details}
                </div>
              </div>
            </motion.div>

            {/* 剧本原文镜像 */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-[#221A16] rounded-3xl p-6 text-[#F7F3EE] shadow-xl shadow-[#221A16]/20"
            >
              <div className="flex items-center gap-2 mb-4 text-[#9F4F2F]">
                <FileText size={18} />
                <h3 className="text-sm font-bold uppercase tracking-widest">剧本原文镜像</h3>
              </div>
              <div className="text-sm leading-relaxed font-serif opacity-90 h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                {SCRIPT_TEXT.split('\n\n').map((para, i) => (
                  <p key={i} className="mb-4">{para}</p>
                ))}
              </div>
            </motion.div>

          </div>

          {/* 右侧：提示词工作台 */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-[2rem] border border-[#EAE1D6] shadow-sm overflow-hidden flex flex-col h-full">
              
              {/* 控制栏 */}
              <div className="p-8 border-b border-[#F7F3EE]">
                <div className="flex flex-col md:flex-row gap-6 md:items-center justify-between">
                  <div className="space-y-4">
                    <h2 className="text-xs font-bold text-[#9F4F2F] uppercase tracking-[0.2em] flex items-center gap-2">
                      <Zap size={14} fill="currentColor" /> 提示词渲染模式
                    </h2>
                    <div className="flex gap-2">
                      {MODES.map((mode) => (
                        <button
                          key={mode.id}
                          onClick={() => setActiveMode(mode.id)}
                          className={`
                            px-5 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 transition-all duration-300
                            ${activeMode === mode.id 
                              ? 'bg-[#9F4F2F] text-white shadow-lg shadow-[#9F4F2F]/30 scale-105' 
                              : 'bg-[#F9F7F4] text-[#6C5D53] hover:bg-[#EAE1D6] border border-transparent'}
                          `}
                        >
                          <mode.icon size={16} />
                          {mode.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h2 className="text-xs font-bold text-[#6C5D53] uppercase tracking-[0.2em] flex items-center gap-2">
                      <Layout size={14} /> 适配生图平台
                    </h2>
                    <div className="flex flex-wrap gap-2">
                      {PLATFORMS.map((plat) => (
                        <button
                          key={plat.id}
                          onClick={() => setActivePlatform(plat.id)}
                          className={`
                            px-4 py-2 rounded-xl text-xs font-bold transition-all
                            ${activePlatform === plat.id
                              ? 'bg-[#221A16] text-[#F7F3EE] shadow-md'
                              : 'bg-white text-[#6C5D53] border border-[#EAE1D6] hover:border-[#9F4F2F]'}
                          `}
                        >
                          {plat.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* 内容展示区 */}
              <div className="flex-1 p-8 bg-[#F9F7F4]/50">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activeMode}-${activePlatform}`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <div className="bg-white rounded-3xl p-6 border border-[#EAE1D6] shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h3 className="text-xl font-bold flex items-center gap-2">
                          {currentPrompt.title}
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#9F4F2F]/10 text-[#9F4F2F]">Stable</span>
                        </h3>
                        <p className="text-sm text-[#6C5D53] mt-1">{currentPrompt.desc}</p>
                      </div>
                      <button 
                        onClick={handleCopy}
                        className={`
                          flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold transition-all
                          ${isCopied ? 'bg-[#5A6540] text-white' : 'bg-[#221A16] text-white hover:bg-[#3D2E27] active:scale-95'}
                        `}
                      >
                        {isCopied ? <Check size={18} /> : <Clipboard size={18} />}
                        {isCopied ? '已复制到剪贴板' : '复制核心提示词'}
                      </button>
                    </div>

                    <div className="relative group">
                      <div className="absolute -inset-1 bg-gradient-to-r from-[#9F4F2F] to-[#5A6540] rounded-[2rem] opacity-0 group-hover:opacity-10 transition duration-500 blur-xl" />
                      <pre className="relative p-8 rounded-[2rem] bg-[#1a1411] text-[#EADDCF] font-mono text-base leading-relaxed whitespace-pre-wrap h-[360px] overflow-y-auto custom-scrollbar border border-white/5 shadow-2xl">
                        {currentPrompt.text}
                      </pre>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* 底部小贴士 */}
              <div className="p-5 border-t border-[#F7F3EE] bg-white flex items-center gap-3 text-[#6C5D53]">
                <div className="w-8 h-8 rounded-full bg-[#F7F3EE] flex items-center justify-center text-[#9F4F2F]">
                  <Info size={16} />
                </div>
                <p className="text-[11px] font-medium">
                  <strong>一致性维护建议：</strong> 正在锁定“林晚”的清瘦身形与疲惫基调，跨平台切换时已自动保留核心视觉锚点。
                </p>
              </div>

            </div>
          </div>
        </div>
      </main>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(159, 79, 47, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar:hover::-webkit-scrollbar-thumb {
          background: rgba(159, 79, 47, 0.4);
        }
      `}</style>
    </div>
  );
}
