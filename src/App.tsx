/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  User, 
  Calendar, 
  ChevronRight, 
  Sparkles, 
  Home, 
  Utensils, 
  Trash2, 
  DoorOpen, 
  Church, 
  Palette,
  Phone,
  MessageCircle,
  Info
} from 'lucide-react';
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { 
  calculateBatTrach, 
  cn, 
  type Gender, 
  type Direction, 
  type FengShuiResult 
} from './lib/lunarUtils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const COLOR_MATERIAL_MAP: Record<string, string> = {
  "Kim": "Màu trắng, xám, vàng nhạt. Vật liệu kim loại, đá marble.",
  "Mộc": "Màu xanh lá, xanh biển, nâu gỗ. Vật liệu gỗ tự nhiên.",
  "Thủy": "Màu đen, xanh đậm, trắng. Vật liệu kính, mặt đá đen.",
  "Hỏa": "Màu đỏ, cam (điểm nhấn), xanh lá. Vật liệu gỗ.",
  "Thổ": "Màu vàng đất, nâu, đỏ. Vật liệu gốm sứ, gạch, đá nội thất."
};

export default function App() {
  const [formData, setFormData] = useState({
    birthDate: '',
    gender: 'Nam' as Gender,
    houseDirection: 'Đông' as Direction,
  });

  const [result, setResult] = useState<FengShuiResult | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const directions: Direction[] = [
    'Đông', 'Tây', 'Nam', 'Bắc', 
    'Đông Bắc', 'Đông Nam', 'Tây Bắc', 'Tây Nam'
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.birthDate) return;

    setIsAnalyzing(true);
    const fsResult = calculateBatTrach(new Date(formData.birthDate), formData.gender);
    setResult(fsResult);

    try {
      const prompt = `
        Hãy đóng vai chuyên gia phong thủy Bát Trạch. 
        Phân tích phong thủy cho gia chủ:
        - Ngày sinh: ${formData.birthDate}
        - Giới tính: ${formData.gender}
        - Cung Mệnh: ${fsResult.cungMenh} (${fsResult.hanh})
        - Nhóm: ${fsResult.nhom}
        - Hướng nhà hiện tại: ${formData.houseDirection}
        
        Dựa trên nguyên tắc Bát Trạch, hãy đưa ra lời khuyên ngắn gọn, súc tích cho:
        1. Hướng Bếp (Nguyên tắc: Tọa hung hướng cát).
        2. Hướng Nhà Vệ Sinh (Nguyên tắc: Tọa hung trấn điềm xấu).
        3. Hướng Cửa Chính (Sự phù hợp giữa hướng nhà hiện tại và mệnh).
        4. Hướng Bàn Thờ (Đón tài lộc).
        5. Màu sắc chủ đạo (Ngũ hành tương sinh).

        Yêu cầu: Trình bày bằng tiếng Việt, phong cách chuyên nghiệp, hiện đại.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: prompt,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
        }
      });

      setAiAnalysis(response.text || '');
    } catch (error) {
      console.error('AI Analysis Error:', error);
      setAiAnalysis('Xin lỗi, hệ thống AI đang bận. Bạn có thể xem kết quả tính toán cơ bản bên dưới.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-brand-bg/80 backdrop-blur-md border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-brand-accent flex items-center justify-center glow-cyan">
              <Compass className="text-brand-bg w-6 h-6" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white">
              Dluxhome<span className="text-brand-accent text-neon">.phongthuy</span>
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-brand-text-sub">
            <a href="#" className="hover:text-brand-accent transition-colors">Trang chủ</a>
            <a href="#" className="hover:text-brand-accent transition-colors">Dịch vụ</a>
            <a href="#" className="hover:text-brand-accent transition-colors">Kiến thức</a>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-3xl mx-auto w-full px-6 py-12">
        <div className="flex flex-col gap-12">
          {/* Top: Form */}
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 text-center"
          >
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold leading-tight">
                Khám phá <span className="text-brand-accent text-neon">Phong Thủy</span> <br />
                Tổ ấm của bạn
              </h2>
              <p className="text-brand-text-sub text-lg max-w-md mx-auto">
                Công cụ phân tích Bát Trạch chuyên sâu giúp bạn kiến tạo không gian bếp hài hòa, đón tài lộc và bình an.
              </p>
            </div>

            <form onSubmit={handleAnalyze} className="glass-card-neon space-y-6 relative overflow-hidden text-left">
              {/* Decorative neon glow inside form */}
              <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-accent/20 rounded-full blur-[50px] pointer-events-none" />
              
              <div className="space-y-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2 text-brand-text-sub">
                      <Calendar size={16} /> Ngày sinh
                    </label>
                    <input
                      type="date"
                      name="birthDate"
                      required
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors [color-scheme:dark]"
                      value={formData.birthDate}
                      onChange={handleInputChange}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2 text-brand-text-sub">
                      <User size={16} /> Giới tính
                    </label>
                    <div className="flex gap-4 h-[50px] items-center">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Nam"
                          checked={formData.gender === 'Nam'}
                          onChange={handleInputChange}
                          className="w-4 h-4 accent-brand-accent"
                        />
                        <span>Nam</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="gender"
                          value="Nữ"
                          checked={formData.gender === 'Nữ'}
                          onChange={handleInputChange}
                          className="w-4 h-4 accent-brand-accent"
                        />
                        <span>Nữ</span>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2 text-brand-text-sub">
                    <Compass size={16} /> Hướng nhà hiện tại
                  </label>
                  <select
                    name="houseDirection"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    value={formData.houseDirection}
                    onChange={handleInputChange}
                  >
                    {directions.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="submit"
                disabled={isAnalyzing}
                className="w-full bg-brand-accent text-brand-bg font-bold py-4 rounded-xl flex items-center justify-center gap-2 glow-cyan glow-cyan-hover transition-all disabled:opacity-50 disabled:cursor-not-allowed mt-4"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-brand-bg/30 border-t-brand-bg rounded-full animate-spin" />
                    ĐANG PHÂN TÍCH...
                  </>
                ) : (
                  <>
                    Dluxhome.phong thủy phân tích ngay <Sparkles size={18} />
                  </>
                )}
              </button>
            </form>
          </motion.div>

          {/* Bottom: Results */}
          <div className="relative">
            <AnimatePresence mode="wait">
              {!result && !isAnalyzing ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4 p-12 border-2 border-dashed border-white/10 rounded-3xl"
                >
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                    <Info className="text-brand-text-sub w-10 h-10" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-xl font-semibold">Chưa có dữ liệu phân tích</h3>
                    <p className="text-brand-text-sub max-w-xs">
                      Vui lòng nhập thông tin bên trái để AI bắt đầu tính toán phong thủy cho bạn.
                    </p>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {/* Summary Card */}
                  <div className="glass-card-neon bg-brand-accent/10">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-2xl font-bold text-brand-accent text-neon">Kết quả Cung Mệnh</h3>
                      <div className="px-3 py-1 rounded-full bg-brand-accent/20 text-brand-accent text-xs font-bold uppercase tracking-wider">
                        {result?.nhom}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-brand-text-sub uppercase">Cung Mệnh</p>
                        <p className="text-2xl font-bold">{result?.cungMenh}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-xs text-brand-text-sub uppercase">Hành</p>
                        <p className="text-2xl font-bold">{result?.hanh}</p>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-card-neon bg-[#0A1F29] border-brand-accent/30 p-6 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">🔥</span>
                            <h3 className="text-brand-accent font-semibold">Hướng Bếp & Cung Mệnh</h3>
                        </div>
                        <p className="text-sm text-brand-text-sub leading-relaxed">
                            Gia chủ thuộc cung <b>{result?.cungMenh}</b> ({result?.nhom}, hành {result?.hanh}).<br/><br/>
                            <b>Hướng tốt nên quay mặt bếp:</b> {result?.huongTot.join(', ')}.<br/>
                            <b>Vị trí đặt bếp (Tọa):</b> Nên đặt tại các hướng xấu ({result?.huongXau.join(', ')}) để thiêu đốt điềm rủi.
                        </p>
                    </div>

                    <div className="glass-card-neon bg-[#0A1F29] border-brand-accent/30 p-6 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">🎨</span>
                            <h3 className="text-brand-accent font-semibold">Màu sắc & Chất liệu</h3>
                        </div>
                        <p className="text-sm text-brand-text-sub leading-relaxed">
                            Dựa trên mệnh <b>{result?.hanh}</b>, không gian bếp nên sử dụng:<br/><br/>
                            <b>Màu sắc & Chất liệu:</b> {result?.hanh ? COLOR_MATERIAL_MAP[result.hanh] : ''}<br/>
                            <b>Lưu ý:</b> Ưu tiên các bề mặt bền vững, tương sinh với bản mệnh để gia tăng vượng khí.
                        </p>
                    </div>

                    <div className="glass-card-neon bg-[#0A1F29] border-brand-accent/30 p-6 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">💧</span>
                            <h3 className="text-brand-accent font-semibold">Thủy Hỏa Bất Tương Dung</h3>
                        </div>
                        <p className="text-sm text-brand-text-sub leading-relaxed">
                            • Khoảng cách bếp và chậu rửa tối thiểu <b>60cm</b>.<br/>
                            • Tránh đặt bếp kẹp giữa tủ lạnh và bồn rửa.<br/>
                            • Không đặt đối diện cửa nhà vệ sinh.
                        </p>
                    </div>

                    <div className="glass-card-neon bg-[#0A1F29] border-brand-accent/30 p-6 rounded-2xl">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="text-2xl">🚫</span>
                            <h3 className="text-brand-accent font-semibold">Điều Tối Kỵ</h3>
                        </div>
                        <ul className="text-sm text-brand-text-sub space-y-2">
                            <li>• <b>Tránh Lộ Cốt:</b> Không đối diện cửa chính.</li>
                            <li>• <b>Xà Ngang:</b> Không đặt bếp dưới xà nhà.</li>
                            <li>• <b>Thế tựa:</b> Bếp phải sát tường vững chắc.</li>
                        </ul>
                    </div>
                  </div>

                  {/* AI Deep Analysis */}
                  {aiAnalysis && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="glass-card border-brand-accent/30 bg-gradient-to-br from-brand-accent/5 to-transparent"
                    >
                      <div className="flex items-center gap-2 mb-4">
                        <Sparkles className="text-brand-accent animate-pulse" size={20} />
                        <h4 className="font-bold text-brand-accent">AI Phân Tích Chuyên Sâu</h4>
                      </div>
                      <div className="text-brand-text-sub text-sm leading-relaxed whitespace-pre-line">
                        {aiAnalysis}
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white/5 border-t border-white/10 py-12 px-6">
        <div className="max-w-3xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left space-y-2">
            <p className="text-lg font-semibold">Tư vấn chuyên sâu từ Kiến trúc sư D’Luxhome</p>
            <p className="text-brand-text-sub text-sm">Hotline: 0896585666</p>
          </div>
          <div className="flex flex-wrap justify-center gap-4">
            <a 
              href="tel:0896585666" 
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-6 py-3 rounded-full transition-colors text-sm font-bold"
            >
              <Phone size={18} /> GỌI NGAY
            </a>
            <a 
              href="https://zalo.me/g/ccwmkinkmwijqv9h7lwz" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-2 bg-brand-accent text-brand-bg px-6 py-3 rounded-full glow-cyan glow-cyan-hover transition-all text-sm font-bold"
            >
              <MessageCircle size={18} /> LIÊN HỆ ZALO
            </a>
          </div>
        </div>
        <div className="max-w-3xl mx-auto mt-12 pt-8 border-t border-white/5 text-center text-xs text-brand-text-sub">
          &copy; {new Date().getFullYear()} Dluxhome.phongthuy. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function ResultCard({ icon, title, content }: { icon: React.ReactNode, title: string, content: string }) {
  return (
    <div className="glass-card hover:border-brand-accent/30 transition-colors group">
      <div className="flex items-start gap-4">
        <div className="p-3 rounded-xl bg-white/5 group-hover:bg-brand-accent/10 transition-colors">
          {icon}
        </div>
        <div className="space-y-1">
          <h4 className="font-bold text-sm">{title}</h4>
          <p className="text-xs text-brand-text-sub leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
}
