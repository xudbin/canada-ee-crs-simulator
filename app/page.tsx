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
  type AnnualScore,
} from "./data";

type Education =
  | "less"
  | "secondary"
  | "oneYear"
  | "twoYear"
  | "bachelor"
  | "twoOrMore"
  | "master"
  | "phd";

type Profile = {
  age: number;
  spouse: boolean;
  education: Education;
  firstLanguage: number;
  secondLanguage: number;
  canadianWork: number;
  foreignWork: number;
  spouseEducation: Education;
  spouseLanguage: number;
  spouseCanadianWork: number;
  canadianStudy: "none" | "oneTwo" | "threePlus";
  sibling: boolean;
  pnp: boolean;
  tradeCertificate: boolean;
  outsideQuebec: boolean;
};

type StreamMode = "french" | "ordinary";

const educationLabels: Record<Education, string> = {
  less: "高中以下",
  secondary: "高中",
  oneYear: "1 年高等教育",
  twoYear: "2 年高等教育",
  bachelor: "本科 / 3 年以上",
  twoOrMore: "两个或以上学历",
  master: "硕士 / 专业学位",
  phd: "博士",
};

const initialProfile: Profile = {
  age: 29,
  spouse: false,
  education: "master",
  firstLanguage: 7,
  secondLanguage: 7,
  canadianWork: 1,
  foreignWork: 2,
  spouseEducation: "secondary",
  spouseLanguage: 5,
  spouseCanadianWork: 0,
  canadianStudy: "oneTwo",
  sibling: false,
  pnp: false,
  tradeCertificate: false,
  outsideQuebec: true,
};

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

function agePoints(age: number, spouse: boolean) {
  if (age < 18 || age >= 45) return 0;
  if (age <= 35) return spouse ? 100 : 110;
  const single: Record<number, number> = {
    36: 105,
    37: 99,
    38: 94,
    39: 88,
    40: 83,
    41: 72,
    42: 61,
    43: 50,
    44: 39,
  };
  const withSpouse: Record<number, number> = {
    36: 95,
    37: 90,
    38: 85,
    39: 80,
    40: 75,
    41: 70,
    42: 60,
    43: 50,
    44: 40,
  };
  return spouse ? withSpouse[age] : single[age];
}

function educationPoints(level: Education, spouse: boolean) {
  const single: Record<Education, number> = {
    less: 0,
    secondary: 30,
    oneYear: 90,
    twoYear: 98,
    bachelor: 120,
    twoOrMore: 128,
    master: 135,
    phd: 150,
  };
  const withSpouse: Record<Education, number> = {
    less: 0,
    secondary: 28,
    oneYear: 84,
    twoYear: 91,
    bachelor: 112,
    twoOrMore: 119,
    master: 126,
    phd: 140,
  };
  return spouse ? withSpouse[level] : single[level];
}

function firstLanguagePerAbility(clb: number, spouse: boolean) {
  if (clb < 4) return 0;
  if (clb <= 5) return 6;
  if (clb === 6) return spouse ? 8 : 9;
  if (clb === 7) return spouse ? 16 : 17;
  if (clb === 8) return spouse ? 22 : 23;
  if (clb === 9) return spouse ? 29 : 31;
  return spouse ? 32 : 34;
}

function secondLanguagePerAbility(clb: number) {
  if (clb < 5) return 0;
  if (clb <= 6) return 1;
  if (clb <= 8) return 3;
  return 6;
}

function canadianWorkPoints(years: number, spouse: boolean) {
  const y = clamp(years, 0, 5);
  const single = [0, 40, 53, 64, 72, 80];
  const withSpouse = [0, 35, 46, 56, 63, 70];
  return spouse ? withSpouse[y] : single[y];
}

function spouseEducationPoints(level: Education) {
  const table: Record<Education, number> = {
    less: 0,
    secondary: 2,
    oneYear: 6,
    twoYear: 7,
    bachelor: 8,
    twoOrMore: 9,
    master: 10,
    phd: 10,
  };
  return table[level];
}

function spouseLanguagePoints(clb: number) {
  const perAbility = clb < 5 ? 0 : clb <= 6 ? 1 : clb <= 8 ? 3 : 5;
  return perAbility * 4;
}

function spouseCanadianWorkPoints(years: number) {
  return [0, 5, 7, 8, 9, 10][clamp(years, 0, 5)];
}

function isPostSecondary(level: Education) {
  return !["less", "secondary"].includes(level);
}

function isLongCredential(level: Education) {
  return ["bachelor", "twoOrMore", "master", "phd"].includes(level);
}

function transferability(profile: Profile) {
  const clb = profile.firstLanguage;
  const hasClb7 = clb >= 7;
  const hasClb9 = clb >= 9;
  const postSecondary = isPostSecondary(profile.education);
  const longCredential = isLongCredential(profile.education);

  const educationLanguage =
    postSecondary && hasClb7
      ? longCredential
        ? hasClb9
          ? 50
          : 25
        : hasClb9
          ? 25
          : 13
      : 0;

  const educationCanadianWork = postSecondary
    ? profile.canadianWork >= 2
      ? longCredential
        ? 50
        : 25
      : profile.canadianWork >= 1
        ? longCredential
          ? 25
          : 13
        : 0
    : 0;

  const foreignLanguage =
    profile.foreignWork >= 3 && hasClb7
      ? hasClb9
        ? 50
        : 25
      : profile.foreignWork >= 1 && hasClb7
        ? hasClb9
          ? 25
          : 13
        : 0;

  const foreignCanadianWork =
    profile.foreignWork >= 3 && profile.canadianWork >= 1
      ? profile.canadianWork >= 2
        ? 50
        : 25
      : profile.foreignWork >= 1 && profile.canadianWork >= 1
        ? profile.canadianWork >= 2
          ? 25
          : 13
        : 0;

  const certificate =
    profile.tradeCertificate && clb >= 5 ? (clb >= 7 ? 50 : 25) : 0;

  const raw =
    educationLanguage +
    educationCanadianWork +
    foreignLanguage +
    foreignCanadianWork +
    certificate;

  return {
    educationLanguage,
    educationCanadianWork,
    foreignLanguage,
    foreignCanadianWork,
    certificate,
    total: Math.min(raw, 100),
  };
}

function calculate(profile: Profile) {
  const core =
    agePoints(profile.age, profile.spouse) +
    educationPoints(profile.education, profile.spouse) +
    firstLanguagePerAbility(profile.firstLanguage, profile.spouse) * 4 +
    Math.min(secondLanguagePerAbility(profile.secondLanguage) * 4, profile.spouse ? 22 : 24) +
    canadianWorkPoints(profile.canadianWork, profile.spouse);

  const spouse = profile.spouse
    ? spouseEducationPoints(profile.spouseEducation) +
      spouseLanguagePoints(profile.spouseLanguage) +
      spouseCanadianWorkPoints(profile.spouseCanadianWork)
    : 0;

  const skills = transferability(profile);
  const frenchBonus =
    profile.secondLanguage >= 7
      ? profile.firstLanguage >= 5
        ? 50
        : 25
      : 0;
  const extra =
    frenchBonus +
    (profile.canadianStudy === "oneTwo" ? 15 : profile.canadianStudy === "threePlus" ? 30 : 0) +
    (profile.sibling ? 15 : 0) +
    (profile.pnp ? 600 : 0);

  return {
    core,
    spouse,
    skills,
    frenchBonus,
    extra,
    total: Math.min(1200, core + spouse + skills.total + extra),
  };
}

function gap(score: number, target: number) {
  return score >= target ? `高 ${score - target} 分` : `低 ${target - score} 分`;
}

function buildSuggestions(profile: Profile, streamMode: StreamMode) {
  const frenchSuggestions = [
    {
      title: "把法语四项稳定到 NCLC 7+",
      value: profile.secondLanguage >= 7 ? "已满足类别门槛" : `还差 ${7 - profile.secondLanguage} 个等级`,
      priority: profile.secondLanguage >= 7 ? "完成" : "最高",
    },
    {
      title: "英语提升到 CLB 5+ 四项",
      value: profile.firstLanguage >= 5 ? "法语额外分按 50 分计" : "可把法语额外分从 25 提到 50",
      priority: profile.firstLanguage >= 5 ? "完成" : "高",
    },
    {
      title: "英语冲 CLB 9",
      value: profile.firstLanguage >= 9 ? "已触发高档转移分" : "可明显提高核心分和转移分",
      priority: profile.firstLanguage >= 9 ? "完成" : "中",
    },
    {
      title: "加拿大工作经验累积",
      value:
        profile.canadianWork >= 2
          ? "已进入更高转移分区间"
          : profile.canadianWork === 1
            ? "再到 2 年通常更有价值"
            : "1 年即可带来核心分和转移分",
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
      title: "英语冲 CLB 9+ 四项",
      value: profile.firstLanguage >= 9 ? "已触发高档转移分" : "普通 EE 更依赖高语言和组合分",
      priority: profile.firstLanguage >= 9 ? "完成" : "最高",
    },
    {
      title: "英语冲 CLB 10",
      value: profile.firstLanguage >= 10 ? "第一语言核心分接近满档" : "可继续抬高核心语言分",
      priority: profile.firstLanguage >= 10 ? "完成" : "高",
    },
    {
      title: "加拿大工作经验累积",
      value:
        profile.canadianWork >= 2
          ? "已进入更高转移分区间"
          : profile.canadianWork === 1
            ? "再到 2 年通常更有价值"
            : "1 年即可带来核心分和转移分",
      priority: profile.canadianWork >= 2 ? "完成" : "高",
    },
    {
      title: "省提名 PNP",
      value: profile.pnp ? "已计入 600 分" : "普通 EE 分数不够时最强补位",
      priority: profile.pnp ? "完成" : "高",
    },
    {
      title: "法语作为额外 CRS 加分",
      value: profile.secondLanguage >= 7 ? "已计入法语额外分" : "即使不走法语类别，也可增加 CRS",
      priority: profile.secondLanguage >= 7 ? "完成" : "中",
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
  const max = 900;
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
  const eligibleFrench = profile.secondLanguage >= 7 && profile.outsideQuebec;
  const eligibleOrdinary = profile.outsideQuebec;
  const historyRows = historyView === "primary" ? primaryAnnual : expressEntryAnnual;
  const statusCard =
    streamMode === "french"
      ? {
          title: "法语类别资格",
          className: eligibleFrench ? "score-card eligible" : "score-card blocked",
          value: eligibleFrench ? "具备资格" : "暂不具备",
          note: "法语 NCLC 7+ 四项，且计划定居魁北克以外",
        }
      : {
          title: "普通 EE 参考",
          className: eligibleOrdinary ? "score-card eligible" : "score-card blocked",
          value: eligibleOrdinary ? "可参与排序" : "先确认定居意向",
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
              <p>按 2025-03-25 后 CRS 规则估算，job offer 不再计额外分。</p>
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

          <NumberField
            label="英语 CLB 四项最低"
            max={10}
            min={0}
            value={profile.firstLanguage}
            onChange={(value) => set("firstLanguage", value)}
          />

          <NumberField
            label="法语 NCLC 四项最低"
            max={10}
            min={0}
            value={profile.secondLanguage}
            onChange={(value) => set("secondLanguage", value)}
          />

          <div className="field compact">
            <span>配偶 / 同居伴侣</span>
            <div className="toggle-row">
              <Toggle active={!profile.spouse} label="无或不随行" onClick={() => set("spouse", false)} />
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
              <NumberField
                label="配偶语言 CLB"
                max={10}
                min={0}
                value={profile.spouseLanguage}
                onChange={(value) => set("spouseLanguage", value)}
              />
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
            label="加拿大工作经验"
            max={5}
            min={0}
            suffix={profile.canadianWork >= 5 ? "+ 年" : " 年"}
            value={profile.canadianWork}
            onChange={(value) => set("canadianWork", value)}
          />

          <NumberField
            label="境外工作经验"
            max={3}
            min={0}
            suffix={profile.foreignWork >= 3 ? "+ 年" : " 年"}
            value={profile.foreignWork}
            onChange={(value) => set("foreignWork", value)}
          />

          <div className="field compact">
            <span>加拿大境内学习经历</span>
            <div className="toggle-row three">
              <Toggle active={profile.canadianStudy === "none"} label="无" onClick={() => set("canadianStudy", "none")} />
              <Toggle active={profile.canadianStudy === "oneTwo"} label="1-2 年" onClick={() => set("canadianStudy", "oneTwo")} />
              <Toggle active={profile.canadianStudy === "threePlus"} label="3 年+" onClick={() => set("canadianStudy", "threePlus")} />
            </div>
          </div>

          <div className="check-grid">
            <label>
              <input checked={profile.sibling} type="checkbox" onChange={(event) => set("sibling", event.target.checked)} />
              加拿大兄弟姐妹
            </label>
            <label>
              <input checked={profile.tradeCertificate} type="checkbox" onChange={(event) => set("tradeCertificate", event.target.checked)} />
              加拿大技工资格证
            </label>
            <label>
              <input checked={profile.pnp} type="checkbox" onChange={(event) => set("pnp", event.target.checked)} />
              已获省提名 PNP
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

          <div className="score-grid">
            <article className="score-card primary">
              <p>CRS 总分</p>
              <strong>{result.total}</strong>
              <span>/ 1200</span>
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

          <div className="gap-grid">
            <article>
              <span>最近一次{streamLabel}抽选</span>
              <strong>{latestRound.crs}</strong>
              <p>{latestRound.date}，{gap(result.total, latestRound.crs)}</p>
            </article>
            <article>
              <span>{streamMode === "french" ? "2026 法语前 6 次平均" : "普通近 6 次平均"}</span>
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
                : "普通/综合抽选指 General / No Program Specified；官方数据中该类最新轮次为 2024-04-23。"}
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
            CRS 官方页面说明，2025 年 3 月 25 日起当前和未来 EE 候选人的 job offer 额外分已移除；如果 job offer 是某些项目资格条件的一部分，仍应在 EE 档案中填写。
          </p>
        </article>
        <article>
          <h2>使用边界</h2>
          <p>
            本工具是学习和规划用估算器，不判断你是否符合 FSW、CEC 或 FST 等 EE 项目资格，也不构成移民建议。分数、类别、邀请频率和项目规则会变化。
          </p>
          <p>数据来源截至 {dataUpdated}，历史邀请分数来自 IRCC Canada.ca 公开 JSON 数据。</p>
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
