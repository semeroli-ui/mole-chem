-- 泰山教育联盟 2027 届高三考试模拟（2026.12）化学试题 · 导入脚本
-- 来源标注统一为：2026年12月·泰山联盟2027届高三模拟
-- 配图已上传至 R2（mole-chem-assets/assets/ts2027-*.png），此处写入 assets 元信息

DELETE FROM practice_logs WHERE question_id IN (SELECT id FROM questions WHERE source = '2026年12月·泰山联盟2027届高三模拟');
DELETE FROM wrong_book WHERE question_id IN (SELECT id FROM questions WHERE source = '2026年12月·泰山联盟2027届高三模拟');
DELETE FROM favorites WHERE question_id IN (SELECT id FROM questions WHERE source = '2026年12月·泰山联盟2027届高三模拟');
DELETE FROM questions WHERE source = '2026年12月·泰山联盟2027届高三模拟';

INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q04.png', '泰山联盟2027届化学-第4题图.png', 'image/png', 119296, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q07.png', '泰山联盟2027届化学-第7题图.png', 'image/png', 76000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q09.png', '泰山联盟2027届化学-第9题图.png', 'image/png', 84000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q10.png', '泰山联盟2027届化学-第10题图.png', 'image/png', 112000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q12.png', '泰山联盟2027届化学-第12题图.png', 'image/png', 140000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q13.png', '泰山联盟2027届化学-第13题图.png', 'image/png', 78000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q14.png', '泰山联盟2027届化学-第14题图.png', 'image/png', 85000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q15.png', '泰山联盟2027届化学-第15题图.png', 'image/png', 165000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q16.png', '泰山联盟2027届化学-第16题图.png', 'image/png', 92000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q17.png', '泰山联盟2027届化学-第17题图.png', 'image/png', 115000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q18a.png', '泰山联盟2027届化学-第18题安全图标.png', 'image/png', 76819, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q18b.png', '泰山联盟2027届化学-第18题抽滤装置.png', 'image/png', 58000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q18c.png', '泰山联盟2027届化学-第18题仪器.png', 'image/png', 39000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q19a.png', '泰山联盟2027届化学-第19题图1.png', 'image/png', 43000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q19b.png', '泰山联盟2027届化学-第19题图2.png', 'image/png', 58000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q20a.png', '泰山联盟2027届化学-第20题催化机理.png', 'image/png', 90000, 1, '2026-12-31T08:30:00.000Z');
INSERT OR IGNORE INTO assets (key, name, mime, size, uploaded_by, created_at) VALUES ('assets/ts2027-q20b.png', '泰山联盟2027届化学-第20题图像.png', 'image/png', 98000, 1, '2026-12-31T08:30:00.000Z');

INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (4, 'single', '古文献富载化学知识。下列文献所述不涉及氧化还原反应的是', '["“（钟乳石）多生岩穴……溜汁结就”","“凡酿酒失所味醋者……皆宜回作醋”","“丹砂（HgS）烧之成水银”","“强水（HNO₃）能蚀五金……惟玻璃可盛”"]', '[0]', 'A项描述钟乳石的形成，涉及CaCO₃ + H₂O + CO₂ ⇌ Ca(HCO₃)₂的溶解与分解，各元素化合价均未改变，不涉及氧化还原反应；B项酿酒变醋是乙醇被氧化为乙酸；C项HgS受热生成Hg，Hg元素由+2价降为0价；D项硝酸与金属反应时N元素化合价降低，均涉及氧化还原反应。', 1, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (14, 'single', '化学与生活、生产密切相关。下列说法正确的是', '["工业上利用Na与TiCl₄溶液冶炼钛","生石灰用作食品包装中的抗氧化剂","漂白液与洁厕灵混用以增强杀菌效果","FeCl₃溶液用于腐蚀铜箔制造印刷电路板"]', '[3]', 'A项Na与水剧烈反应，不能从TiCl₄水溶液中置换出Ti，工业上常用Na（或Mg）在高温下还原熔融TiCl₄；B项生石灰的作用是吸水，作干燥剂而非抗氧化剂；C项漂白液中的NaClO与洁厕灵中的HCl反应生成有毒的Cl₂，不能混用；D项2Fe³⁺ + Cu = 2Fe²⁺ + Cu²⁺，可用于腐蚀铜箔制造印刷电路板，正确。', 1, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (2, 'single', '下列做法违反化学实验室安全要求的是', '["强碱溶液不慎沾到皮肤上，立即用大量水冲洗，再用硼酸溶液冲洗","制氯气时气体泄漏，用蘸有饱和Na₂CO₃溶液的湿毛巾捂住口鼻撤退","粗盐提纯获得氯化钠晶体后，灼热的蒸发皿需用坩埚钳夹取","被玻璃割伤时，先除去伤口处残留杂物，再用稀双氧水擦洗"]', '[1]', '氯气有毒且密度比空气大，泄漏时应迅速向上风向（高处）撤离，并用浸有NaOH溶液的湿毛巾捂住口鼻；饱和Na₂CO₃溶液碱性较弱，吸收Cl₂的能力有限，不能起到可靠防护作用，B项违反安全要求。A、C、D均为正确操作。', 1, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (2, 'single', '利用下列装置（夹持装置略）进行实验，能达到实验目的的是
![第4题 实验装置图](/api/files/assets/ts2027-q04.png)', '["测定反应热","铁钉镀铜","制备溴苯并验证有HBr产生","制备氨气"]', '[3]', 'A项缺少环形玻璃搅拌棒，且铜质搅拌器导热快，易造成热量散失，不能准确测定反应热；B项电镀时镀件铁钉应接电源负极（阴极）、铜片接正极，图中未接电源且连接错误；C项制溴苯需用苯与液溴在FeBr₃（或铁粉）催化下反应，挥发出的Br₂也能使AgNO₃溶液产生淡黄色沉淀，干扰HBr的检验；D项浓氨水滴入NaOH固体，NaOH溶解放热且提供OH⁻，使NH₃·H₂O分解放出NH₃，可用于制备氨气，正确。', 2, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (5, 'single', '关于下列物质性质描述正确的是
①SO₂　②Na₂O₂　③KHCO₃　④Br₂', '["①②均能使石蕊溶液褪色","②③加热时均产生气体","③④均能与苯酚溶液反应","①④均能使氢硫酸溶液产生浑浊"]', '[3]', '①SO₂只能使石蕊溶液变红，不能使其褪色，②Na₂O₂不能使石蕊溶液褪色，A错误；②Na₂O₂受热不产生气体，③KHCO₃受热分解生成CO₂，B错误；KHCO₃不与苯酚反应，C错误；①SO₂ + 2H₂S = 3S↓ + 2H₂O，④Br₂ + H₂S = 2HBr + S↓，均析出硫使溶液变浑浊，D正确。', 2, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (13, 'single', '环己烯（结构略）为重要的化工原料，实验室常用环己醇制备，过程如下：
Ⅰ．用浓磷酸和环己醇混合加热制备环己烯，蒸馏得到对应馏分；
Ⅱ．用饱和Na₂CO₃溶液、饱和食盐水依次洗涤、分液；
Ⅲ．向有机相中加入无水CaCl₂，过滤后经操作M，得到产物。
下列说法错误的是', '["Ⅰ中浓磷酸可用NaOH乙醇溶液代替","Ⅱ中洗涤时需要边振荡边放气","Ⅲ中无水CaCl₂的作用是吸水且除醇","操作M须选用温度计"]', '[0]', '环己醇在浓磷酸催化、加热条件下发生消去反应生成环己烯，浓磷酸兼作催化剂和脱水剂；NaOH乙醇溶液不能使环己醇脱水（NaOH乙醇溶液用于卤代烃的消去反应），A错误。分液漏斗洗涤需边振荡边放气，B正确；无水CaCl₂用于吸水并除去残留的环己醇，C正确；操作M为蒸馏，需用温度计控制馏分温度，D正确。', 2, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (13, 'single', '黄酮醇（N）具有抗菌消炎等生理活性，可由M反应获得。下列说法错误的是
![第7题 M→N 转化关系图](/api/files/assets/ts2027-q07.png)', '["M能与丙酮发生缩聚反应","M与N均能与NaOH溶液反应","M与N可用FeCl₃溶液区分","N与足量H₂反应后的产物中有5个手性碳原子"]', '[0]', 'M分子中只有酚羟基与酮羰基，不能与丙酮发生缩聚反应，A错误；M含酚羟基，N含烯醇式羟基，均能与NaOH溶液反应，B正确；M遇FeCl₃溶液显紫色，N遇FeCl₃溶液显绿色，可以区分，C正确；N与足量H₂加成后得到全氢化产物，分子中有5个手性碳原子，D正确。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (8, 'single', '下列事实与原因解释相符合的是', '["石墨作为润滑剂——石墨层内存在离域π键","热稳定性：H₂O>H₂S——水分子间形成氢键","甲基吡啶的碱性强于吡啶——甲基的推电子作用使N原子电子云密度增大","无法通过电解熔融AlCl₃冶炼铝——AlCl₃为共价晶体"]', '[2]', 'A项石墨作润滑剂是因为层与层之间以微弱的分子间作用力结合、容易滑动，与层内离域π键无关；B项H₂O的热稳定性大于H₂S，是因为O—H键的键能大于S—H键，氢键只影响沸点等物理性质；C项甲基是推电子基团，使吡啶环上N原子电子云密度增大，碱性增强，解释相符；D项AlCl₃是分子晶体（共价化合物），熔融时不导电，不能用于电解冶炼铝，解释错误。', 2, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (9, 'single', 'P₄Sₙ系列化合物是以P₄正四面体为骨架的衍生物，部分物质结构如图。下列说法正确的是
![第9题 P₄Sₙ 结构图](/api/files/assets/ts2027-q09.png)', '["基态原子的电离能：I₁(P)>I₂(S)","X中所有磷硫键键长均相等","Y存在所有P原子化学环境相同的同分异构体","Z中P原子存在两种杂化方式"]', '[2]', 'A项P的第一电离能小于S的第二电离能，即I₁(P)<I₂(S)，错误；B项X（P₄S₅）中P—S键所处的化学环境不同，键长不完全相等，错误；C项Y（P₄S₄）存在所有P原子化学环境相同的同分异构体，正确；D项Z（P₄S₃）中P原子均为sp³杂化，只有一种杂化方式，错误。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (11, 'multiple', '二氧化碳加氢制乙烯过程中的主要反应有：
①2CO₂(g) + 6H₂(g) ⇌ C₂H₄(g) + 4H₂O(g)　ΔH₁<0
②CO₂(g) + H₂(g) ⇌ CO(g) + H₂O(g)　ΔH₂
密闭容器中，按c(CO₂)∶c(H₂)=1∶3投料进行反应，p₁、p₂压强下CO₂的平衡转化率和p₃压强下反应相同时间内CO₂实际转化率随温度的变化如图。下列说法错误的是
![第10题 CO₂转化率随温度变化图](/api/files/assets/ts2027-q10.png)', '["体系压强：p₂<p₃","反应焓变：ΔH₁<ΔH₂","500 ℃下，平衡时c(H₂)：p₁<p₂","p₁压强下，平衡时n(CO)/n(CO₂)：200 ℃<300 ℃"]', '[2]', 'A项反应①正反应气体分子数减小，增大压强平衡正向移动，CO₂平衡转化率增大，故p₁>p₂；p₃为相同时间内的实际转化率，由“实际转化率低于平衡转化率”及压强对速率的影响可知p₃>p₂，A正确；B项反应①为放热反应（ΔH₁<0），反应②为吸热反应（ΔH₂>0），故ΔH₁<ΔH₂，B正确；C项500 ℃时p₁、p₂对应的CO₂平衡转化率相等（两曲线相交），投料比相同时平衡时c(H₂)相等，C错误；D项升高温度反应②正向移动，n(CO)增大、n(CO₂)减小，比值增大，D正确。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (2, 'multiple', '由下列操作及现象无法得出相应结论的是', '["向饱和CaSO₄溶液中加入等体积饱和Na₂CO₃溶液，产生白色沉淀——Ksp(CaSO₄)>Ksp(CaCO₃)","木炭与浓硝酸混合加热时有红棕色气体产生——木炭将硝酸还原为NO₂","破损的镀锌铁片与酸化的3% NaCl溶液充分接触，取溶液滴加铁氰化钾溶液，无蓝色沉淀生成——破损的镀层锌仍能防止铁被腐蚀","向同浓度NaBr和NaI混合溶液中加入CCl₄，再逐滴加入氯水并振荡，CCl₄层先出现紫红色——还原性：I⁻>Br⁻"]', '[0,1]', 'A项饱和Na₂CO₃溶液中c(CO₃²⁻)很大，Q(CaCO₃)>Ksp(CaCO₃)即可产生沉淀，不能说明Ksp(CaSO₄)>Ksp(CaCO₃)，无法得出结论；B项浓硝酸受热分解也能产生红棕色NO₂，不能证明木炭将硝酸还原为NO₂，无法得出结论；C项铁氰化钾溶液可用于检验Fe²⁺，无蓝色沉淀说明无Fe²⁺生成，镀锌层仍能保护铁，能得出结论；D项CCl₄层先出现紫红色说明先析出I₂，Cl₂优先氧化I⁻，还原性I⁻>Br⁻，能得出结论。', 2, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (10, 'multiple', '一种可充电电池利用电催化电极（Ni-CuO）还原污水中的NO₃⁻为NH₃，装置如图所示。下列说法正确的是
![第12题 电池装置图](/api/files/assets/ts2027-q12.png)', '["放电时，电流从铝电极经导线流向负载","放电时，每还原1 mol NO₃⁻为NH₃，负极区溶液质量增加208 g","充电时，阴极区溶液的pH基本不变","充电时，电池总反应为4[Al(OH)₄]⁻+4H⁺=（通电）4Al+3O₂↑+10H₂O"]', '[1]', 'A项放电时铝为负极，电子由铝电极经外电路流向正极，电流方向从正极经负载流向负极，错误；B项正极反应为NO₃⁻+6H₂O+8e⁻=NH₃+9OH⁻，每还原1 mol NO₃⁻转移8 mol电子，负极区溶解(8/3) mol Al（72 g）并迁入8 mol OH⁻（136 g），溶液质量净增208 g，正确；C项充电时阴极区[Al(OH)₄]⁻得电子生成Al并释放OH⁻，pH增大，错误；D项充电时总反应应为4[Al(OH)₄]⁻=（通电）4Al+3O₂↑+6H₂O+4OH⁻，错误。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (7, 'multiple', '回收废铅膏（含PbSO₄、PbO₂、Pb和少量BaSO₄、Fe₂O₃）中铅元素的流程如下：
![第13题 废铅膏回收流程图](/api/files/assets/ts2027-q13.png)
已知：PbSO₄+4NH₃·H₂O=[Pb(NH₃)₄]²⁺+SO₄²⁻+4H₂O。下列说法正确的是', '["“配位溶铅”时反应温度不宜过高","滤渣的主要成分为PbO₂、BaSO₄","“沉铅”主要反应为[Pb(NH₃)₄]²⁺+2HCO₃⁻=PbCO₃↓+CO₂↑+4NH₃+H₂O","滤液2经处理所得产品可导入“配位溶铅”中循环使用"]', '[0,3]', 'A项氨水易挥发，温度过高会使NH₃逸出、配位平衡逆向移动，反应温度不宜过高，正确；B项浸取时PbO₂被甘蔗水解液还原为Pb²⁺进入溶液，滤渣主要为BaSO₄，错误；C项该反应的电荷不守恒（左边2个正电荷、右边0个），不是主要反应，错误；D项滤液2中主要含(NH₄)₂SO₄、NH₄HCO₃等，经处理可得到氨水等返回“配位溶铅”循环使用，正确。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (13, 'multiple', 'Q是一种人工合成的温敏性聚肽高分子，其合成路线如下。下列说法错误的是
![第14题 Q的合成路线图](/api/files/assets/ts2027-q14.png)', '["生成1 mol P时，生成m mol CO₂","W与P生成Q的过程中有加聚反应发生","一定条件下，P水解可生成R","1 mol Q完全水解最多可消耗m(n+2) mol NaOH"]', '[2,3]', 'A项由R的结构可知，生成1 mol P时脱去m个CO₂，即生成m mol CO₂，正确；B项W含碳碳双键，与P生成Q的过程中发生加聚反应，正确；C项P中含氯代烃、酰胺、酯基等结构，水解产物与R的结构不同，错误；D项1 mol Q完全水解消耗NaOH的物质的量应按酯基、酰胺键等数目计算，不是m(n+2) mol，错误。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (12, 'multiple', '常温下，用氨水溶解AgCl(s)，通过加入HNO₃调节pH（维持溶液体积不变），某组分平衡浓度的对数值lg[c(X)/(mol·L⁻¹)]随pH的变化如图所示（X表示Ag⁺、NH₃、[Ag(NH₃)₂]⁺）。已知：Ag⁺+2NH₃⇌[Ag(NH₃)₂]⁺ K=10^7.22；Kb(NH₃·H₂O)=10^-4.74，Ksp(AgOH)=10^-7.70；溶液中银的存在形态仅有Ag⁺和[Ag(NH₃)₂]⁺；pH=8.61时开始出现沉淀。下列说法正确的是
![第15题 lg c 随 pH 变化图](/api/files/assets/ts2027-q15.png)', '["甲线所示物种为[Ag(NH₃)₂]⁺","pH=7时，c(NH₄⁺)=c(NO₃⁻)","Q点：c(NH₄⁺)=10^-0.31 mol·L⁻¹","M点：c(Cl⁻)/c(OH⁻)=10^-2.04"]', '[1,2]', 'A项随pH增大，NH₃浓度增大、[Ag(NH₃)₂]⁺浓度增大、Ag⁺浓度减小，结合各线变化趋势可知甲线表示NH₃，错误；B项由电荷守恒与物料守恒可推得pH=7时c(NH₄⁺)=c(NO₃⁻)，正确；C项Q点pH=9.26，pOH=4.74=pKb，此时c(NH₄⁺)=c(NH₃)=10^-0.31 mol·L⁻¹，正确；D项M点对应数据代入计算得c(Cl⁻)/c(OH⁻)=10^-2.04不成立，错误。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (8, 'essay', '（12分）镍元素及其化合物具有广泛用途。回答下列问题：
(1) Ni在元素周期表中属于第____族；基态Ni²⁺核外电子空间运动状态有____种。
(2) Ni(CO)₄是制备高纯镍的重要原料，其分子构型为正四面体。1 mol Ni(CO)₄中，C原子参与形成的σ键有____mol，Ni原子的成键电子对有____mol；同条件下，Ni(CO)₄在CCl₄与水中的溶解度，前者____后者（填“>”或“<”）。
(3) 某有机净化剂为立体网格状聚合物，其网格空腔大小固定，可除去溶液中的Ni²⁺，原理如图所示。同族元素形成的钯离子（Pd²⁺）不能被该净化剂除去，原因是____。
![第16题 镍的净化剂原理图](/api/files/assets/ts2027-q16.png)
(4) MgCNiₓ是一种超导材料，其立方晶胞结构中Mg位于顶点，Ni位于面心，C位于体心，晶胞参数为a pm。C原子与周围最近的Ni原子构成正八面体，是该材料具有超导性的重要原因。MgCNiₓ中x=____；晶胞中Mg原子周围最近的Ni原子有____个；已知阿伏加德罗常数为N_A，则该晶体的摩尔体积V_m=____m³·mol⁻¹。', '[]', '(1) Ⅷ（第四周期第Ⅷ族，第10列）；14
(2) 8；4；>
(3) Pd²⁺半径大于Ni²⁺，与网格空腔大小不匹配，无法进入空腔
(4) 3；12；N_A·a³×10⁻³⁶（或 10⁻³⁶a³N_A）', '(1) Ni为28号元素，位于第四周期第Ⅷ族；基态Ni²⁺电子排布为[Ar]3d⁸，占据1s、2s、2p、3s、3p、3d共1+1+3+1+3+5=14个轨道，电子空间运动状态为14种。(2) 每个CO中C与O之间1个σ键、C与Ni之间1个配位σ键，故1 mol Ni(CO)₄中C参与形成的σ键为8 mol；Ni与4个CO形成4对成键电子对；Ni(CO)₄为非极性分子，易溶于CCl₄、难溶于水。(4) 由均摊法：Mg 8×1/8=1，Ni 6×1/2=3，C 1，故x=3；顶点Mg周围最近的面心Ni有12个；晶胞体积V=(a×10⁻¹² m)³=a³×10⁻³⁶ m³，摩尔体积V_m=N_A·a³×10⁻³⁶ m³·mol⁻¹。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (7, 'essay', '（12分）以铜阳极泥（含PtSe、PdSe、Pt、Ag、Cu、Au）提取金属元素的工艺流程如下：
![第17题 铜阳极泥提取工艺流程图](/api/files/assets/ts2027-q17.png)
回答下列问题：
(1) “氧化焙烧”时，铜阳极泥中的Pt、Pd、Ag、Au元素均转化为游离态，PtSe发生反应的化学方程式为____。
(2) 滤液Ⅱ的主要成分为____（填化学式）。
(3) “氯浸”工艺中，Pt、Pd、Ag、Au元素分别转化为[PtCl₆]²⁻、[PdCl₆]²⁻、[AgCl₂]⁻、[AuCl₄]⁻；“分金”时加入足量H₂C₂O₄溶液可将____（填标号）进行还原。
A．[PtCl₆]²⁻　B．[PdCl₆]²⁻　C．[AgCl₂]⁻　D．[AuCl₄]⁻
(4) “沉钯”时需加入稍过量NH₄Cl，原因是____；“沉钯”前，测得溶液中[PdCl₆]²⁻浓度为0.2 mol·L⁻¹，加入等体积的NH₄Cl溶液充分反应，测得反应后混合液中[PdCl₆]²⁻浓度为1.1×10⁻⁶ mol·L⁻¹，则初始加入NH₄Cl溶液的浓度约为____mol·L⁻¹（已知Ksp[(NH₄)₂PdCl₆]=9.9×10⁻⁸，忽略溶液体积变化）。
(5) “萃取分离”反应为：2R₃N(有机相)+2H⁺+[PtCl₄]²⁻(水相)⇌(R₃NH)₂PtCl₄(有机相)。“反萃取”时加入的反萃取剂为____（填化学式）。将液相Ⅰ中的组分依次分离，[AgCl₂]⁻用以提取Ag单质，其余组分可导入沉钯和____（填操作单元）中循环使用。', '[]', '(1) PtSe + Na₂CO₃ + O₂ —高温→ Pt + Na₂SeO₃ + CO₂↑
(2) CuSO₄（含少量过量的H₂SO₄）
(3) D
(4) 增大c(NH₄⁺)，使[PdCl₆]²⁻沉淀更完全；1.0
(5) NH₃·H₂O；氯浸', '(1) 氧化焙烧时PtSe中Se被氧化为Na₂SeO₃、Pt转化为游离态Pt：PtSe + Na₂CO₃ + O₂ —高温→ Pt + Na₂SeO₃ + CO₂↑。(2) 酸浸时Cu、Fe等转化为可溶硫酸盐，滤液Ⅱ主要为CuSO₄。(3) 草酸具有还原性，可将[AuCl₄]⁻还原为Au（分金），故选D。(4) 过量NH₄Cl提供足量Cl⁻并通过同离子效应使(NH₄)₂PdCl₆沉淀完全；由Ksp=c²(NH₄⁺)·c([PdCl₆]²⁻)得c(NH₄⁺)=0.3 mol·L⁻¹，混合后还需消耗NH₄⁺沉淀0.2 mol·L⁻¹，故原NH₄Cl溶液浓度=2×(0.3+0.2)=1.0 mol·L⁻¹。(5) 加入NH₃·H₂O中和H⁺使萃取平衡逆向移动，得到(NH₄)₂PtCl₄溶液；剩余组分可返回氯浸循环使用。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (2, 'essay', '（12分）K₃[Fe(C₂O₄)₃]·3H₂O（三草酸合铁酸钾）在电化学、药物合成等领域应用广泛。实验室制备K₃[Fe(C₂O₄)₃]·3H₂O过程如下：
Ⅰ．FeC₂O₄·2H₂O的制备
取一定量(NH₄)₂Fe(SO₄)₂·6H₂O于烧杯中，加入蒸馏水并滴入几滴H₂SO₄溶液，加热使其溶解完全。再加入足量饱和H₂C₂O₄溶液，加热至沸并搅拌，将产生的黄色固体抽滤并洗涤。
Ⅱ．K₃[Fe(C₂O₄)₃]·3H₂O晶体的制备
将实验Ⅰ得到的FeC₂O₄·2H₂O进行如下操作：
FeC₂O₄·2H₂O 经“氧化配位（H₂O₂、K₂C₂O₄溶液，加热并控温40℃）→酸溶配位（H₂C₂O₄溶液）→翠绿色溶液→冷水浴冷却、过滤、洗涤、干燥→翠绿色晶体”。
已知：FeC₂O₄·2H₂O为黄色固体；K₃[Fe(C₂O₄)₃]·3H₂O为翠绿色晶体，易溶于水。
回答下列问题：
(1) 下列安全图标与实验中注意事项不符的有____（填标号）。
![第18题 安全图标](/api/files/assets/ts2027-q18a.png)
A．护目镜　B．锐器　C．热烫　D．洗手
(2) 实验Ⅰ中，滴入几滴H₂SO₄溶液，目的是____；洗涤时正确操作顺序为____（填标号）。
①关活塞K并开抽气泵　②开活塞K　③关抽气泵　④加洗涤剂
![第18题 抽滤装置](/api/files/assets/ts2027-q18b.png)
(3) 实验Ⅱ“氧化配位”时无气体生成，Fe元素转化为K₃[Fe(C₂O₄)₃]和Fe(OH)₃，该反应的化学方程式为____。
(4) 步骤ⅰ取样并配制溶液时，下列仪器用不到的有____（填标号）。
![第18题 仪器](/api/files/assets/ts2027-q18c.png)
A．托盘天平　B．胶头滴管　C．烧杯　D．100 mL容量瓶
(5) 上述制得的K₃[Fe(C₂O₄)₃]·3H₂O（M=491 g·mol⁻¹）产品中可能含有的杂质为K₂C₂O₄、H₂C₂O₄·2H₂O。采用KMnO₄滴定法测定该产品的纯度，实验步骤如下：
ⅰ．取10.00 g样品，加入稀H₂SO₄溶解后配制成250 mL溶液。量取25.00 mL待测液于锥形瓶中，用0.01000 mol·L⁻¹的酸性KMnO₄溶液进行滴定，重复三次，平均消耗KMnO₄溶液V₁ mL。
ⅱ．向上述溶液中加入适量还原剂将Fe³⁺完全还原为Fe²⁺，加入稀H₂SO₄酸化后，继续用KMnO₄溶液滴定，重复三次，平均消耗KMnO₄溶液V₂ mL。
产品中K₃[Fe(C₂O₄)₃]·3H₂O的纯度为____（用代数式表示），若锥形瓶用待测溶液润洗，将导致测量结果____（填“偏大”“偏小”或“不变”）。', '[]', '(1) B
(2) 抑制Fe²⁺水解；②④①③
(3) 6FeC₂O₄·2H₂O + 3H₂O₂ + 6K₂C₂O₄ = 4K₃[Fe(C₂O₄)₃] + 2Fe(OH)₃ + 12H₂O
(4) D
(5) 5×0.01000×V₂×10⁻³×491×10 / 10.00 × 100%（化简为 2.455V₂%）；偏大', '(1) 实验中没有使用锐器，B项“锐器”图标与注意事项不符。(2) 滴加H₂SO₄可抑制Fe²⁺水解；抽滤洗涤顺序为：开活塞K（②）→加洗涤剂（④）→关活塞K并开抽气泵（①）→关抽气泵（③）。(3) 氧化配位时H₂O₂将部分Fe²⁺氧化为Fe³⁺，最终生成K₃[Fe(C₂O₄)₃]与Fe(OH)₃，注意配平：6FeC₂O₄·2H₂O + 3H₂O₂ + 6K₂C₂O₄ = 4K₃[Fe(C₂O₄)₃] + 2Fe(OH)₃ + 12H₂O。(4) 配制250 mL溶液需用250 mL容量瓶，不需要100 mL容量瓶，选D。(5) 步骤ⅱ只滴定由Fe³⁺还原得到的Fe²⁺：n(Fe³⁺)=5×0.01000×V₂×10⁻³ mol（25 mL中），250 mL中为原来的10倍，故纯度=[5×0.01000×V₂×10⁻³×10×491]/10.00×100%=2.455V₂%；锥形瓶用待测液润洗会使待测液中Fe³⁺的量偏多、消耗V₂偏大，结果偏大。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (13, 'essay', '（12分）酒石酸唑吡坦是一种用于治疗睡眠障碍的药物，其前体E的合成路线如下：
![第19题 前体E合成路线图](/api/files/assets/ts2027-q19a.png)
已知：
Ⅰ．乙酸酐与苯在AlCl₃催化下发生傅—克酰基化反应生成苯乙酮和乙酸；
Ⅱ．邻氨基吡啶与α-溴代酮在Na₂CO₃作用下环合生成咪唑并[1,2-a]吡啶衍生物。
回答下列问题：
(1) A的结构简式为____；A的同分异构体中，同时满足下列条件的结构简式为____。
①可与NaHCO₃溶液反应　②含有手性碳原子　③含有sp杂化的碳原子
(2) B中含氧官能团的名称为____；B→C的化学方程式为____。
(3) E的另一种合成路线如图所示：
![第19题 另一条合成路线图](/api/files/assets/ts2027-q19b.png)
F最多有____个碳原子共平面；H的结构简式为____；I→E的反应类型为____。', '[]', '(1) 丁二酸酐（五元环内酸酐，结构简式为 O=C—CH₂—CH₂—C=O 闭环成酐）；HC≡C—CH(OH)—COOH
(2) 酮羰基（酮基）、羧基；C₆H₅COCH₂CH₂COOH + Br₂ → C₆H₅COCHBrCH₂COOH + HBr
(3) 9；OHC—CON(CH₃)₂；消去反应', '(1) A为C₄H₄O₃，结合已知Ⅰ可推知A为丁二酸酐；其同分异构体需含—COOH（与NaHCO₃反应）、手性碳和碳碳三键，可写为HC≡C—CH(OH)—COOH。(2) B由丁二酸酐与苯经傅—克酰基化得到C₆H₅COCH₂CH₂COOH，含酮羰基和羧基；B→C为α-位溴代：C₆H₅COCH₂CH₂COOH + Br₂ → C₆H₅COCHBrCH₂COOH + HBr。(3) F中苯环6个C、羰基C、与苯环相连的甲基C、α-C均可共平面，最多9个碳原子共平面；对比G与I的结构可知H为OHC—CON(CH₃)₂；I→E脱去一分子H₂O形成碳碳双键，属于消去反应。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');
INSERT INTO questions (kp_id, type, stem, options, answer, explanation, difficulty, source, created_at) VALUES (10, 'essay', '（12分）卤素及其化合物的提取、合成及研究经历了漫长的历史演变。回答下列问题：
(1) 1868年，Deacon以CuCl₂作催化剂，将HCl转化为Cl₂，催化机理如下：
![第20题 催化机理图](/api/files/assets/ts2027-q20a.png)
4HCl(g)+O₂(g)=2Cl₂(g)+2H₂O(g)的焓变ΔH=____（用含ΔH₁、ΔH₂、ΔH₃的代数式表示）；反应③在____（填“高温”“低温”或“任意温度”）下更易自发进行；反应时按化学计量比进料的优点有：ⅰ．____，ⅱ．降低产物分离的能耗。
(2) 1811年，Courtois首次发现碘元素。可通过向卤水中加入H₂O₂-H₂SO₄混合溶液，再加入含萃取剂R的有机相（R浓度视为常数）萃取分离碘，体系中存在如下平衡：
④I⁻(aq)+I₂(aq)⇌I₃⁻(aq)　K₁；
⑤I₃⁻(aq)+R(有机相)⇌RI₃(有机相)　K₂。
保持其他条件不变，仅改变以下条件时，下列说法正确的是____（填标号）。
A．增大溶液的pH，有利于碘的萃取
B．增大萃取剂用量，c(RI₃)一定减小
C．加少量水稀释，重新达到平衡时，c(RI₃)/c(I₂)变大
D．增大I⁻的浓度，重新达到平衡时，反应④的逆反应速率会增大
(3) 1962年，Hoppe等人发现，Xe和F₂在一定条件下发生如下反应：
⑥Xe(g)+F₂(g)⇌XeF₂(g)
⑦Xe(g)+2F₂(g)⇌XeF₄(g)
⑧Xe(g)+3F₂(g)⇌XeF₆(g)
一定温度下，将1 mol Xe与一定量F₂通入恒压反应器。平衡时产物XeF₂、XeF₄、XeF₆的物质的量n随F₂的平衡分压p平(F₂)变化如图所示。当p平(F₂)=p₁时，Xe的转化率为a，XeF₄在三种产物中的物质的量分数为0.48。
![第20题 平衡图像](/api/files/assets/ts2027-q20b.png)
反应消耗F₂的物质的量=____mol（用含a的代数式表示）；p₂/p₁=____。
保持温度不变，使用有利于反应⑦的催化剂，重新达到平衡后m点将____（填“上移”“下移”或“不变”）。', '[]', '(1) 2(ΔH₁+ΔH₂+ΔH₃)（或2ΔH₁+2ΔH₂+2ΔH₃）；低温；提高原料转化率（利用率）
(2) D
(3) 2a；2/3；不变', '(1) 将反应①、②、③分别乘以2后相加可得目标反应，由盖斯定律ΔH=2(ΔH₁+ΔH₂+ΔH₃)；反应③满足ΔH₃<0且气体分子数减小（ΔS<0），ΔH−TΔS<0在低温下才成立，故低温下更易自发进行；按化学计量比进料可提高原料转化率（利用率）。(2) A项增大pH不利于H₂O₂氧化I⁻且I₂易发生歧化，错误；B项R浓度视为常数，增大萃取剂用量使c(RI₃)增大，错误；C项加水稀释c(I₃⁻)减小，比值c(RI₃)/c(I₂)减小，错误；D项增大c(I⁻)，平衡④正向移动，c(I₃⁻)增大，逆反应速率增大，正确。(3) 当p平(F₂)=p₁时，Xe转化率为a，XeF₄占0.48a，由对称性可知XeF₂与XeF₆各占0.26a，消耗F₂为0.26a+2×0.48a+3×0.26a=2a mol；由平衡常数关系可求得p₂/p₁=2/3；催化剂只改变反应速率、不影响平衡，恒温恒压下m点不变。', 3, '2026年12月·泰山联盟2027届高三模拟', '2026-12-31T08:30:00.000Z');

SELECT 'questions_total' AS k, COUNT(*) AS v FROM questions UNION ALL SELECT 'exam_questions', COUNT(*) FROM questions WHERE source = '2026年12月·泰山联盟2027届高三模拟' UNION ALL SELECT 'assets_total', COUNT(*) FROM assets;
