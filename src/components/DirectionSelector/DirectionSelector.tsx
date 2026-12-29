import React, { useState, useEffect, useRef, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { fadeInUp, entranceStagger } from "@/utils/animations";
import { useAppStore } from "@/store/useAppStore";
import { CheckIcon, ChevronIcon } from "@/components/icons";
import type { ConversionDirection } from "@/types";

const DIRECTION_OPTIONS: { value: "t2s" | "s2t"; label: string }[] = [
  { value: "t2s", label: "繁体转简体" },
  { value: "s2t", label: "简体转繁体" },
];

/** 简体只有一种规范，地区/用词只在简转繁端提供 4 种预设。 */
const VARIANT_OPTIONS: { value: ConversionDirection; label: string }[] = [
  { value: "s2t", label: "通用" },
  { value: "s2tw", label: "台湾" },
  { value: "s2hk", label: "香港" },
  { value: "s2twp", label: "习惯用语" },
];

const VARIANT_TAG: Partial<Record<ConversionDirection, string>> = {
  s2tw: "台湾",
  s2hk: "香港",
  s2twp: "习惯用语",
};

/**
 * 📦 DirectionSelector - 转换方向选择「容器组件」
 * 保留原两段滑动玻璃胶囊；仅「简体转繁体」带常驻微标 ⌄ 与竖排地区菜单。
 */
const DirectionSelector = React.memo(() => {
  const direction = useAppStore((s) => s.direction);
  const setDirection = useAppStore((s) => s.setDirection);
  const [activePosition, setActivePosition] = useState({ x: 0, width: 0 });
  const [menuOpen, setMenuOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  // 客户端挂载标记（hydration 安全，避免首屏动画突变）
  const isMounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const variantTag = VARIANT_TAG[direction];

  // 获取激活项的位置信息（5 种模式映射到两段滑块）
  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      const family = direction === "t2s" ? "t2s" : "s2t";
      const activeElement = document.querySelector(`[data-direction="${family}"]`);
      if (activeElement) {
        const { offsetLeft, offsetWidth } = activeElement as HTMLElement;
        setActivePosition({ x: offsetLeft, width: offsetWidth });
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [direction]);

  // 点击外部或按 Esc 关闭地区菜单
  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // 切换方向：繁转简固定 t2s；已处于简转繁时再点滑块直接开关地区菜单
  const handleDirectionChange = (dir: "t2s" | "s2t") => {
    if (dir === "s2t" && direction !== "t2s") {
      setMenuOpen((open) => !open);
      return;
    }
    setMenuOpen(false);
    if (dir === "t2s") {
      setDirection("t2s");
    } else {
      setDirection(direction === "t2s" ? "s2t" : direction);
    }
    const activeElement = document.querySelector(`[data-direction="${dir}"]`);
    if (activeElement) {
      const { offsetLeft, offsetWidth } = activeElement as HTMLElement;
      setActivePosition({ x: offsetLeft, width: offsetWidth });
    }
  };

  const toggleMenu = (e: React.MouseEvent | React.KeyboardEvent) => {
    e.stopPropagation();
    if (direction === "t2s") {
      // 从繁转简直接点开地区菜单时先切到简转繁，保证菜单里始终有选中项
      handleDirectionChange("s2t");
      setMenuOpen(true);
    } else {
      setMenuOpen((open) => !open);
    }
  };

  return (
    <motion.div
      variants={fadeInUp(entranceStagger.direction)}
      initial="hidden"
      animate="visible"
      className="mb-8 relative z-30"
      role="group"
      aria-label="选择转换方向"
      ref={containerRef}
    >
      <div className="glass-segment relative rounded-xl p-1">
        {/* 流动背景效果 */}
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-sky-400/10 to-indigo-400/10 dark:from-sky-500/10 dark:to-indigo-500/15"
            animate={{
              backgroundPosition: ["0% 0%", "100% 100%"],
            }}
            transition={{
              duration: 8,
              ease: "linear",
              repeat: Infinity,
              repeatType: "reverse",
            }}
          />
        </div>

        {/* 激活状态指示器 */}
        <AnimatePresence>
          <motion.div
            className="glass-segment-thumb absolute top-1 bottom-1 rounded-lg z-0"
            initial={isMounted ? false : { x: activePosition.x, width: activePosition.width }}
            animate={{
              x: activePosition.x,
              width: activePosition.width,
            }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
          />
        </AnimatePresence>

        <div className="relative flex z-10">
          {DIRECTION_OPTIONS.map((option) => {
            const active = direction === option.value || (option.value === "s2t" && !!variantTag);
            return (
              <motion.button
                key={option.value}
                type="button"
                data-direction={option.value}
                aria-label={option.label}
                aria-pressed={active}
                className={`direction-btn relative flex-1 py-3 px-6 rounded-lg text-center cursor-pointer select-none font-medium tracking-[0.01em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                  active
                    ? "text-blue-600 dark:text-blue-300 font-semibold"
                    : "text-gray-600 dark:text-gray-300 hover:text-gray-800 dark:hover:text-gray-100"
                } transition-colors duration-200`}
                onClick={() => handleDirectionChange(option.value)}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.03 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <span className="inline-flex items-center justify-center gap-1.5">
                  <span>{option.label}</span>
                  <AnimatePresence initial={false}>
                    {option.value === "s2t" && variantTag && (
                      <motion.span
                        key={variantTag}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.16 }}
                        className="direction-variant-tag"
                      >
                        {variantTag}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {option.value === "s2t" && (
                    <span
                      role="button"
                      tabIndex={0}
                      aria-label="选择简体转繁体的地区与用词"
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      data-custom={!!variantTag}
                      className="direction-caret"
                      onClick={toggleMenu}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") toggleMenu(e);
                      }}
                    >
                      <ChevronIcon className="w-4 h-4" />
                      <i className="direction-caret-dot" />
                    </span>
                  )}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* 竖排地区菜单（仅简体转繁体） */}
        <AnimatePresence>
          {menuOpen && (
            <motion.div
              role="listbox"
              aria-label="简体转繁体 · 地区 / 用词"
              className="glass-popover absolute right-1 top-[calc(100%+10px)] z-50 w-44 rounded-2xl p-1.5 origin-top-right"
              initial={{ opacity: 0, y: -6, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.985 }}
              transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className="glass-popover-title">简体转繁体 · 地区 / 用词</div>
              {VARIANT_OPTIONS.map((option) => {
                const selected = direction === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    className={`glass-popover-item ${selected ? "glass-popover-item-active" : ""}`}
                    onClick={() => {
                      setDirection(option.value);
                      setMenuOpen(false);
                    }}
                  >
                    <span>{option.label}</span>
                    {selected && <CheckIcon className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
});

export default DirectionSelector;
