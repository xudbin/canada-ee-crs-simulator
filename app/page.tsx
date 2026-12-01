"use client";

import { useMemo, useState } from "react";
import {
  dataUpdated,
  expressEntryAnnual,
  frenchAnnual,
  frenchRounds,
  ordinaryAnnual,
  ordinaryRounds,
  officialSources,
  OFFICIAL_CALCULATOR,
  HIGH_WAGE_OCCUPATIONS,
  type AnnualScore,
} from "./data";

import { calculate, MAX_CRS, RULES_EFFECTIVE, type Education, type Levels, type Profile, type WageTier } from "./crs";

type StreamMode = "french" | "ordinary";

const educationLabels: Record<Education, string> = {
  less: "高中以下",
  secondary: "高中",
  oneYear: "1 年高等教育",
  twoYear: "2 年高等教育",
  bachelor: "本科 / 3 年以上",
  twoOrMore: "两个或以上学历（至少一个为 3 年+）",
  master: "硕士 / 专业学位",
  phd: "博士",
};

const initialProfile: Profile = {
  age: 29,
  spouse: false,
  education: "master",
  firstOfficial: "english",
  english: [7, 7, 7, 7],
  french: [7, 7, 7, 7],
  canadianWork: 1,
  highWageWork: "none",
  highWageOffer: "none",
  foreignWork: 2,
  spouseEducation: "secondary",
  spouseLanguage: [5, 5, 5, 5],
  spouseCanadianWork: 0,
  canadianStudy: "oneTwo",
  sibling: false,
  pnp: false,
  tradeCertificate: false,
  outsideQuebec: true,
};

function gap(score: number, target: number) {
  return score >= target ? `高 ${score - target} 分` : `低 ${target - score} 分`;
}

function buildSuggestions(profile: Profile, streamMode: StreamMode) {
  const primaryMin = Math.min(...profile[profile.firstOfficial]);
  const primaryLabel = profile.firstOfficial === "english" ? "英语 CLB" : "法语 NCLC";
  const frenchSuggestions = [
    {
      title: "把法语四项稳定到 NCLC 7+",
      value: Math.min(...profile.french) >= 7 ? "已满足类别门槛" : `还差 ${7 - Math.min(...profile.french)} 个等级`,
      priority: Math.min(...profile.french) >= 7 ? "完成" : "最高",
    },
    {
      title: "英语提升到 CLB 5+ 四项",
      value: Math.min(...profile.english) >= 5 ? "法语额外分按 50 分计" : "可把法语额外分从 25 提到 50",
      priority: Math.min(...profile.english) >= 5 ? "完成" : "高",
    },
    {
      title: `第一官方语言冲 ${primaryLabel} 9`,
      value: primaryMin >= 9 ? "已触发高档转移分" : "可明显提高核心分和转移分",
      priority: primaryMin >= 9 ? "完成" : "中",
    },
    {
      title: "加拿大工作经验累积",
      value:
        profile.canadianWork >= 2
          ? "已进入更高转移分区间"
          : profile.canadianWork === 1
            ? "再到 2 年通常更有价值"
            : "满 1 年可能影响核心分和技能转移分",
      priority: profile.canadianWork >= 2 ? "完成" : "中",
    },
    {
      title: "省提名 PNP",
      value: profile.pnp ? "已计入 600 分" : "命中则直接 +600",
      priority: profile.pnp ? "完成" : "高",
    },
  ];

  const ordinarySuggestions = [
    {
      title: `第一官方语言冲 ${primaryLabel} 9+ 四项`,
      value: primaryMin >= 9 ? "已触发高档转移分" : "普通 EE 更依赖高语言和组合分",
      priority: primaryMin >= 9 ? "完成" : "最高",
    },
    {
      title: `第一官方语言冲 ${primaryLabel} 10`,
      value: primaryMin >= 10 ? "第一语言核心分接近满档" : "可继续抬高核心语言分",
      priority: primaryMin >= 10 ? "完成" : "高",
    },
    {
      title: "加拿大工作经验累积",
      value:
        profile.canadianWork >= 2
          ? "已进入更高转移分区间"
          : profile.canadianWork === 1
            ? "再到 2 年通常更有价值"
            : "满 1 年可能影响核心分和技能转移分",
      priority: profile.canadianWork >= 2 ? "完成" : "高",
    },
    {
      title: "省提名 PNP",
      value: profile.pnp ? "已计入 600 分" : "普通 EE 分数不够时最强补位",
      priority: profile.pnp ? "完成" : "高",
    },
    {
      title: "法语作为额外 CRS 加分",
      value: Math.min(...profile.french) >= 7 ? "已计入法语额外分" : "即使不走法语类别，也可增加 CRS",
      priority: Math.min(...profile.french) >= 7 ? "完成" : "中",
    },
  ];

  const suggestions = streamMode === "french" ? frenchSuggestions : ordinarySuggestions;

  if (!profile.outsideQuebec) {
    suggestions.unshift({
      title: "先确认定居意向",
      value: "EE 通常要求计划定居魁北克以外",
      priority: "最高",
    });
  }

  return suggestions;
}

function SelectField<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { label: string; value: T }[];
  onChange: (value: T) => void;
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value as T)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumberField({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (value: number) => void;
}) {
  return (
    <label className="field range-field">
      <span>{label}</span>
      <div className="range-row">
        <input
          max={max}
          min={min}
          type="range"
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <strong>
          {value}
          {suffix}
        </strong>
      </div>
    </label>
  );
}

const wageTiers: { label: string; value: WageTier }[] = [
  { label: "无符合条件的项目", value: "none" },
  { label: "IRCC 1.3 倍档", value: "tier13" },
  { label: "IRCC 1.5 倍档", value: "tier15" },
  { label: "IRCC 2 倍档", value: "tier20" },
];

function LanguageFields({ label, value, onChange }: { label: string; value: Levels; onChange: (levels: Levels) => void }) {
  return (
    <fieldset className="language-fields">
      <legend>{label}</legend>
      {(["听", "说", "读", "写"] as const).map((ability, index) => (
        <NumberField key={ability} label={ability} min={0} max={10} value={value[index]} onChange={(level) => {
          const updated: Levels = [...value];
          updated[index] = level;
          onChange(updated);
        }} />
      ))}
    </fieldset>
  );
}

function Toggle({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button className={active ? "toggle active" : "toggle"} type="button" onClick={onClick}>
      {label}
    </button>
  );
}

function ScoreChart({ rows, score }: { rows: AnnualScore[]; score: number }) {
  const max = Math.max(900, score, ...rows.map((row) => row.avg));
  const points = rows.map((row, index) => {
    const x = (index / (rows.length - 1)) * 100;
    const y = 100 - (row.avg / max) * 100;
    return `${x},${y}`;
  });
  const scoreY = 100 - (Math.min(score, max) / max) * 100;

  return (
    <div className="chart" aria-label="分数趋势图">
      <svg viewBox="0 0 100 100" role="img">
        <line className="score-line" x1="0" x2="100" y1={scoreY} y2={scoreY} />
        <polyline className="trend" points={points.join(" ")} />
        {rows.map((row, index) => {
          const x = (index / (rows.length - 1)) * 100;
          const y = 100 - (row.avg / max) * 100;
          return <circle className="dot" cx={x} cy={y} key={row.year} r="1.7" />;
        })}
      </svg>
      <div className="chart-axis">
        <span>{rows[0].year}</span>
        <span>平均 CRS</span>
        <span>{rows[rows.length - 1].year}</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [profile, setProfile] = useState(initialProfile);
  const [streamMode, setStreamMode] = useState<StreamMode>("french");
  const [historyView, setHistoryView] = useState<"primary" | "all">("primary");
  const result = useMemo(() => calculate(profile), [profile]);
  const streamRounds = streamMode === "french" ? frenchRounds : ordinaryRounds;
  const primaryAnnual = streamMode === "french" ? frenchAnnual : ordinaryAnnual;
  const streamLabel = streamMode === "french" ? "法语" : "普通/综合";
  const latestRound = streamRounds[0];
  const recentSixAverage = Math.round(
    streamRounds.slice(0, 6).reduce((sum, round) => sum + round.crs, 0) / 6,
  );
  const streamAverage = Math.round(
    streamRounds.reduce((sum, round) => sum + round.crs, 0) / streamRounds.length,
  );
  const eligibleFrench = Math.min(...profile.french) >= 7 && profile.outsideQuebec;
  const eligibleOrdinary = profile.outsideQuebec;
  const historyRows = historyView === "primary" ? primaryAnnual : expressEntryAnnual;
  const statusCard =
    streamMode === "french"
      ? {
          title: "法语类别语言条件",
          className: eligibleFrench ? "score-card eligible" : "score-card blocked",
          value: eligibleFrench ? "满足基本条件" : "未满足基本条件",
          note: "法语四项 NCLC 7+、魁北克外定居；还须符合 EE 项目资格",
        }
      : {
          title: "普通 EE 参考",
          className: eligibleOrdinary ? "score-card eligible" : "score-card blocked",
          value: eligibleOrdinary ? "不判定入池资格" : "先确认定居意向",
          note: "仍需另行符合 FSW / CEC / FST 至少一个项目资格",
        };

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setProfile((current) => ({ ...current, [key]: value }));

  return (
    <main>
      <header className="topbar">
        <div>
          <h1>EE 法语类别打分模拟器</h1>
          <p>加拿大 Express Entry 法语类别拿 PR 的 CRS 估算和努力方向</p>
        </div>
        <div className="quebec-alert">计划定居魁北克？EE 通常不适用</div>
      </header>

      <nav className="mode-tabs" aria-label="模拟模式">
        <Toggle
          active={streamMode === "french"}
          label="法语类别"
          onClick={() => {
            setStreamMode("french");
            setHistoryView("primary");
          }}
        />
        <Toggle
          active={streamMode === "ordinary"}
          label="普通 EE"
          onClick={() => {
            setStreamMode("ordinary");
            setHistoryView("primary");
          }}
        />
      </nav>

      <section className="workspace">
        <form className="panel input-panel">
          <div className="panel-title">
            <span>1</span>
            <div>
              <h2>输入个人条件</h2>
              <p>按 {RULES_EFFECTIVE} 起生效的 CRS 计分规则估算。</p>
            </div>
          </div>

          <NumberField
            label="年龄"
            max={49}
            min={17}
            suffix=" 岁"
            value={profile.age}
            onChange={(value) => set("age", value)}
          />

          <SelectField
            label="最高学历"
            options={Object.entries(educationLabels).map(([value, label]) => ({
              label,
              value: value as Education,
            }))}
            value={profile.education}
            onChange={(value) => set("education", value)}
          />

          <SelectField
            label="第一官方语言"
            value={profile.firstOfficial}
            options={[{ label: "英语", value: "english" }, { label: "法语", value: "french" }]}
            onChange={(value) => set("firstOfficial", value)}
          />
          <LanguageFields label="英语 CLB（无成绩填 0）" value={profile.english} onChange={(value) => set("english", value)} />
          <LanguageFields label="法语 NCLC（无成绩填 0）" value={profile.french} onChange={(value) => set("french", value)} />

          <div className="field compact">
            <span>配偶 / 同居伴侣</span>
            <div className="toggle-row">
              <Toggle active={!profile.spouse} label="无、不随行或已是加拿大公民／永久居民" onClick={() => set("spouse", false)} />
              <Toggle active={profile.spouse} label="随行" onClick={() => set("spouse", true)} />
            </div>
          </div>

          {profile.spouse && (
            <div className="spouse-grid">
              <SelectField
                label="配偶学历"
                options={Object.entries(educationLabels).map(([value, label]) => ({
                  label,
                  value: value as Education,
                }))}
                value={profile.spouseEducation}
                onChange={(value) => set("spouseEducation", value)}
              />
              <LanguageFields label="配偶第一官方语言 CLB / NCLC" value={profile.spouseLanguage} onChange={(value) => set("spouseLanguage", value)} />
              <NumberField
                label="配偶加拿大工作"
                max={5}
                min={0}
                suffix=" 年"
                value={profile.spouseCanadianWork}
                onChange={(value) => set("spouseCanadianWork", value)}
              />
            </div>
          )}

          <NumberField
            label="近 10 年符合 CRS 条件的加拿大工作经验"
            max={5}
            min={0}
            suffix={profile.canadianWork >= 5 ? "+ 年" : " 年"}
            value={profile.canadianWork}
            onChange={(value) => set("canadianWork", value)}
          />

          {profile.canadianWork >= 1 && (
            <SelectField label="合计满 12 个月的合格高薪职业经验：最高达标档"
              value={profile.highWageWork} options={wageTiers} onChange={(value) => set("highWageWork", value)} />
          )}
          <SelectField label="符合 EE 要求的加拿大高薪工作邀约"
            value={profile.highWageOffer} options={wageTiers} onChange={(value) => set("highWageOffer", value)} />
          <p className="crs-help">请按 <a href={HIGH_WAGE_OCCUPATIONS}>IRCC 的 NOC 职业清单</a>选择档位，不按个人工资判断。经验可能跨多个职业累计；按达到 12 个月的最高档选。</p>

          <NumberField
            label="近 10 年符合 CRS 条件的境外工作经验"
            max={3}
            min={0}
            suffix={profile.foreignWork >= 3 ? "+ 年" : " 年"}
            value={profile.foreignWork}
            onChange={(value) => set("foreignWork", value)}
          />

          <div className="field compact">
            <span>符合加分条件的加拿大高等教育</span>
            <div className="toggle-row three">
              <Toggle active={profile.canadianStudy === "none"} label="无" onClick={() => set("canadianStudy", "none")} />
              <Toggle active={profile.canadianStudy === "oneTwo"} label="1-2 年" onClick={() => set("canadianStudy", "oneTwo")} />
              <Toggle active={profile.canadianStudy === "threePlus"} label="3 年+" onClick={() => set("canadianStudy", "threePlus")} />
            </div>
          </div>

          <div className="check-grid">
            <label>
              <input checked={profile.sibling} type="checkbox" onChange={(event) => set("sibling", event.target.checked)} />
              本人或随行伴侣有符合条件的兄弟姐妹（18+，居加公民或永久居民）
            </label>
            <label>
              <input checked={profile.tradeCertificate} type="checkbox" onChange={(event) => set("tradeCertificate", event.target.checked)} />
              有效的加拿大技工资格证
            </label>
            <label>
              <input checked={profile.pnp} type="checkbox" onChange={(event) => set("pnp", event.target.checked)} />
              已获并接受省提名 PNP
            </label>
            <label>
              <input checked={profile.outsideQuebec} type="checkbox" onChange={(event) => set("outsideQuebec", event.target.checked)} />
              计划定居魁北克以外
            </label>
          </div>
        </form>

        <section className="panel result-panel">
          <div className="panel-title">
            <span>2</span>
            <div>
              <h2>结果与建议</h2>
              <p>分数只是估算，最终以 IRCC 账号和官方规则为准。</p>
            </div>
          </div>

          <aside className="crs-notice" aria-label="版本与使用提示">
            <strong>规则版本：{RULES_EFFECTIVE} · 抽选数据截至 {dataUpdated}</strong>
            <p>本工具只估算分数，不判定入池或邀请资格。提交前请用 <a href={OFFICIAL_CALCULATOR}>IRCC 官方计算器</a>复核。</p>
          </aside>
          <div className="score-grid">
            <article className="score-card primary">
              <p>CRS 总分</p>
              <strong>{result.total}</strong>
              <span>/ {MAX_CRS}</span>
            </article>
            <article className={statusCard.className}>
              <p>{statusCard.title}</p>
              <strong>{statusCard.value}</strong>
              <span>{statusCard.note}</span>
            </article>
          </div>

          <div className="breakdown">
            <div>
              <span>核心 / 人力资本</span>
              <strong>{result.core}</strong>
            </div>
            <div>
              <span>配偶因素</span>
              <strong>{result.spouse}</strong>
            </div>
            <div>
              <span>技能转移</span>
              <strong>{result.skills.total}</strong>
            </div>
            <div>
              <span>额外分</span>
              <strong>{result.extra}</strong>
            </div>
          </div>

          <p className="crs-help">核心分含年龄 {result.age} 分、劳动力市场融入 {result.lmi.points} 分（工作经验 {result.lmi.work} 与邀约 {result.lmi.offer} 取较高，不相加）。</p>
          <div className="gap-grid">
            <article>
              <span>最近一次{streamLabel}抽选</span>
              <strong>{latestRound.crs}</strong>
              <p>{latestRound.date}，{gap(result.total, latestRound.crs)}</p>
            </article>
            <article>
              <span>{streamMode === "french" ? "最近 6 次法语抽选均分" : "普通近 6 次平均"}</span>
              <strong>{recentSixAverage}</strong>
              <p>{gap(result.total, recentSixAverage)}</p>
            </article>
            <article>
              <span>{streamMode === "french" ? "法语类别历史平均" : "普通/综合历史平均"}</span>
              <strong>{streamAverage}</strong>
              <p>{gap(result.total, streamAverage)}</p>
            </article>
          </div>

          <div className="suggestions">
            <h3>差距与努力方向</h3>
            {buildSuggestions(profile, streamMode).map((item, index) => (
              <div className="suggestion-row" key={item.title}>
                <span>{index + 1}</span>
                <strong>{item.title}</strong>
                <p>{item.value}</p>
                <em>{item.priority}</em>
              </div>
            ))}
          </div>
        </section>
      </section>

      <section className="history panel">
        <div className="history-head">
          <div>
            <h2>近 10 年分数对比</h2>
            <p>
              {streamMode === "french"
                ? "法语类别自 2023 年启用；2017-2026 的 EE 总体分数用于观察大盘背景。"
                : `普通/综合抽选指 General / No Program Specified；官方数据中该类最新轮次为 ${ordinaryRounds[0].date}。`}
            </p>
          </div>
          <div className="toggle-row">
            <Toggle
              active={historyView === "primary"}
              label={streamMode === "french" ? "法语类别" : "普通 EE"}
              onClick={() => setHistoryView("primary")}
            />
            <Toggle active={historyView === "all"} label="EE 总体" onClick={() => setHistoryView("all")} />
          </div>
        </div>

        <div className="history-grid">
          <ScoreChart rows={historyRows} score={result.total} />
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>年份</th>
                  <th>邀请次数</th>
                  <th>最低</th>
                  <th>平均</th>
                  <th>最高</th>
                  <th>你的分数</th>
                </tr>
              </thead>
              <tbody>
                {historyRows.map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{row.draws}</td>
                    <td>{row.min}</td>
                    <td>{row.avg}</td>
                    <td>{row.max}</td>
                    <td>{gap(result.total, row.avg)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="notes">
        <article>
          <h2>官方规则口径</h2>
          <p>
            IRCC 的类别抽选会先识别池中符合某一类别的候选人，再按 CRS 分数排序发出永久居民申请邀请。法语类别要求法语测试四项达到 NCLC 7 或以上。
          </p>
          <p>
            2026 年 11 月 3 日起，合格加拿大工作经验（年限分与高薪职业经验分）和合格高薪邀约二者取较高，不叠加。技能转移仍按符合条件的实际工作年限计算。
          </p>
        </article>
        <article>
          <h2>使用边界</h2>
          <p>
            本工具是学习和规划用估算器，不判断你是否符合 FSW、CEC 或 FST 等 EE 项目资格，也不构成移民建议。分数、类别、邀请频率和项目规则会变化。
          </p>
          <p>历史邀请分数来自 IRCC 公开数据。历史分数包含旧计分规则下的轮次，不能当作新规则的预测；普通／综合不包含 CEC、PNP 等项目专场。</p>
        </article>
        <article className="sources">
          <h2>官方来源</h2>
          {officialSources.map((source) => (
            <a href={source.href} key={source.href} rel="noreferrer" target="_blank">
              {source.label}
            </a>
          ))}
        </article>
      </section>
    </main>
  );
}
