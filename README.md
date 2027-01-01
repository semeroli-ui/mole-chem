# 摩尔 · 化学知识点题库（MOLE LAB）

一个部署在 Cloudflare Workers 上的高中化学知识点题库应用：落地页、登录注册（必须勾选同意隐私政策与服务条款）、学生刷题、管理员后台，数据分别存放在 D1 / KV / R2。

- 技术栈：Cloudflare Workers + Hono（API）+ D1（数据）+ KV（会话）+ R2（图片资源）+ Vite + React 19 + Tailwind CSS v4
- 设计语言：明亮实验室 · 翡翠绿，浅色为默认主题（`#eef7f1` 底 + 白色面板 + 翡翠绿 `#0a8a60` 强调色），全直角体系，元素符号与公式使用 Geist Mono
- 双主题：浅色（默认，明亮实验室）/ 墨绿夜光暗色（`#14291f` 底 + `#1b3a2b` 面板 + 荧光绿 `#b6f03c` 强调色），右上角太阳 / 月亮按钮切换，选择记在 localStorage（`mole-theme-v2`），首屏无闪烁
- 全息登录舞台：落地页页首登录框、`/login` 与 `/register` 共用「悬浮玻璃登录卡 + 向下光锥 + 发光投影基座」的全息投影造型（`login-holo.css` + `.holo-scope` 颜色变量作用域），卡片悬浮、扫描线、上升光点、基座呼吸光晕；浅色为白玻璃卡 + 青绿光锥，暗色为墨绿玻璃卡 + 荧光绿光锥
- 自动聚焦：打开落地页（未登录时）、`/login`、`/register`，光标直接落在账号 / 用户名字段（`focus({ preventScroll: true })`，不引起滚动跳动）；退出登录后落地页账号框重新获得焦点
- 强制 HTTPS：Worker 入口中间件把所有 `http://` 请求 301/308 跳到 `https://`（自定义域名经 CNAME 接入时同样生效），非本地响应附带 HSTS
- 专属动效：`MoleculeCanvas` 漂浮元素符号、分子键网络、苯环与上升气泡（颜色与字形跟随主题强调色）；`ChemHero` 落地页 Hero = 实验室动画视频（`public/media/hero-lab.mp4` + 首帧封面 `hero-lab-poster.jpg`，静音自动播放、进入视口才播、播完淡出从头再播；不因系统「减少动画」偏好而停播，点击视频可暂停/继续，仅省流量模式只显示封面）与全息登录舞台并排，文案横栏压在下方
- 页首布局：桌面（≥1024px）上排左视频 + 右全息登录框并排（视频占主栏约 890×556@1440，带荧光外发光与四角括号），下排整条文案横栏（细分割线上：左标语、右简介 + 按钮），高 900 / 768 均一屏装下，1024–1180 收窄全息列把宽度让给视频；手机（≤639px）单列顺序为「视频 → 全息登录框 → 文案」，视频与全息舞台直接顶在导航下，方程式滚动条隐藏；Pad 竖屏（640–1023px）单列仍为「文案 → 视频 → 登录框」
- 全套图标：锥形瓶 + 荧光溶液（`scripts/gen-icons.mjs` 用 sharp 生成 16/32/180/192/512/maskable/ico/og-image）
- 服务联系邮箱：soralabe@foxmail.com（已展示在落地页页脚、隐私政策、服务条款）

---

## 一、功能一览

| 模块 | 说明 |
| --- | --- |
| 落地页 `/` | Hero（左侧放大的实验室动画视频：烧瓶里的化学世界，带 LIVE 角标、标题字幕与知识点/题量统计、四角荧光括号、外发光、下方方程式滚动条；右侧并排全息投影登录框；两者下方为整条文案横栏：左标语「把每个知识点，配成你的答案。」、右简介 + 开始刷题/浏览知识点按钮；顶栏只保留主题切换与「开始刷题」，不再单独放登录入口）、Bento 功能区、知识点地图、三步使用说明、页脚（隐私政策 / 服务条款 / 管理员入口） |
| 浅色 / 暗黑主题 | 浅色为默认（明亮实验室），暗色为墨绿夜光；落地页、登录注册、刷题、后台、法务页均有两套配色；顶栏太阳 / 月亮按钮切换；通过 `<html data-theme>` + CSS 变量实现，`index.html` 内联脚本在首屏前应用已存主题 |
| 登录 `/login` | 全息投影舞台；账号（用户名或邮箱）+ 密码（可显隐），进入页面自动聚焦账号框；**未勾选「我已阅读并同意《隐私政策》与《服务条款》」时登录按钮禁用**，服务端同样校验（落地页登录框同规则） |
| 注册 `/register` | 全息投影舞台；用户名 3-20 位、邮箱、密码 ≥ 8 位（可显隐），进入页面自动聚焦用户名；同样必须勾选同意才能注册；注册即登录 |
| 隐私政策 `/privacy` | 收集哪些信息、用途、D1/KV/R2 存储说明、`mol_session` Cookie 说明、用户权利等 |
| 服务条款 `/terms` | 服务说明、账号规范、使用规范、教材版本差异免责等 |
| 学生刷题 `/app` | 左侧知识点列表（含作答进度条），右侧题目卡片：单选 / 多选 / 判断 / 简答，提交后即时判分、高亮正误、显示解析；每轮结束给出正确率 |
| 错题本 `/app` → 错题本 | 答错的题自动进入错题本（累计错误次数）；可「重做全部错题」，重做答对后自动移出，也可手动移出或收藏 |
| 收藏 `/app` → 收藏 | 刷题时点题目右上角「收藏」加入收藏夹，收藏页可随时回看题目与解析、取消收藏 |
| 导出答题记录 `/app` → 导出答题记录 | 一键下载 CSV（含 BOM，Excel 直接打开）：时间、知识点、题型、题目、我的选择、正确答案、结果 |
| 管理员后台 `/admin` | 概览统计、用户管理（查看注册信息 / 重置密码 / 停用启用 / 删除）、知识点卡片增删改、题库增删改（含选项与答案设置）、R2 图片资源上传与删除 |
| 个人 | 修改密码（学生与管理员均可），修改后旧会话失效并换发新会话 |

### 默认账号（来自 `db/seed.sql`）

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 管理员 | `admin` | `Mole@2026` |
| 演示学生 | `student` | `Mole@2026` |

> 部署到公网前，请先登录 `admin`，在右上角「修改密码」中改掉默认密码；演示账号 `student` 可自行在后台删除。

### 种子题库

10 个章节、14 个高中化学知识点卡片（化学计量 / 化学实验基础 / 离子反应与氧化还原 / 元素及其化合物 / 物质结构与元素周期律 / 化学反应与能量 / 化学反应速率与平衡 / 水溶液中的离子平衡 / 有机化学基础 / 化学与生活），共 56 道题（每个知识点 4 题：单选、多选、判断、简答各 1 道），全部带解析。可在后台继续增删改。

另有 `db/exam-taishan-2027.sql`：整卷录入「泰山教育联盟 2027 届高三考试模拟（2026.12）化学试题」20 道题（单选 10 + 不定项 5 + 非选择题 5），统一标注来源 `2026年12月·泰山联盟2027届高三模拟`；17 张试题配图存放在 R2（`assets/ts2027-*.png`，题目里用 `![说明](/api/files/assets/ts2027-q04.png)` 引用），并写入 `assets` 表元信息。脚本幂等：重复执行会先按来源删除再重新插入。执行后题库共 76 题。

> 化学式与方程式直接用 Unicode 上下标书写（如 `2Na + 2H₂O = 2NaOH + H₂↑`、`CH₃COO⁻`），`MathText` 会把 Unicode 下标（₀-₉ₙ₊₋）与上标（⁰-⁹⁺⁻）转成真正的 `<sub>/<sup>` 渲染（`.chem-sub` / `.chem-sup` 样式）；只有显式写 `$...$`（行内）或 `$$...$$`（块级）时才会交给 KaTeX 排版。

### 题目来源标注（`questions.source`）

每道题都有来源字段，接口默认 `'原创'`，写题时可按实际标注，例如：

| 来源写法 | 适用场景 |
| --- | --- |
| `原创` | 自己编写的新题（默认值） |
| `题库整理` | 老题整理、来源不明 |
| `2026年高考真题` | 高考真题 |
| `2026年高考模拟` | 各地模考、联考题 |
| `2026年12月·泰山联盟2027届高三模拟` | 本次录入的整卷试题 |

学生刷题页与后台题目列表都会显示「来源：xxx」徽标（非「原创/题库整理」时高亮），后台编辑题目时可在「来源」输入框中填写或选择（datalist 已内置上面几种常用写法）。

---

## 二、目录结构

```
mole-chem/
├─ wrangler.toml          # Workers 配置：D1 / KV / R2 / 静态资源绑定
├─ vite.config.ts         # Vite + React + Tailwind v4
├─ index.html
├─ db/
│  ├─ schema.sql          # D1 建表语句
│  ├─ seed.sql            # 管理员、演示账号、14 个知识点与 56 道原创题的种子数据
│  └─ exam-taishan-2027.sql # 泰山联盟 2027 届高三模拟化学 20 题 + 17 张配图的 assets 元信息（可重复执行）
├─ public/
│  ├─ favicon.svg         # 项目图标（锥形瓶 + 荧光溶液）
│  ├─ manifest.webmanifest、robots.txt、sitemap.xml
│  ├─ icons/              # 由 scripts/gen-icons.mjs 生成的 PNG / ICO / OG 图
│  └─ media/              # 页首动画视频 hero-lab.mp4（1344×768，约 2.4MB）与首帧封面 hero-lab-poster.jpg
├─ scripts/gen-icons.mjs  # 图标与 og-image 生成脚本（sharp）
└─ src/
   ├─ worker/             # Cloudflare Worker 后端（Hono）
   │  ├─ index.ts         # 入口：强制 HTTPS 中间件 + API 路由 + 静态资源回退
   │  ├─ types.ts
   │  ├─ lib/crypto.ts    # PBKDF2-SHA256 密码哈希
   │  ├─ lib/session.ts   # KV 会话 + requireAuth / requireAdmin 中间件
   │  └─ routes/
   │     ├─ auth.ts       # 注册 / 登录 / 退出 / me / 改密码
   │     ├─ study.ts      # 知识点、题目、作答记录、统计
   │     └─ admin.ts      # 用户、知识点、题库、R2 资源
   └─ client/             # 前端（React）
      ├─ App.tsx          # 路由与权限守卫
      ├─ pages/           # Landing / Login / Register / Practice / Admin / Privacy / Terms
      ├─ components/      # Logo、MoleculeCanvas、ChemHero、login-holo.css（全息登录舞台）、ChangePassword、LegalPage、MathText
      └─ lib/             # api 封装、登录态 Context、主题、化学文本分段
```

---

## 三、本地运行（不需要 Cloudflare 账号）

`wrangler dev` 会在本地模拟 D1 / KV / R2。

```bash
npm install

# 1. 初始化本地数据库（建表 + 导入种子数据）
npm run db:local

# 2. 构建前端
npm run build

# 3. 启动（默认 http://127.0.0.1:8787）
npm run preview
```

打开 `http://127.0.0.1:8787` 即可看到落地页，用上面的默认账号登录。

> 本地数据保存在 `.wrangler/state` 下（已 gitignore）。想重置本地数据：删除 `.wrangler` 目录后重新执行 `npm run db:local`。
> 图标已生成并入库；改了 `public/favicon.svg` 或 `scripts/gen-icons.mjs` 后执行 `npm run icons` 重新生成。

---

## 四、推送到 GitHub

仓库已 `git init` 并完成首次提交，远端为 `https://github.com/semeroli-ui/mole-chem`：

```bash
git remote -v                                  # 确认 origin
git push -u origin main                        # 推送主分支
```

如果本机还没配置 Git 身份或凭据，先执行：

```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"
```

---

## 五、部署到 Cloudflare

### 1. 登录 wrangler

```bash
npx wrangler login
```

### 2. Cloudflare 资源已创建并写入配置

以下资源已经建好，ID 已填进 `wrangler.toml`，不需要重复创建：

| 资源 | 名称 | ID / 说明 | 绑定变量 |
| --- | --- | --- | --- |
| D1 数据库 | `mole-chem-db` | `836f9e6d-388d-4653-984e-9c288d78d30f` | `DB` |
| KV 命名空间 | `mole-chem-sessions` | `b22d16f0110742b3bd42f0b136029f2d` | `SESSIONS` |
| R2 存储桶 | `mole-chem-assets` | — | `BUCKET` |

> 绑定变量名必须保持 `DB`、`SESSIONS`、`BUCKET` 不变，否则后端读不到。

### 3. 初始化线上数据库

```bash
npm run db:remote
```

（等价于依次执行 `wrangler d1 execute mole-chem-db --remote --file=./db/schema.sql` 和 `--file=./db/seed.sql`）

### 4. 构建并部署

```bash
npm run deploy
```

等价于 `vite build && wrangler deploy`。**当前线上地址**：<https://mole-chem.yutongli895-ac6.workers.dev>

### 5. 首次登录后

1. 打开部署后的地址，用 `admin / Mole@2026` 登录（记得勾选同意条款）。
2. 右上角「修改密码」改掉默认管理员密码。
3. 需要的话，在后台「用户」里删除演示账号 `student`。
4. 可选：在 Cloudflare 控制台 → Workers & Pages → `mole-chem` → Settings → Domains & Routes 绑定自定义域名。

### 以后更新代码

```bash
git add -A && git commit -m "..." && git push
npm run deploy
```

（想自动部署，可以在 GitHub 仓库设置 Secrets `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID`，再加一个 `cloudflare/wrangler-action` 的 workflow；本仓库未预置，需要时再加。）

---

## 六、数据模型（D1）

| 表 | 主要字段 | 说明 |
| --- | --- | --- |
| `users` | username、email、password_hash、role、status、agreed_terms、agreed_at、created_at、last_login_at | `role`：user / admin；`status`：active / disabled |
| `knowledge_points` | name、chapter、summary、formula、sort_order | 知识点卡片 |
| `questions` | kp_id、type(single/multiple/judge/essay)、stem、options(JSON)、answer(JSON 索引数组或文本)、answer_text、explanation、difficulty | 题目 |
| `practice_logs` | user_id、question_id、correct、selected、created_at | 每次作答记录（含所选选项），用于统计与 CSV 导出 |
| `wrong_book` | user_id、question_id、wrong_count、resolved、last_wrong_at | 错题本：答错写入/累计；答对后 `resolved=1`（不再出现在错题本） |
| `favorites` | user_id、question_id、created_at | 收藏夹 |
| `assets` | key、name、mime、size、uploaded_by、created_at | R2 文件元信息 |

## 七、API 一览

| 方法 | 路径 | 权限 | 说明 |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | 公开 | 注册（`agree: true` 必填） |
| POST | `/api/auth/login` | 公开 | 登录（`{ account, password, agree: true }`，`agree` 必填） |
| POST | `/api/auth/logout` | 公开 | 退出 |
| GET | `/api/auth/me` | 公开 | 当前登录用户 |
| PATCH | `/api/auth/password` | 登录 | 修改自己的密码 |
| GET | `/api/public/overview` | 公开 | 落地页数据（知识点、题目数、用户数） |
| GET | `/api/knowledge-points` | 登录 | 知识点 + 个人作答进度 |
| GET | `/api/questions?kp=1` | 登录 | 按知识点取题（含答案与解析） |
| POST | `/api/practice` | 登录 | 提交一条作答记录（`{ questionId, correct, selected }`） |
| GET | `/api/stats` | 登录 | 个人汇总统计（含错题数、收藏数） |
| GET | `/api/wrong-book` | 登录 | 错题本（`?all=1` 可包含已掌握的题） |
| DELETE | `/api/wrong-book/:questionId` | 登录 | 从错题本移除 |
| GET | `/api/favorites` | 登录 | 收藏列表 |
| POST | `/api/favorites/:questionId` | 登录 | 收藏 / 取消收藏（切换） |
| GET | `/api/practice/export` | 登录 | 导出个人答题记录 CSV（文件名 `mole-chem-practice-records-YYYY-MM-DD.csv`） |
| GET | `/api/admin/overview` | 管理员 | 后台概览 |
| GET | `/api/admin/users` | 管理员 | 用户列表（`?q=` 搜索） |
| PATCH | `/api/admin/users/:id/status` | 管理员 | 启用 / 停用 |
| POST | `/api/admin/users/:id/password` | 管理员 | 重置任意用户密码 |
| DELETE | `/api/admin/users/:id` | 管理员 | 删除普通用户 |
| GET/POST/PATCH/DELETE | `/api/admin/knowledge-points[/:id]` | 管理员 | 知识点卡片 CRUD |
| GET/POST/PATCH/DELETE | `/api/admin/questions[/:id]` | 管理员 | 题库 CRUD |
| POST/GET/DELETE | `/api/admin/assets[/:id]` | 管理员 | R2 图片上传 / 列表 / 删除（≤5MB，仅图片） |
| GET | `/api/files/*` | 公开 | 读取 R2 文件 |

## 八、安全说明

- 密码使用 PBKDF2-SHA256（10 万次迭代 + 16 字节随机盐）哈希存储，不保存明文。
- 会话令牌为 32 字节随机数，存于 KV（30 天过期），通过 `HttpOnly`、`SameSite=Lax` Cookie（`mol_session`）传递；HTTPS 下自动加 `Secure`。
- 修改密码后会删除旧会话并换发新会话。
- 管理员接口统一经过 `requireAdmin` 中间件；被停用的账号无法登录和调用接口。
- 所有 SQL 使用 D1 预处理语句参数绑定，防止注入。
- 注册与登录都强制校验 `agree === true`，服务端不信任前端禁用状态。
- 生产环境建议在 Cloudflare 开启 Access / WAF 等按需加固。
