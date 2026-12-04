import React, { useRef, useState } from 'react';
import { ArrowUpRight, Compass, Lock, RotateCcw } from 'lucide-react';
import { AnimatePresence, motion, useSpring } from 'motion/react';
import { CHANNELS } from '../../data/channels';
import { PORTFOLIO_ASSETS } from '../../data/assets';
import {
  type AvatarPoseKey,
  resolveAvatarPoseKey,
  resolvePointerDirection,
} from '../../utils/portfolioLogic';
import { useLanguage } from '../../context/LanguageContext';
import { useFinePointer } from '../../hooks/useFinePointer';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import type { ChannelDirection, ChannelItem } from '../../types/portfolio';
import { TextReveal, WriteText } from '../../components/animations/TextReveal';
import { MOTION_EASE, RevealBlock } from '../../components/animations/MotionPrimitives';
import { SpotlightCard } from '../../components/animations/SpotlightCard';
import { Image } from '../../components/media/Image';

const POSE_ORDER: { key: AvatarPoseKey; label: { en: string; ar: string }; yawDeg: number }[] = [
  { key: 'left', label: { en: 'Left', ar: 'يسار' }, yawDeg: -12 },
  { key: 'q3-left', label: { en: '3/4 L', ar: '٣/٤ يسار' }, yawDeg: -6 },
  { key: 'front', label: { en: 'Front', ar: 'أمام' }, yawDeg: 0 },
  { key: 'q3-right', label: { en: '3/4 R', ar: '٣/٤ يمين' }, yawDeg: 6 },
  { key: 'right', label: { en: 'Right', ar: 'يمين' }, yawDeg: 12 },
];

const DIRECTION_TILT: Record<
  ChannelDirection,
  { rx: number; ry: number; tx: number; ty: number; glowAngle: number }
> = {
  center: { rx: 0, ry: 0, tx: 0, ty: 0, glowAngle: 0 },
  top: { rx: 10, ry: 0, tx: 0, ty: -9, glowAngle: -90 },
  'top-right': { rx: 7, ry: 10, tx: 8, ty: -7, glowAngle: -45 },
  right: { rx: 0, ry: 12, tx: 10, ty: 0, glowAngle: 0 },
  'bottom-right': { rx: -7, ry: 10, tx: 8, ty: 7, glowAngle: 45 },
  bottom: { rx: -10, ry: 0, tx: 0, ty: 9, glowAngle: 90 },
  'bottom-left': { rx: -7, ry: -10, tx: -8, ty: 7, glowAngle: 135 },
  left: { rx: 0, ry: -12, tx: -10, ty: 0, glowAngle: 180 },
  'top-left': { rx: 7, ry: -10, tx: -8, ty: -7, glowAngle: -135 },
};

const DIRECTION_LABELS: Record<ChannelDirection, { en: string; ar: string }> = {
  center: { en: 'Center · Front Pose', ar: 'المركز · النظرة الأمامية' },
  top: { en: 'Top · Sofian Amr', ar: 'الأعلى · سفيان عمرو' },
  'top-right': { en: '3/4 Right · Sofian Program', ar: '٣/٤ يمين · سفيان بروجرام' },
  right: { en: 'Right Profile · Sofian Creator', ar: 'اليمين · سفيان كريتور' },
  'bottom-right': { en: '3/4 Right', ar: '٣/٤ يمين' },
  bottom: { en: 'Bottom · Sofian Fitness', ar: 'الأسفل · سفيان فيتنس' },
  'bottom-left': { en: '3/4 Left', ar: '٣/٤ يسار' },
  left: { en: 'Left Profile · Sofian Marketing', ar: 'اليسار · سفيان ماركتنج' },
  'top-left': { en: '3/4 Left', ar: '٣/٤ يسار' },
};

export const ChannelsPage: React.FC = () => {
  const { isRtl, t } = useLanguage();
  const finePointer = useFinePointer();
  const reducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const topChannel = CHANNELS.find((c) => c.position === 'top')!;
  const rightChannel = CHANNELS.find((c) => c.position === 'right')!;
  const leftChannel = CHANNELS.find((c) => c.position === 'left')!;
  const bottomChannel = CHANNELS.find((c) => c.position === 'bottom')!;
  const futureChannel = CHANNELS.find((c) => c.position === 'future')!;

  const [activeChannel, setActiveChannel] = useState<ChannelItem>(topChannel);
  const [gazeDirection, setGazeDirection] = useState<ChannelDirection>('top');
  const [poseKey, setPoseKey] = useState<AvatarPoseKey>('front');
  const [lockedByChoice, setLockedByChoice] = useState(false);

  // Smooth spring motion drives 3D perspective head swivel across the 5 turnaround angles
  const springCfg = { stiffness: 210, damping: 22, mass: 0.65 };
  const rotateX = useSpring(DIRECTION_TILT.top.rx, springCfg);
  const rotateY = useSpring(DIRECTION_TILT.top.ry, springCfg);
  const translateX = useSpring(DIRECTION_TILT.top.tx, springCfg);
  const translateY = useSpring(DIRECTION_TILT.top.ty, springCfg);

  const applyTilt = (tilt: { rx: number; ry: number; tx: number; ty: number }) => {
    if (reducedMotion) return;
    rotateX.set(tilt.rx);
    rotateY.set(tilt.ry);
    translateX.set(tilt.tx);
    translateY.set(tilt.ty);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!finePointer || reducedMotion || lockedByChoice || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    const dir = resolvePointerDirection(nx, ny);
    const nextPose = resolveAvatarPoseKey(dir, nx);
    setGazeDirection(dir);
    setPoseKey(nextPose);
    applyTilt({
      rx: -ny * 10,
      ry: nx * 14,
      tx: nx * 10,
      ty: ny * 9,
    });
  };

  const handlePointerLeave = () => {
    if (finePointer && !lockedByChoice) {
      setGazeDirection('center');
      setPoseKey('front');
      applyTilt(DIRECTION_TILT.center);
    }
  };

  const selectChannel = (channel: ChannelItem, lock = false) => {
    setActiveChannel(channel);
    setGazeDirection(channel.direction);
    setPoseKey(resolveAvatarPoseKey(channel.direction));
    applyTilt(DIRECTION_TILT[channel.direction]);
    if (lock) setLockedByChoice(true);
  };

  const selectManualPose = (pose: AvatarPoseKey) => {
    const dirMap: Record<AvatarPoseKey, ChannelDirection> = {
      left: 'left',
      'q3-left': 'top-left',
      front: 'center',
      'q3-right': 'top-right',
      right: 'right',
    };
    const channelMatch =
      pose === 'left'
        ? leftChannel
        : pose === 'right'
          ? rightChannel
          : pose === 'q3-right'
            ? futureChannel
            : topChannel;
    const nextDir = dirMap[pose];
    setActiveChannel(channelMatch);
    setGazeDirection(nextDir);
    setPoseKey(pose);
    setLockedByChoice(true);
    applyTilt(DIRECTION_TILT[nextDir]);
  };

  const renderChannelNode = (channel: ChannelItem, positionLabel: { en: string; ar: string }) => {
    const isSelected = activeChannel.id === channel.id;
    const isComingSoon = channel.status === 'coming_soon';

    return (
      <SpotlightCard className="h-full rounded-2xl">
        <motion.div
          dir={isRtl ? 'rtl' : 'ltr'}
          whileHover={
            reducedMotion || !finePointer
              ? undefined
              : { y: -3, transition: { duration: 0.2, ease: MOTION_EASE } }
          }
          whileTap={
            reducedMotion
              ? undefined
              : { scale: 0.985, transition: { duration: 0.12, ease: MOTION_EASE } }
          }
          onMouseEnter={() => {
            if (finePointer && !lockedByChoice) selectChannel(channel, false);
          }}
          onFocus={() => selectChannel(channel, false)}
          className={`relative z-[2] h-full rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-[background-color,border-color,box-shadow,color] duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isSelected
              ? 'border-[#D98E2B] bg-[#1A1A1A] text-[#F7F3EC] shadow-lg'
              : 'border-[#1A1A1A]/15 bg-[#FFFFFF] text-[#1A1A1A] [@media(hover:hover)]:hover:border-[#D98E2B] [@media(hover:hover)]:hover:shadow-md'
          }`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs mb-2">
              <span className={isSelected ? 'text-[#D98E2B]' : 'text-[#8A8378]'}>
                {t(positionLabel)}
              </span>
              <span className={`font-semibold ${isComingSoon ? 'text-[#8A8378]' : 'text-[#D98E2B]'}`}>
                {isComingSoon
                  ? t({ en: 'Coming Soon', ar: 'قريباً' })
                  : t({ en: 'Active', ar: 'نشط' })}
              </span>
            </div>

            <button
              type="button"
              onClick={() => selectChannel(channel, true)}
              className="w-full text-start space-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B]"
            >
              <h2 className="text-base sm:text-xl font-bold tracking-tight">{t(channel.name)}</h2>
              <p className={`text-xs leading-relaxed ${isSelected ? 'text-[#F7F3EC]/75' : 'text-[#8A8378]'}`}>
                {t(channel.tagline)}
              </p>
            </button>
          </div>

          <div className="mt-3 sm:mt-4 pt-3 border-t border-current/10">
            {channel.url ? (
              <a
                href={channel.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`group editorial-underline inline-flex items-center gap-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'text-[#D98E2B] [@media(hover:hover)]:hover:text-[#FFFFFF]'
                    : 'text-[#1A1A1A] [@media(hover:hover)]:hover:text-[#D98E2B]'
                }`}
              >
                <span>{t({ en: 'Open Facebook Page', ar: 'زيارة الصفحة الرسمية' })}</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 [@media(hover:hover)]:group-hover:translate-x-0.5 [@media(hover:hover)]:group-hover:-translate-y-0.5" />
              </a>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs text-[#8A8378]">
                <Lock className="w-3.5 h-3.5" />
                <span>{t({ en: 'No link yet — Launching soon', ar: 'قيد التحضير — قريباً' })}</span>
              </span>
            )}
          </div>
        </motion.div>
      </SpotlightCard>
    );
  };

  return (
    <div className="bg-[#F7F3EC] text-[#1A1A1A] pt-24 sm:pt-28 pb-16 sm:pb-24 px-4 sm:px-6 overflow-x-clip">
      <div className="max-w-[1360px] mx-auto space-y-7 sm:space-y-10">
        <header className="max-w-3xl space-y-2.5 sm:space-y-3">
          <div className="text-xs font-semibold text-[#D98E2B]">
            {t({ en: 'Interactive 3D Channel Hub', ar: 'مركز القنوات التفاعلي ثلاثي الأبعاد' })}
          </div>
          <TextReveal immediate>
            <h1 className="text-[1.9rem] sm:text-5xl font-bold tracking-tight leading-[1.22] sm:leading-[1.12] editorial-balance">
              {t({
                en: 'Follow the voice that fits your goal.',
                ar: 'اختر المسار والقناة الأقرب لاهتمامك.',
              })}
            </h1>
          </TextReveal>
          <WriteText
            as="p"
            immediate
            delay={0.18}
            text={t({
              en: 'Move your pointer or tap any channel around Sofian’s 5-angle 3D portrait to watch him turn toward each platform.',
              ar: 'حرّك المؤشر أو اختر أي قناة ليلتفت وجه سفيان تلقائياً بالاتجاه ثلاثي الأبعاد نحو كل قناة.',
            })}
            className="text-sm sm:text-base text-[#1A1A1A]/75 leading-relaxed"
          />
        </header>

        {/* Interactive Central 3D Turntable Avatar Hub Stage */}
        <section
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          data-testid="channel-hub-stage"
          className="rounded-3xl border border-[#1A1A1A]/15 bg-[#FFFFFF] p-4 sm:p-7 lg:p-10 shadow-sm"
        >
          {/* Fixed spatial compass dir-ltr-lock ensures Left stays physical Left and Right stays physical Right in AR & EN */}
          <div
            dir="ltr"
            className="dir-ltr-lock grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-6 items-stretch lg:items-center"
          >
            {/* CENTRAL INTERACTIVE 5-ANGLE 3D AVATAR STAGE */}
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 lg:col-start-5 lg:row-start-2 order-1 lg:order-3 flex flex-col items-center justify-center py-2 sm:py-3">
              <div
                className="relative w-48 h-48 sm:w-64 sm:h-64 flex items-center justify-center"
                style={{ perspective: 900 }}
              >
                {/* Slow rotating architectural dashed meridian */}
                <motion.div
                  aria-hidden="true"
                  animate={reducedMotion ? undefined : { rotate: 360 }}
                  transition={{ duration: 52, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-[#D98E2B]/40"
                />

                {/* Accent Directional Focal Ring */}
                <div
                  aria-hidden="true"
                  className="absolute inset-2.5 sm:inset-3 rounded-full border transition-colors duration-300"
                  style={{ borderColor: activeChannel.accentHex }}
                />

                {/* Soft rotating directional orbital indicator dot around dome */}
                <motion.div
                  aria-hidden="true"
                  animate={
                    reducedMotion
                      ? undefined
                      : { rotate: DIRECTION_TILT[gazeDirection].glowAngle }
                  }
                  transition={{ type: 'spring', stiffness: 180, damping: 20 }}
                  className="absolute inset-2 sm:inset-2.5 rounded-full pointer-events-none"
                >
                  <span className="absolute top-1/2 -end-1.5 -translate-y-1/2 w-3 h-3 rounded-full bg-[#D98E2B] ring-4 ring-[#FFFFFF] shadow" />
                </motion.div>

                {/* Pre-mounted 5-Pose 3D Avatar Frame (Zero flicker between angles!) */}
                <motion.div
                  data-testid="avatar-3d-frame"
                  data-pose={poseKey}
                  style={
                    reducedMotion
                      ? undefined
                      : {
                          rotateX,
                          rotateY,
                          x: translateX,
                          y: translateY,
                          transformStyle: 'preserve-3d',
                        }
                  }
                  className="relative w-40 h-40 sm:w-52 sm:h-52 rounded-full overflow-hidden border-2 border-[#1A1A1A] bg-[radial-gradient(circle_at_38%_28%,#FFFFFF_0%,#F7F3EC_65%,#EAE1D3_100%)] shadow-2xl"
                >
                  {/* Subtle studio rim-light inside dome */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_8px_22px_rgba(217,142,43,0.16)] z-10"
                  />

                  {POSE_ORDER.map(({ key }) => {
                    const isPoseActive = poseKey === key;
                    return (
                      <Image
                        key={key}
                        asset={PORTFOLIO_ASSETS.avatarPoses[key]}
                        priority
                        sizes="(max-width: 639px) 160px, 210px"
                        alt={
                          isPoseActive
                            ? t({
                                en: `Sofian Amr 3D avatar (${key} view)`,
                                ar: `الأفاتار ثلاثي الأبعاد لسفيان عمرو (${key})`,
                              })
                            : ''
                        }
                        aria-hidden={!isPoseActive}
                        className={`absolute inset-0 w-full h-full object-contain object-bottom p-1 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
                          isPoseActive
                            ? 'opacity-100 scale-[1.03]'
                            : 'opacity-0 scale-[0.97] pointer-events-none'
                        }`}
                      />
                    );
                  })}
                </motion.div>
              </div>

              {/* Gaze Direction Label + Interactive 5-Angle Turnaround Controls */}
              <div
                dir={isRtl ? 'rtl' : 'ltr'}
                className="mt-3 sm:mt-4 flex flex-col items-center gap-2.5"
              >
                <div className="flex items-center gap-2 text-xs text-[#8A8378]">
                  <Compass className="w-3.5 h-3.5 text-[#D98E2B]" />
                  <span data-testid="gaze-direction-label">{t(DIRECTION_LABELS[gazeDirection])}</span>
                  {lockedByChoice && (
                    <button
                      type="button"
                      onClick={() => {
                        setLockedByChoice(false);
                        setGazeDirection('center');
                        setPoseKey('front');
                        applyTilt(DIRECTION_TILT.center);
                      }}
                      className="inline-flex items-center gap-1 text-[#D98E2B] font-semibold underline underline-offset-2"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t({ en: 'Auto', ar: 'تتبع المؤشر' })}</span>
                    </button>
                  )}
                </div>

                {/* Tactile 5-Angle Switcher Strip (Works cleanly on mobile & desktop!) */}
                <div
                  dir="ltr"
                  role="group"
                  aria-label={t({ en: '3D Portrait Angles', ar: 'زوايا دوران الصورة' })}
                  className="dir-ltr-lock inline-flex items-center rounded-xl border border-[#1A1A1A]/12 bg-[#F7F3EC] p-1 gap-1"
                >
                  {POSE_ORDER.map((item) => {
                    const active = poseKey === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        data-testid={`pose-btn-${item.key}`}
                        aria-pressed={active}
                        onClick={() => selectManualPose(item.key)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                          active
                            ? 'bg-[#1A1A1A] text-[#D98E2B] shadow-xs'
                            : 'text-[#1A1A1A]/70 hover:text-[#1A1A1A]'
                        }`}
                      >
                        {t(item.label)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* TOP NODE */}
            <div className="col-span-1 lg:col-span-4 lg:col-start-5 lg:row-start-1 order-2 lg:order-1">
              {renderChannelNode(topChannel, { en: 'Top · Personal', ar: 'أعلى · شخصي' })}
            </div>

            {/* LEFT NODE */}
            <div className="col-span-1 lg:col-span-4 lg:col-start-1 lg:row-start-2 order-3 lg:order-2">
              {renderChannelNode(leftChannel, { en: 'Left · Marketing', ar: 'يسار · التسويق' })}
            </div>

            {/* RIGHT NODE */}
            <div className="col-span-1 lg:col-span-4 lg:col-start-9 lg:row-start-2 order-4">
              {renderChannelNode(rightChannel, { en: 'Right · Creator', ar: 'يمين · المحتوى' })}
            </div>

            {/* BOTTOM NODE */}
            <div className="col-span-1 lg:col-span-4 lg:col-start-5 lg:row-start-3 order-5">
              {renderChannelNode(bottomChannel, { en: 'Bottom · Fitness', ar: 'أسفل · اللياقة' })}
            </div>
          </div>

          {/* Selected Channel Spotlight Strip */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeChannel.id}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              className="mt-6 sm:mt-10 pt-6 sm:pt-8 border-t border-[#1A1A1A]/12 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6"
              data-testid="active-channel-spotlight"
            >
              <div className="space-y-1.5 sm:space-y-2 max-w-2xl">
                <div className="text-xs font-semibold text-[#D98E2B]">
                  {t({ en: 'Focused Channel', ar: 'القناة المحددة' })} · {activeChannel.platform}
                </div>
                <h3 className="text-xl sm:text-2xl font-bold">{t(activeChannel.name)}</h3>
                <p className="text-xs sm:text-sm text-[#1A1A1A]/75 leading-relaxed">
                  {t(activeChannel.description)}
                </p>
              </div>
              {activeChannel.url ? (
                <a
                  href={activeChannel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-sheen w-full md:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#1A1A1A] text-[#F7F3EC] text-xs sm:text-sm font-semibold hover:bg-[#D98E2B] hover:text-[#1A1A1A] active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
                >
                  <span>{t({ en: 'Visit on Facebook', ar: 'افتح على فيسبوك' })}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <div className="w-full md:w-auto text-center px-5 py-3 rounded-lg border border-[#1A1A1A]/15 bg-[#F7F3EC] text-xs font-semibold text-[#8A8378] whitespace-nowrap shrink-0">
                  {t({ en: 'Coming Soon · No Active Link', ar: 'قريباً · لا يوجد رابط نشط بعد' })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Separate Future Initiative Area: Sofian Program (hover/click also turns avatar to 3/4 Right!) */}
        <RevealBlock>
          <section
            onMouseEnter={() => {
              if (finePointer && !lockedByChoice) selectChannel(futureChannel, false);
            }}
            className={`rounded-2xl border transition-colors duration-250 p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6 ${
              activeChannel.id === futureChannel.id
                ? 'border-[#D98E2B] bg-[#1A1A1A] text-[#F7F3EC] shadow-xl'
                : 'border-[#1A1A1A]/12 bg-[#1A1A1A] text-[#F7F3EC]'
            }`}
          >
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-[#D98E2B]">
                {t({ en: 'Future Channel · 3/4 Right Focus', ar: 'قناة مستقبلية · قيد الإعداد' })}
              </div>
              <button
                type="button"
                onClick={() => selectChannel(futureChannel, true)}
                className="text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D98E2B]"
              >
                <WriteText
                  as="h2"
                  text={t(futureChannel.name)}
                  className="text-xl sm:text-3xl font-bold hover:text-[#D98E2B] transition-colors"
                />
              </button>
              <WriteText
                as="p"
                delay={0.08}
                text={t(futureChannel.description)}
                className="text-xs sm:text-sm text-[#8A8378] leading-relaxed"
              />
            </div>
            <button
              type="button"
              onClick={() => selectChannel(futureChannel, true)}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg border border-[#F7F3EC]/20 hover:border-[#D98E2B] text-xs font-semibold text-[#F7F3EC]/85 whitespace-nowrap shrink-0 w-fit transition-colors"
            >
              <Lock className="w-3.5 h-3.5 text-[#D98E2B]" />
              <span>{t({ en: 'Coming Soon · Preview Angle', ar: 'قريباً · معاينة الاتجاه' })}</span>
            </button>
          </section>
        </RevealBlock>
      </div>
    </div>
  );
};
