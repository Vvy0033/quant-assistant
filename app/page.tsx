"use client";

import React, { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";
import {
  Sparkles,
  TrendingUp,
  TrendingDown,
  X,
  AlertTriangle,
  Database,
  Calendar,
  BarChart2,
  SlidersHorizontal,
  CheckCircle2,
  Activity,
  Layers,
  Cpu,
} from "lucide-react";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────

interface Factor {
  name: string;
  value: number;
  positive: boolean;
}

interface Signal {
  rank: number;
  ticker: string;
  name: string;
  score: number;
  sector: string;
  price: number;
  change: number;
  factors: Factor[];
  report: { reason: string[]; risks: string[] };
}

interface ShapEntry {
  factor: string;
  value: number;
}

// ─────────────────────────────────────────────
// MOCK DATA
// ─────────────────────────────────────────────

const ALL_SIGNALS: Signal[] = [
  {
    rank: 1,
    ticker: "AMD",
    name: "Advanced Micro Devices",
    score: 0.99,
    sector: "Technology",
    price: 449.59,
    change: 0.45,
    factors: [
      { name: "3月动量", value: 0.88, positive: true },
      { name: "AI芯片增速", value: 0.76, positive: true },
      { name: "估值溢价", value: -0.22, positive: false },
    ],
    report: {
      reason: [
        "AMD MI300X GPU 系列在 AI 训练与推理市场的份额持续扩大，数据中心业务营收同比增速超过 80%，追赶 NVIDIA 态势明显。",
        "过去三个月股价涨幅高达 121%，动量因子得分居全市场之首，机构资金加速流入半导体板块带动 AMD 量价齐升。",
        "分析师共识上调 EPS 预期幅度显著，ROCm 软件生态不断完善，企业客户替代 NVIDIA 的意愿逐步增强。",
      ],
      risks: [
        "NVIDIA Blackwell 架构产能释放将加剧竞争，AMD AI 芯片市场份额扩张速度存在不确定性",
        "高速上涨后估值已处于较高水位（NTM PE 超 45x），对业绩连续超预期要求极为苛刻",
        "出口管制政策收紧或进一步限制 MI300 对华销售，中国市场收入端存在下行风险",
      ],
    },
  },
  {
    rank: 2,
    ticker: "QCOM",
    name: "Qualcomm Inc",
    score: 0.83,
    sector: "Technology",
    price: 213.41,
    change: 5.38,
    factors: [
      { name: "1月动量", value: 0.82, positive: true },
      { name: "AI手机渗透", value: 0.67, positive: true },
      { name: "客户集中度", value: -0.25, positive: false },
    ],
    report: {
      reason: [
        "骁龙 8 Elite 系列搭载端侧 AI NPU，在高端 Android 旗舰机型中份额提升，驱动 ASP（平均售价）持续走高。",
        "PC 与汽车芯片多元化战略取得突破，非手机业务营收占比已超 20%，降低了对智能手机周期的单一依赖。",
        "近一个月股价涨幅超 56%，受益于贸易谈判缓和预期，卖方纷纷上调目标价，短期动量极为强劲。",
      ],
      risks: [
        "苹果自研基带芯片进展若加速落地，将直接威胁高通最重要的单一客户收入来源",
        "全球智能手机出货量周期性压力尚未完全消除，手机芯片业务基本盘存在波动",
        "短期涨幅过快导致超买信号出现，技术面存在回调压力，止损位需严格设定",
      ],
    },
  },
  {
    rank: 3,
    ticker: "CSCO",
    name: "Cisco Systems",
    score: 0.80,
    sector: "Technology",
    price: 118.20,
    change: 3.37,
    factors: [
      { name: "AI网络基建", value: 0.74, positive: true },
      { name: "订阅收入", value: 0.58, positive: true },
      { name: "增速趋势", value: -0.19, positive: false },
    ],
    report: {
      reason: [
        "AI 数据中心网络互联升级浪潮显著提升以太网交换机与路由器需求，Cisco 凭借在企业网络领域的统治地位充分受益。",
        "软件与订阅业务转型成效卓著，年化经常性收入（ARR）持续增长，商业模式可预测性大幅提升。",
        "Splunk 并购落地后安全业务体量跻身行业第一梯队，协同效应逐步释放，重估逻辑正在被市场接受。",
      ],
      risks: [
        "企业 IT 支出周期回落时，网络基础设施采购往往率先被推迟，需求能见度存在不确定性",
        "Arista Networks 在超大规模数据中心市场的竞争持续侵蚀 Cisco 份额，高端市场压力不减",
        "大规模并购整合历来考验管理层执行力，Splunk 协同成本若超预期将拖累短期盈利",
      ],
    },
  },
  {
    rank: 4,
    ticker: "TXN",
    name: "Texas Instruments",
    score: 0.73,
    sector: "Technology",
    price: 298.39,
    change: -2.13,
    factors: [
      { name: "周期复苏", value: 0.69, positive: true },
      { name: "分红强度", value: 0.55, positive: true },
      { name: "工业需求", value: -0.28, positive: false },
    ],
    report: {
      reason: [
        "模拟芯片库存去化接近尾声，汽车与工业客户重新补库存，订单环比改善趋势在最新财报中得到确认。",
        "连续 20 年提高股息，自由现金流转化率行业领先，是半导体板块中最具股东回报确定性的标的之一。",
        "3 个月涨幅 33%，领先于传统模拟半导体同类，体现出市场对周期复苏节奏超预期的定价修正。",
      ],
      risks: [
        "工业自动化资本支出在利率压力下回暖节奏偏慢，工业需求因子仍拖累短期评分",
        "产能扩张（德州 12 英寸新厂）导致折旧压力上升，2025 年毛利率将面临阶段性压缩",
        "中国工业客户本土化替代趋势加速，国内模拟芯片厂商竞争侵蚀部分市场",
      ],
    },
  },
  {
    rank: 5,
    ticker: "AMZN",
    name: "Amazon.com Inc",
    score: 0.70,
    sector: "Consumer Disc.",
    price: 268.46,
    change: 1.30,
    factors: [
      { name: "云增速", value: 0.78, positive: true },
      { name: "毛利扩张", value: 0.54, positive: true },
      { name: "资本支出", value: -0.31, positive: false },
    ],
    report: {
      reason: [
        "AWS 季度营收增速重回 20% 以上，AI 工作负载迁移云端驱动需求提速，Bedrock 与 SageMaker 企业客件数持续创新高。",
        "广告业务成为第三增长极，零售业务通过自动化仓储大幅改善毛利率，整体盈利能力已进入新台阶。",
        "股价较 2025 年初大幅上涨，3 个月涨幅超 33%，机构资金持续增配，技术面趋势健康。",
      ],
      risks: [
        "2025–2026 年资本支出计划超过 1500 亿美元，自由现金流短期承压，影响估值倍数",
        "反垄断调查在欧美多个司法管辖区持续，法律尾部风险难以量化",
        "全球贸易关税博弈升温若持续，跨境电商业务与第三方卖家生态将受到直接冲击",
      ],
    },
  },
  {
    rank: 6,
    ticker: "UNH",
    name: "UnitedHealth Group",
    score: 0.70,
    sector: "Healthcare",
    price: 382.48,
    change: -0.21,
    factors: [
      { name: "保费收入", value: 0.63, positive: true },
      { name: "运营效率", value: 0.51, positive: true },
      { name: "医疗赔付率", value: -0.34, positive: false },
    ],
    report: {
      reason: [
        "作为全球最大管理式医疗集团，会员规模超 5000 万，议价能力与规模效应构筑坚实护城河，保费收入增速稳定。",
        "Optum 数字健康平台利润率持续提升，数据分析与药品福利管理业务成为第二增长曲线。",
        "经历 2024 年末的深度回调后，股价于 2025 年显著反弹，动量因子呈现正向修复，估值已回归合理区间。",
      ],
      risks: [
        "Medicare Advantage 医疗赔付率超预期攀升压缩承保利润，是当前最核心的短期盈利风险",
        "政府对医疗保险行业的监管审查持续加强，保费定价自主权面临约束",
        "Change Healthcare 网络安全事件相关诉讼与修复成本具有较长尾声，法律敞口尚未完全关闭",
      ],
    },
  },
  {
    rank: 7,
    ticker: "GOOGL",
    name: "Alphabet Inc",
    score: 0.70,
    sector: "Communication",
    price: 387.66,
    change: -0.32,
    factors: [
      { name: "搜索护城河", value: 0.71, positive: true },
      { name: "Google Cloud", value: 0.62, positive: true },
      { name: "监管风险", value: -0.41, positive: false },
    ],
    report: {
      reason: [
        "搜索广告市场份额稳定超 90%，Gemini 2.0 系列模型在多项基准测试中达到行业领先水平，AI Overview 商业化提速。",
        "Google Cloud 季度营收增速维持 28% 以上，Vertex AI 平台企业客户数量快速扩张，成为第三大云厂商。",
        "估值相对 Magnificent 7 整体更具吸引力（NTM PE 约 22x），叠加强劲的 3 月动量，性价比凸显。",
      ],
      risks: [
        "DOJ 搜索默认协议垄断裁决悬而未决，强制分拆 Chrome 的极端情景将颠覆核心商业模式",
        "AI Native 搜索崛起（OpenAI、Perplexity）对传统搜索广告形成长期结构性替代威胁",
        "监管风险因子大幅拖累综合评分，法律不确定性压制估值倍数扩张空间",
      ],
    },
  },
  {
    rank: 8,
    ticker: "APP",
    name: "Applovin Corp",
    score: 0.68,
    sector: "Technology",
    price: 485.89,
    change: 0.75,
    factors: [
      { name: "AI广告平台", value: 0.84, positive: true },
      { name: "移动变现", value: 0.61, positive: true },
      { name: "估值因子", value: -0.47, positive: false },
    ],
    report: {
      reason: [
        "AXON 2.0 AI 广告引擎大幅提升广告主 ROAS（广告投入回报率），移动游戏广告市场份额快速集中至 AppLovin 平台。",
        "营收与利润增速均远超同类，运营利润率从 2023 年的 17% 跃升至 2025 年的 35% 以上，盈利爆发式释放。",
        "电商广告场景扩张至 Meta/Google 之外的新蓝海，已与 TikTok Shop 等平台建立合作，TAM 扩张预期强烈。",
      ],
      risks: [
        "极高估值（NTM PE 超 60x）几乎全面定价了乐观情景，任何业绩或增速低于预期均可能引发剧烈回调",
        "移动广告行业受隐私政策收紧（ATT 框架）与平台算法变化影响，外部不确定性较大",
        "短期基本面极为强劲但商业模式相对集中，若 AI 广告竞争格局生变，盈利能力或快速受损",
      ],
    },
  },
  {
    rank: 9,
    ticker: "AAPL",
    name: "Apple Inc",
    score: 0.67,
    sector: "Technology",
    price: 304.99,
    change: 0.91,
    factors: [
      { name: "品牌溢价", value: 0.66, positive: true },
      { name: "服务增长", value: 0.54, positive: true },
      { name: "AI滞后感知", value: -0.29, positive: false },
    ],
    report: {
      reason: [
        "服务业务（App Store、Apple Music、iCloud 等）营收占比已超 27%，高毛利率结构推动整体利润率持续改善。",
        "iPhone 16 系列搭载 Apple Intelligence 功能推动换机周期预期修复，3 个月涨幅超 15% 反映市场信心回升。",
        "回购计划规模年均超 900 亿美元，EPS 增长确定性极高，为机构仓位中的防御性核心配置。",
      ],
      risks: [
        "Apple Intelligence 落地进度相对竞争对手偏慢，市场对 AI 战略执行力的质疑尚未完全消除",
        "大中华区 iPhone 市场份额持续受到华为及本土品牌蚕食，营收增长引擎减速",
        "关税政策变化对生产成本与终端定价形成扰动，供应链迁移至印度的节奏存在执行风险",
      ],
    },
  },
  {
    rank: 10,
    ticker: "ORCL",
    name: "Oracle Corp",
    score: 0.66,
    sector: "Technology",
    price: 189.77,
    change: 0.86,
    factors: [
      { name: "云加速", value: 0.72, positive: true },
      { name: "AI合同", value: 0.58, positive: true },
      { name: "债务水平", value: -0.33, positive: false },
    ],
    report: {
      reason: [
        "OCI（Oracle Cloud Infrastructure）增速超越 AWS/Azure/GCP，AI 训练集群需求推动订单积压创历史新高，管理层大幅上调全年指引。",
        "与 OpenAI、Meta 等 AI 公司签署大型云合同，成为 AI 基础设施领域的重要受益方，机构关注度显著提升。",
        "Autonomous Database 与 Fusion ERP 的 SaaS 转型使经常性收入占比持续提升，商业模式稳定性改善。",
      ],
      risks: [
        "高负债资本结构（净债务超 700 亿美元）在利率保持高位的环境下形成持续财务压力",
        "传统数据库授权业务面临开源替代与云原生数据库竞争，长期收入侵蚀风险不可忽视",
        "OCI 市场份额仍显著落后于三大公有云巨头，客户迁移黏性和生态完整度有待验证",
      ],
    },
  },
];

const GLOBAL_FACTORS = [
  { factor: "AI广告平台", importance: 0.84 },
  { factor: "3月动量", importance: 0.81 },
  { factor: "AI芯片增速", importance: 0.78 },
  { factor: "云增速", importance: 0.76 },
  { factor: "1月动量", importance: 0.72 },
  { factor: "AI网络基建", importance: 0.67 },
  { factor: "盈利修正", importance: 0.63 },
  { factor: "周期复苏", importance: 0.58 },
  { factor: "服务增长", importance: 0.52 },
  { factor: "估值因子", importance: 0.41 },
];

const SHAP_DATA: Record<string, ShapEntry[]> = {
  AMD: [
    { factor: "3月动量", value: 0.88 },
    { factor: "AI芯片增速", value: 0.76 },
    { factor: "机构增持", value: 0.44 },
    { factor: "盈利修正", value: 0.38 },
    { factor: "估值溢价", value: -0.22 },
    { factor: "出口管制", value: -0.15 },
  ],
  QCOM: [
    { factor: "1月动量", value: 0.82 },
    { factor: "AI手机渗透", value: 0.67 },
    { factor: "汽车芯片", value: 0.35 },
    { factor: "ASP提升", value: 0.28 },
    { factor: "客户集中度", value: -0.25 },
    { factor: "超买信号", value: -0.18 },
  ],
  CSCO: [
    { factor: "AI网络基建", value: 0.74 },
    { factor: "订阅收入", value: 0.58 },
    { factor: "Splunk协同", value: 0.41 },
    { factor: "安全业务", value: 0.33 },
    { factor: "增速趋势", value: -0.19 },
    { factor: "整合风险", value: -0.14 },
  ],
  TXN: [
    { factor: "周期复苏", value: 0.69 },
    { factor: "分红强度", value: 0.55 },
    { factor: "补库存信号", value: 0.42 },
    { factor: "汽车需求", value: 0.31 },
    { factor: "工业需求", value: -0.28 },
    { factor: "折旧压力", value: -0.21 },
  ],
  AMZN: [
    { factor: "云增速", value: 0.78 },
    { factor: "毛利扩张", value: 0.54 },
    { factor: "广告业务", value: 0.42 },
    { factor: "AI基建", value: 0.35 },
    { factor: "资本支出", value: -0.31 },
    { factor: "监管风险", value: -0.18 },
  ],
};

const SHAP_TICKERS = Object.keys(SHAP_DATA);

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────

function scoreColor(score: number) {
  if (score >= 0.8) return "bg-emerald-100 text-emerald-800";
  if (score >= 0.65) return "bg-sky-100 text-sky-800";
  return "bg-amber-100 text-amber-800";
}

// Custom SVG bar shape for diverging SHAP chart (rounded on the "end" side)
function DivergeBar(props: {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill?: string;
  value?: number;
}) {
  const { x = 0, y = 0, width = 0, height = 0, fill = "#10b981", value = 0 } = props;
  if (!width || !height || Math.abs(width) < 2) return null;

  const r = Math.min(4, height / 2, Math.abs(width) / 2);
  const isPos = value >= 0;
  const actualX = isPos ? x : x + width;
  const aw = Math.abs(width);
  const rr = Math.min(r, aw / 2);

  const d = isPos
    ? [
        `M ${actualX},${y}`,
        `H ${actualX + aw - rr}`,
        `Q ${actualX + aw},${y} ${actualX + aw},${y + rr}`,
        `V ${y + height - rr}`,
        `Q ${actualX + aw},${y + height} ${actualX + aw - rr},${y + height}`,
        `H ${actualX}`,
        "Z",
      ].join(" ")
    : [
        `M ${actualX + rr},${y}`,
        `Q ${actualX},${y} ${actualX},${y + rr}`,
        `V ${y + height - rr}`,
        `Q ${actualX},${y + height} ${actualX + rr},${y + height}`,
        `H ${actualX + aw}`,
        `V ${y}`,
        "Z",
      ].join(" ");

  return <path d={d} fill={fill} opacity={0.88} />;
}

// ─────────────────────────────────────────────
// SMALL COMPONENTS
// ─────────────────────────────────────────────

function ScorePill({ score }: { score: number }) {
  return (
    <span
      className={`inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-bold tabular-nums ${scoreColor(
        score
      )}`}
    >
      {(score * 100).toFixed(0)}
    </span>
  );
}

function FactorTag({ name, value, positive }: Factor) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium whitespace-nowrap ${
        positive
          ? "bg-emerald-50 text-emerald-700"
          : "bg-rose-50 text-rose-700"
      }`}
    >
      {positive ? (
        <TrendingUp size={9} strokeWidth={2.5} />
      ) : (
        <TrendingDown size={9} strokeWidth={2.5} />
      )}
      {name}&nbsp;{positive ? "+" : ""}
      {value.toFixed(2)}
    </span>
  );
}

function MetricCard({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 12px 40px rgba(0,0,0,0.09)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-start gap-4"
    >
      <div className="p-2.5 bg-slate-50 rounded-xl text-slate-500 shrink-0">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400 font-medium mb-0.5 truncate">
          {label}
        </p>
        <p className="text-xl font-bold text-slate-900 leading-tight">
          {value}
        </p>
        {sub && <p className="text-xs text-slate-400 mt-0.5 truncate">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// SIGNAL TABLE
// ─────────────────────────────────────────────

function SignalTable({
  signals,
  onSelect,
}: {
  signals: Signal[];
  onSelect: (s: Signal) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.12, duration: 0.4 }}
      className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
    >
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            股票信号排行榜
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            基于多因子量化模型实时评分 · 点击股票行查看 AI 研报
          </p>
        </div>
        <span className="flex items-center gap-1.5 text-xs bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full font-semibold">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          实时更新
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-50 bg-slate-50/60">
              <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider w-14">
                排名
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                代码 / 名称
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider w-20">
                综合评分
              </th>
              <th className="px-4 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">
                主要驱动因子
              </th>
              <th className="px-4 py-3 text-right text-xs font-bold text-slate-400 uppercase tracking-wider w-28">
                价格 / 日涨跌
              </th>
            </tr>
          </thead>
          <tbody>
            {signals.map((sig, i) => (
              <motion.tr
                key={sig.ticker}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i, duration: 0.3 }}
                onClick={() => onSelect(sig)}
                className="border-b border-slate-50 last:border-0 hover:bg-slate-50/70 cursor-pointer transition-colors group"
              >
                <td className="px-6 py-3.5">
                  <span className="text-sm font-bold text-slate-200 group-hover:text-slate-300 transition-colors tabular-nums">
                    {String(sig.rank).padStart(2, "0")}
                  </span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-slate-100 group-hover:bg-indigo-50 flex items-center justify-center text-xs font-extrabold text-slate-500 group-hover:text-indigo-600 transition-colors shrink-0">
                      {sig.ticker.slice(0, 2)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">
                        {sig.ticker}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {sig.name}
                        <span className="ml-2 text-slate-300">
                          {sig.sector}
                        </span>
                      </p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <ScorePill score={sig.score} />
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {sig.factors.map((f) => (
                      <FactorTag key={f.name} {...f} />
                    ))}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-right">
                  <p className="text-sm font-semibold text-slate-900 tabular-nums">
                    ${sig.price.toFixed(2)}
                  </p>
                  <p
                    className={`text-xs font-semibold tabular-nums mt-0.5 ${
                      sig.change >= 0 ? "text-emerald-600" : "text-rose-600"
                    }`}
                  >
                    {sig.change >= 0 ? "▲" : "▼"} {Math.abs(sig.change).toFixed(2)}%
                  </p>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// CHARTS
// ─────────────────────────────────────────────

function GlobalTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-3.5 py-2.5">
      <p className="text-xs font-bold text-slate-700">{label}</p>
      <p className="text-xs text-emerald-600 font-semibold mt-0.5">
        重要性：{payload[0].value.toFixed(3)}
      </p>
    </div>
  );
}

function ShapTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-white border border-slate-100 rounded-xl shadow-lg px-3.5 py-2.5">
      <p className="text-xs font-bold text-slate-700">{label}</p>
      <p
        className={`text-xs font-semibold mt-0.5 ${
          v >= 0 ? "text-emerald-600" : "text-rose-600"
        }`}
      >
        SHAP: {v >= 0 ? "+" : ""}
        {v.toFixed(3)}
      </p>
    </div>
  );
}

function GlobalFactorChart() {
  return (
    <div className="h-[288px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={GLOBAL_FACTORS}
          layout="vertical"
          margin={{ top: 0, right: 24, left: 0, bottom: 0 }}
          barCategoryGap="30%"
        >
          <XAxis
            type="number"
            domain={[0, 1]}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickCount={5}
          />
          <YAxis
            type="category"
            dataKey="factor"
            tick={{ fontSize: 11, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
            width={72}
          />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Tooltip content={<GlobalTooltip {...({} as any)} />} cursor={{ fill: "rgba(0,0,0,0.025)" }} />
          <Bar dataKey="importance" radius={[0, 6, 6, 0]}>
            {GLOBAL_FACTORS.map((entry, i) => (
              <Cell
                key={i}
                fill={`rgba(16,185,129,${0.35 + entry.importance * 0.65})`}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function ShapChart({ ticker }: { ticker: string }) {
  const raw = SHAP_DATA[ticker] ?? SHAP_DATA.NVDA;
  const data = [...raw].sort((a, b) => b.value - a.value);

  return (
    <div className="h-[240px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 0, right: 28, left: 0, bottom: 0 }}
          barCategoryGap="30%"
        >
          <XAxis
            type="number"
            domain={[-1, 1]}
            tick={{ fontSize: 10, fill: "#94a3b8" }}
            axisLine={false}
            tickLine={false}
            tickCount={5}
            tickFormatter={(v) => v.toFixed(1)}
          />
          <YAxis
            type="category"
            dataKey="factor"
            tick={{ fontSize: 11, fill: "#64748b" }}
            axisLine={false}
            tickLine={false}
            width={76}
          />
          <ReferenceLine x={0} stroke="#e2e8f0" strokeWidth={1.5} />
          {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
          <Tooltip content={<ShapTooltip {...({} as any)} />} cursor={{ fill: "rgba(0,0,0,0.025)" }} />
          <Bar
            dataKey="value"
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            shape={(p: any) => (
              <DivergeBar
                x={p.x}
                y={p.y}
                width={p.width}
                height={p.height}
                fill={p.fill}
                value={p.value}
              />
            )}
          >
            {data.map((entry, i) => (
              <Cell
                key={i}
                fill={entry.value >= 0 ? "#10b981" : "#f43f5e"}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─────────────────────────────────────────────
// EXPLAINABILITY PANEL
// ─────────────────────────────────────────────

function ExplainabilityPanel() {
  const [activeTab, setActiveTab] = useState<string>(SHAP_TICKERS[0]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.22, duration: 0.4 }}
      className="grid grid-cols-1 lg:grid-cols-2 gap-5"
    >
      {/* Left — Global Factor Importance */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-1 h-5 rounded-full bg-emerald-500" />
          <h2 className="text-base font-bold text-slate-900">全局因子重要性</h2>
        </div>
        <p className="text-xs text-slate-400 mb-5 pl-3.5">
          模型 Feature Importance 排名（归一化）
        </p>
        <GlobalFactorChart />
      </div>

      {/* Right — SHAP Attribution */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2.5 mb-1">
          <div className="w-1 h-5 rounded-full bg-indigo-500" />
          <h2 className="text-base font-bold text-slate-900">个股 SHAP 归因</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4 pl-3.5">
          各因子对最终评分的边际贡献分解
        </p>

        {/* Stock switcher tabs */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {SHAP_TICKERS.map((t) => (
            <motion.button
              key={t}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(t)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === t
                  ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                  : "bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
              }`}
            >
              {t}
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            <ShapChart ticker={activeTab} />
          </motion.div>
        </AnimatePresence>

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 pt-4 border-t border-slate-50">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-emerald-500 opacity-80" />
            <span className="text-xs text-slate-400">正向贡献</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-rose-500 opacity-80" />
            <span className="text-xs text-slate-400">负向贡献</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────
// AI REPORT DIALOG
// ─────────────────────────────────────────────

function AIReportDialog({
  signal,
  onClose,
}: {
  signal: Signal | null;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {signal && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/25 backdrop-blur-sm z-40"
          />

          {/* Dialog */}
          <motion.div
            key="dialog"
            initial={{ opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 24 }}
            transition={{ type: "spring", damping: 28, stiffness: 320 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
          >
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl pointer-events-auto border border-slate-100 overflow-hidden">
              {/* Header gradient strip */}
              <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

              {/* Header */}
              <div className="px-7 pt-6 pb-5 border-b border-slate-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg shadow-indigo-200">
                      <Sparkles size={16} className="text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900">
                          AI 投研简报
                        </h2>
                        <span className="text-xs bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full font-semibold">
                          GPT-4o
                        </span>
                      </div>
                      <p className="text-sm text-slate-400 mt-0.5">
                        {signal.ticker} · {signal.name} ·{" "}
                        <span className="text-slate-300">{signal.sector}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={onClose}
                    className="p-2 rounded-xl hover:bg-slate-100 transition-colors text-slate-400 hover:text-slate-600"
                  >
                    <X size={17} />
                  </button>
                </div>

                {/* Score row */}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-100 rounded-xl px-3.5 py-1.5">
                    <Activity size={13} className="text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">
                      综合评分 {(signal.score * 100).toFixed(0)}
                    </span>
                  </div>
                  {signal.factors.map((f) => (
                    <FactorTag key={f.name} {...f} />
                  ))}
                </div>
              </div>

              {/* Body */}
              <div className="px-7 py-5 space-y-5 max-h-[52vh] overflow-y-auto">
                {/* Reason */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 size={15} className="text-emerald-500" />
                    <h3 className="text-sm font-bold text-slate-900">
                      选股依据
                    </h3>
                  </div>
                  <ul className="space-y-2.5">
                    {signal.report.reason.map((r, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed"
                      >
                        <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        {r}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-100" />

                {/* Risks */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle size={15} className="text-amber-500" />
                    <h3 className="text-sm font-bold text-slate-900">
                      主要风险提示
                    </h3>
                  </div>
                  <div className="bg-rose-50/70 border border-rose-100/70 rounded-2xl p-4 space-y-3">
                    {signal.report.risks.map((r, i) => (
                      <div key={i} className="flex items-start gap-2.5">
                        <AlertTriangle
                          size={12}
                          className="text-rose-400 mt-0.5 shrink-0"
                        />
                        <p className="text-sm text-rose-900/75 leading-relaxed">
                          {r}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="px-7 py-4 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between">
                <p className="text-xs text-slate-400">
                  由 AI 模型生成 · 仅供参考，不构成投资建议
                </p>
                <button
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-xl hover:bg-slate-700 transition-colors"
                >
                  关闭
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────
// PAGE
// ─────────────────────────────────────────────

const TODAY = new Date().toLocaleDateString("zh-CN", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).replace(/\//g, "-");

export default function QuantAssistantPage() {
  const [topN, setTopN] = useState(10);
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);

  const signals = useMemo(() => ALL_SIGNALS.slice(0, topN), [topN]);

  const handleSelect = useCallback(
    (s: Signal) => setSelectedSignal(s),
    []
  );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* ── Nav ── */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm shadow-indigo-200">
              <BarChart2 size={16} className="text-white" />
            </div>
            <span className="text-base font-extrabold text-slate-900 tracking-tight">
              量化投资助手
            </span>
            <span className="text-xs bg-indigo-50 text-indigo-600 px-2.5 py-0.5 rounded-full font-semibold">
              S&amp;P 500
            </span>
          </div>
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Cpu size={14} />
              <span>多因子量化模型</span>
            </div>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2 text-sm">
              <Calendar size={14} className="text-slate-400" />
              <span className="text-slate-900 font-semibold">{TODAY}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* ── Overview Bar ── */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4"
        >
          <MetricCard
            icon={<Layers size={18} />}
            label="模型覆盖"
            value="503 只"
            sub="S&P 500 全量"
          />
          <MetricCard
            icon={<Calendar size={18} />}
            label="数据日期"
            value={TODAY}
            sub="T 日收盘后更新"
          />
          <MetricCard
            icon={<Database size={18} />}
            label="数据来源"
            value="Bloomberg"
            sub="+ Compustat"
          />

          {/* Slider card */}
          <motion.div
            whileHover={{ y: -3, boxShadow: "0 12px 40px rgba(0,0,0,0.09)" }}
            transition={{ type: "spring", stiffness: 300, damping: 20 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100"
          >
            <div className="flex items-center gap-2 mb-2.5">
              <SlidersHorizontal size={15} className="text-slate-400" />
              <p className="text-xs text-slate-400 font-medium">Top N 数量</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-extrabold text-slate-900 tabular-nums w-8">
                {topN}
              </span>
              <input
                type="range"
                min={3}
                max={10}
                value={topN}
                onChange={(e) => setTopN(Number(e.target.value))}
                className="flex-1 h-1.5 cursor-pointer rounded-full appearance-none bg-slate-200 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-indigo-600 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:shadow-sm"
              />
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              显示评分最高的 {topN} 只标的
            </p>
          </motion.div>
        </motion.div>

        {/* ── Signal Table ── */}
        <SignalTable signals={signals} onSelect={handleSelect} />

        {/* ── Explainability Panel ── */}
        <ExplainabilityPanel />
      </main>

      {/* ── AI Dialog ── */}
      <AIReportDialog
        signal={selectedSignal}
        onClose={() => setSelectedSignal(null)}
      />
    </div>
  );
}
