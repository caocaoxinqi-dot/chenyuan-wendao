# 04 号内容库 · 迁移覆盖表

基线：`b46980eddf0d47f183e3c4bd6200b5acc3097326`（`open/04` 分支）。本表逐 ID 记录旧内容/展示层文字的覆盖去向，供验收与后续维护核对。

- 统一目录：**371** 条 = 224 幕（32 线 × 7 幕）+ 84 独立事件 + 44 世界/样本素材 + 19 蝴蝶回响。
- 另有 24 人生剧本、32 结局、7 真相碎片随 `v10_lives_data.js` 改写并保留旧 ID。
- 早期 10 事件（出生 + 9 个幼年事件）与 V7 命途 114 模板、V6/V9/V10 其他部门文字采用展示层覆盖，不改旧原始数据与导出函数返回值。

## 1. 统一目录 371 条逐 ID 覆盖表

### 1.1 剧情线 224 幕（32 线 × 7 幕）

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v10:saga:saga_xian_di:s1 | V10Story 剧情线 saga_xian_di 第 s1 幕（雪夜帝纹） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s2 | V10Story 剧情线 saga_xian_di 第 s2 幕（旧部寻来） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s3 | V10Story 剧情线 saga_xian_di 第 s3 幕（断剑低鸣） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s4 | V10Story 剧情线 saga_xian_di 第 s4 幕（天枢问罪） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s5 | V10Story 剧情线 saga_xian_di 第 s5 幕（雪谷兵符） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s6 | V10Story 剧情线 saga_xian_di 第 s6 幕（玉阶帝座） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_di:s7 | V10Story 剧情线 saga_xian_di 第 s7 幕（帝火归处） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_di_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s1 | V10Story 剧情线 saga_fei_ti 第 s1 幕（测灵盘下） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s2 | V10Story 剧情线 saga_fei_ti 第 s2 幕（药庐百草） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s3 | V10Story 剧情线 saga_fei_ti 第 s3 幕（夜半药客） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s4 | V10Story 剧情线 saga_fei_ti 第 s4 幕（外门擂台） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s5 | V10Story 剧情线 saga_fei_ti 第 s5 幕（洗灵残方） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s6 | V10Story 剧情线 saga_fei_ti 第 s6 幕（药庐门前） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fei_ti:s7 | V10Story 剧情线 saga_fei_ti 第 s7 幕（问天崖上） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fei_ti_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s1 | V10Story 剧情线 saga_mie_zu 第 s1 幕（尸堆暗格） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s2 | V10Story 剧情线 saga_mie_zu 第 s2 幕（破窑授刀） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s3 | V10Story 剧情线 saga_mie_zu 第 s3 幕（荒庙追兵） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s4 | V10Story 剧情线 saga_mie_zu 第 s4 幕（废矿铁门） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s5 | V10Story 剧情线 saga_mie_zu 第 s5 幕（执法堂灯下） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s6 | V10Story 剧情线 saga_mie_zu 第 s6 幕（祖地古棺） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mie_zu:s7 | V10Story 剧情线 saga_mie_zu 第 s7 幕（废墟残旗） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mie_zu_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s1 | V10Story 剧情线 saga_mo_dao 第 s1 幕（血池试炼） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s2 | V10Story 剧情线 saga_mo_dao 第 s2 幕（镇魂钉） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s3 | V10Story 剧情线 saga_mo_dao 第 s3 幕（三宗围山） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s4 | V10Story 剧情线 saga_mo_dao 第 s4 幕（落星原） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s5 | V10Story 剧情线 saga_mo_dao 第 s5 幕（历代旧殿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s6 | V10Story 剧情线 saga_mo_dao 第 s6 幕（魔主大殿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mo_dao:s7 | V10Story 剧情线 saga_mo_dao 第 s7 幕（血池问心） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mo_dao_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s1 | V10Story 剧情线 saga_fan_ren 第 s1 幕（退婚书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s2 | V10Story 剧情线 saga_fan_ren 第 s2 幕（后山残卷） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s3 | V10Story 剧情线 saga_fan_ren 第 s3 幕（武馆陪练） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s4 | V10Story 剧情线 saga_fan_ren 第 s4 幕（谢家私矿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s5 | V10Story 剧情线 saga_fan_ren 第 s5 幕（天骄台前） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s6 | V10Story 剧情线 saga_fan_ren 第 s6 幕（铁尺对剑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_fan_ren:s7 | V10Story 剧情线 saga_fan_ren 第 s7 幕（天骄台散场） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_fan_ren_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s1 | V10Story 剧情线 saga_qi_yun 第 s1 幕（门槛一跤） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s2 | V10Story 剧情线 saga_qi_yun 第 s2 幕（巷口落瓦） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s3 | V10Story 剧情线 saga_qi_yun 第 s3 幕（门槛道人） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s4 | V10Story 剧情线 saga_qi_yun 第 s4 幕（霉运缠身） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s5 | V10Story 剧情线 saga_qi_yun 第 s5 幕（荒山道坛） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s6 | V10Story 剧情线 saga_qi_yun 第 s6 幕（收网之人） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_yun:s7 | V10Story 剧情线 saga_qi_yun 第 s7 幕（荒山灯火） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_yun_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s1 | V10Story 剧情线 saga_gu_xing 第 s1 幕（三里亭外） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s2 | V10Story 剧情线 saga_gu_xing 第 s2 幕（破庙小满） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s3 | V10Story 剧情线 saga_gu_xing 第 s3 幕（游方道士） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s4 | V10Story 剧情线 saga_gu_xing 第 s4 幕（后山焦味） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s5 | V10Story 剧情线 saga_gu_xing 第 s5 幕（七灯劫台） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s6 | V10Story 剧情线 saga_gu_xing 第 s6 幕（劫火反吞） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_gu_xing:s7 | V10Story 剧情线 saga_gu_xing 第 s7 幕（下山路上） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_gu_xing_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s1 | V10Story 剧情线 saga_sheng_ti 第 s1 幕（满月金血） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s2 | V10Story 剧情线 saga_sheng_ti 第 s2 幕（圣殿灵泉） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s3 | V10Story 剧情线 saga_sheng_ti 第 s3 幕（咳血古卷） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s4 | V10Story 剧情线 saga_sheng_ti 第 s4 幕（取血前夜） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s5 | V10Story 剧情线 saga_sheng_ti 第 s5 幕（废矿逆行） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s6 | V10Story 剧情线 saga_sheng_ti 第 s6 幕（诸天围山） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_sheng_ti:s7 | V10Story 剧情线 saga_sheng_ti 第 s7 幕（长明灯下） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_sheng_ti_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s1 | V10Story 剧情线 saga_hei_an 第 s1 幕（枯井天光） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s2 | V10Story 剧情线 saga_hei_an 第 s2 幕（旧王黑皮书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s3 | V10Story 剧情线 saga_hei_an 第 s3 幕（净化队进井） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s4 | V10Story 剧情线 saga_hei_an 第 s4 幕（旧王残念） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s5 | V10Story 剧情线 saga_hei_an 第 s5 幕（井口小灯） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s6 | V10Story 剧情线 saga_hei_an 第 s6 幕（暗渊本源） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_hei_an:s7 | V10Story 剧情线 saga_hei_an 第 s7 幕（明暗界线） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_hei_an_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s1 | V10Story 剧情线 saga_mu_hou 第 s1 幕（半块饼） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s2 | V10Story 剧情线 saga_mu_hou 第 s2 幕（三城暗线） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s3 | V10Story 剧情线 saga_mu_hou 第 s3 幕（青云灵矿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s4 | V10Story 剧情线 saga_mu_hou 第 s4 幕（封蜡细纹） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s5 | V10Story 剧情线 saga_mu_hou 第 s5 幕（蜡烛铺后堂） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s6 | V10Story 剧情线 saga_mu_hou 第 s6 幕（舆图黑子） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_mu_hou:s7 | V10Story 剧情线 saga_mu_hou 第 s7 幕（茶楼最后落子） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_mu_hou_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s1 | V10Story 剧情线 saga_jian_tai 第 s1 幕（掌中剑纹） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s2 | V10Story 剧情线 saga_jian_tai 第 s2 幕（剑冢万鸣） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s3 | V10Story 剧情线 saga_jian_tai 第 s3 幕（小剑庐月考） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s4 | V10Story 剧情线 saga_jian_tai 第 s4 幕（扫帚堵路） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s5 | V10Story 剧情线 saga_jian_tai 第 s5 幕（无字碑旧信） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s6 | V10Story 剧情线 saga_jian_tai 第 s6 幕（藏剑阁火起） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_jian_tai:s7 | V10Story 剧情线 saga_jian_tai 第 s7 幕（剑冢入口） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_jian_tai_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s1 | V10Story 剧情线 saga_dan_ding 第 s1 幕（裂炉夜火） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s2 | V10Story 剧情线 saga_dan_ding 第 s2 幕（街角药摊） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s3 | V10Story 剧情线 saga_dan_ding 第 s3 幕（米铺蛇毒） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s4 | V10Story 剧情线 saga_dan_ding 第 s4 幕（丹宗执事） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s5 | V10Story 剧情线 saga_dan_ding 第 s5 幕（药王谷外） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s6 | V10Story 剧情线 saga_dan_ding 第 s6 幕（万丹大会） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_dan_ding:s7 | V10Story 剧情线 saga_dan_ding 第 s7 幕（丹宗山门外） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_dan_ding_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s1 | V10Story 剧情线 saga_yao_zu 第 s1 幕（青鳞夜火） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s2 | V10Story 剧情线 saga_yao_zu 第 s2 幕（狼群低首） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s3 | V10Story 剧情线 saga_yao_zu 第 s3 幕（网落北山） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s4 | V10Story 剧情线 saga_yao_zu 第 s4 幕（青姨截道） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s5 | V10Story 剧情线 saga_yao_zu 第 s5 幕（百族争座） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s6 | V10Story 剧情线 saga_yao_zu 第 s6 幕（妖王令） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_yao_zu:s7 | V10Story 剧情线 saga_yao_zu 第 s7 幕（浅滩立碑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_yao_zu_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s1 | V10Story 剧情线 saga_long_zu 第 s1 幕（海不没顶） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s2 | V10Story 剧情线 saga_long_zu 第 s2 幕（封湾撒网） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s3 | V10Story 剧情线 saga_long_zu 第 s3 幕（符钉取血） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s4 | V10Story 剧情线 saga_long_zu 第 s4 幕（海沟石门） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s5 | V10Story 剧情线 saga_long_zu 第 s5 幕（王座残魂） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s6 | V10Story 剧情线 saga_long_zu 第 s6 幕（海眼开裂） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_long_zu:s7 | V10Story 剧情线 saga_long_zu 第 s7 幕（石柱晨光） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_long_zu_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s1 | V10Story 剧情线 saga_ru_dao 第 s1 幕（半部旧经） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s2 | V10Story 剧情线 saga_ru_dao 第 s2 幕（场中换卷） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s3 | V10Story 剧情线 saga_ru_dao 第 s3 幕（墨落有声） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s4 | V10Story 剧情线 saga_ru_dao 第 s4 幕（殿外万民书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s5 | V10Story 剧情线 saga_ru_dao 第 s5 幕（檄文与粥棚） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s6 | V10Story 剧情线 saga_ru_dao 第 s6 幕（涂去的旧稿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_ru_dao:s7 | V10Story 剧情线 saga_ru_dao 第 s7 幕（金殿问笔） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_ru_dao_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s1 | V10Story 剧情线 saga_du_ming 第 s1 幕（三枚铜钱） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s2 | V10Story 剧情线 saga_du_ming 第 s2 幕（废篓残图） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s3 | V10Story 剧情线 saga_du_ming 第 s3 幕（独眼摊主） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s4 | V10Story 剧情线 saga_du_ming 第 s4 幕（破庙夜围） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s5 | V10Story 剧情线 saga_du_ming 第 s5 幕（顶层请帖） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s6 | V10Story 剧情线 saga_du_ming 第 s6 幕（最后一盅） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_ming:s7 | V10Story 剧情线 saga_du_ming 第 s7 幕（台阶旱烟） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_ming_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s1 | V10Story 剧情线 saga_qi_ling 第 s1 幕（铁里有声） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s2 | V10Story 剧情线 saga_qi_ling 第 s2 幕（雪地断剑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s3 | V10Story 剧情线 saga_qi_ling 第 s3 幕（炉外客） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s4 | V10Story 剧情线 saga_qi_ling 第 s4 幕（雪地旧甲） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s5 | V10Story 剧情线 saga_qi_ling 第 s5 幕（荒山炉火） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s6 | V10Story 剧情线 saga_qi_ling 第 s6 幕（最后一握） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_qi_ling:s7 | V10Story 剧情线 saga_qi_ling 第 s7 幕（雪落问主） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_qi_ling_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s1 | V10Story 剧情线 saga_zhen_dao 第 s1 幕（山腹阵纹） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s2 | V10Story 剧情线 saga_zhen_dao 第 s2 幕（宗主按顶） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s3 | V10Story 剧情线 saga_zhen_dao 第 s3 幕（地下活阵） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s4 | V10Story 剧情线 saga_zhen_dao 第 s4 幕（三百六十纹） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s5 | V10Story 剧情线 saga_zhen_dao 第 s5 幕（阵心玉印） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s6 | V10Story 剧情线 saga_zhen_dao 第 s6 幕（阵狱出口） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhen_dao:s7 | V10Story 剧情线 saga_zhen_dao 第 s7 幕（拆阵或重布） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhen_dao_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s1 | V10Story 剧情线 saga_tian_ji 第 s1 幕（无瞳之眼） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s2 | V10Story 剧情线 saga_tian_ji 第 s2 幕（阁中来客） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s3 | V10Story 剧情线 saga_tian_ji 第 s3 幕（指尖拨线） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s4 | V10Story 剧情线 saga_tian_ji 第 s4 幕（蒙眼追兵） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s5 | V10Story 剧情线 saga_tian_ji 第 s5 幕（收网旧图） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s6 | V10Story 剧情线 saga_tian_ji 第 s6 幕（阁顶命图） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_ji:s7 | V10Story 剧情线 saga_tian_ji 第 s7 幕（钟响九下） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_ji_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s1 | V10Story 剧情线 saga_you_ming 第 s1 幕（长明灯青） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s2 | V10Story 剧情线 saga_you_ming 第 s2 幕（河堤小魂） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s3 | V10Story 剧情线 saga_you_ming 第 s3 幕（旧袍拦灯） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s4 | V10Story 剧情线 saga_you_ming 第 s4 幕（荒衙残簿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s5 | V10Story 剧情线 saga_you_ming 第 s5 幕（判官白面） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s6 | V10Story 剧情线 saga_you_ming 第 s6 幕（河底暗炉） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_you_ming:s7 | V10Story 剧情线 saga_you_ming 第 s7 幕（掌灯掌簿） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_you_ming_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s1 | V10Story 剧情线 saga_kui_lei 第 s1 幕（腕上蚕丝） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s2 | V10Story 剧情线 saga_kui_lei 第 s2 幕（第一只偶） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s3 | V10Story 剧情线 saga_kui_lei 第 s3 幕（禁地傀台） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s4 | V10Story 剧情线 saga_kui_lei 第 s4 幕（阿月成傀） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s5 | V10Story 剧情线 saga_kui_lei 第 s5 幕（丝钻心口） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s6 | V10Story 剧情线 saga_kui_lei 第 s6 幕（山门偶阵） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_kui_lei:s7 | V10Story 剧情线 saga_kui_lei 第 s7 幕（屋前放线） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_kui_lei_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s1 | V10Story 剧情线 saga_du_gu 第 s1 幕（青紫婴孩） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s2 | V10Story 剧情线 saga_du_gu 第 s2 幕（紫黑毒果） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s3 | V10Story 剧情线 saga_du_gu 第 s3 幕（药铺门外） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s4 | V10Story 剧情线 saga_du_gu 第 s4 幕（药典堂问罪） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s5 | V10Story 剧情线 saga_du_gu 第 s5 幕（谷口封门） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s6 | V10Story 剧情线 saga_du_gu 第 s6 幕（百家药师会） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_du_gu:s7 | V10Story 剧情线 saga_du_gu 第 s7 幕（晒药场风） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_du_gu_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s1 | V10Story 剧情线 saga_zhe_xian 第 s1 幕（井落星屑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s2 | V10Story 剧情线 saga_zhe_xian 第 s2 幕（枕边薄霜） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s3 | V10Story 剧情线 saga_zhe_xian 第 s3 幕（三十里柴） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s4 | V10Story 剧情线 saga_zhe_xian 第 s4 幕（骨面旧印） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s5 | V10Story 剧情线 saga_zhe_xian 第 s5 幕（村口白光） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s6 | V10Story 剧情线 saga_zhe_xian 第 s6 幕（一碗热粥） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhe_xian:s7 | V10Story 剧情线 saga_zhe_xian 第 s7 幕（云门最后一步） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhe_xian_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s1 | V10Story 剧情线 saga_lun_hui 第 s1 幕（破亭竹篙） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s2 | V10Story 剧情线 saga_lun_hui 第 s2 幕（枣树长命锁） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s3 | V10Story 剧情线 saga_lun_hui 第 s3 幕（桥头等人） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s4 | V10Story 剧情线 saga_lun_hui 第 s4 幕（断桅河神） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s5 | V10Story 剧情线 saga_lun_hui 第 s5 幕（炉壁刻名） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s6 | V10Story 剧情线 saga_lun_hui 第 s6 幕（逆流撑篙） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_lun_hui:s7 | V10Story 剧情线 saga_lun_hui 第 s7 幕（无字碑前） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_lun_hui_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s1 | V10Story 剧情线 saga_tui_hun 第 s1 幕（长街碎婚书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s2 | V10Story 剧情线 saga_tui_hun 第 s2 幕（茶棚半玉） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s3 | V10Story 剧情线 saga_tui_hun 第 s3 幕（废矿剑冢） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s4 | V10Story 剧情线 saga_tui_hun 第 s4 幕（矿场账房） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s5 | V10Story 剧情线 saga_tui_hun 第 s5 幕（宝库暗格） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s6 | V10Story 剧情线 saga_tui_hun 第 s6 幕（城头合玉） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tui_hun:s7 | V10Story 剧情线 saga_tui_hun 第 s7 幕（城头风止） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tui_hun_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s1 | V10Story 剧情线 saga_zong_men 第 s1 幕（火夜山门） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s2 | V10Story 剧情线 saga_zong_men 第 s2 幕（破窑残令） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s3 | V10Story 剧情线 saga_zong_men 第 s3 幕（禁地铜钟） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s4 | V10Story 剧情线 saga_zong_men 第 s4 幕（溪边断刀） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s5 | V10Story 剧情线 saga_zong_men 第 s5 幕（废墟会审） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s6 | V10Story 剧情线 saga_zong_men 第 s6 幕（荒草石碑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zong_men:s7 | V10Story 剧情线 saga_zong_men 第 s7 幕（十年碑前） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zong_men_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s1 | V10Story 剧情线 saga_duo_she 第 s1 幕（病醒识海） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s2 | V10Story 剧情线 saga_duo_she 第 s2 幕（子时裂痕） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s3 | V10Story 剧情线 saga_duo_she 第 s3 幕（月圆前夜） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s4 | V10Story 剧情线 saga_duo_she 第 s4 幕（月圆夺舍） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s5 | V10Story 剧情线 saga_duo_she 第 s5 幕（钉魂问旧） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s6 | V10Story 剧情线 saga_duo_she 第 s6 幕（荒山祭坛） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_duo_she:s7 | V10Story 剧情线 saga_duo_she 第 s7 幕（残灯问主） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_duo_she_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s1 | V10Story 剧情线 saga_xian_mo 第 s1 幕（临河镇征兵） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s2 | V10Story 剧情线 saga_xian_mo 第 s2 幕（落星原冲锋） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s3 | V10Story 剧情线 saga_xian_mo 第 s3 幕（后坡战俘营） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s4 | V10Story 剧情线 saga_xian_mo 第 s4 幕（粮道夜火） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s5 | V10Story 剧情线 saga_xian_mo 第 s5 幕（阵前旧鼓） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s6 | V10Story 剧情线 saga_xian_mo 第 s6 幕（山谷阵盘） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_xian_mo:s7 | V10Story 剧情线 saga_xian_mo 第 s7 幕（焦土休战书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_xian_mo_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s1 | V10Story 剧情线 saga_shi_zun 第 s1 幕（雪夜拾徒） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s2 | V10Story 剧情线 saga_shi_zun 第 s2 幕（灯下木剑） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s3 | V10Story 剧情线 saga_shi_zun 第 s3 幕（大殿废修） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s4 | V10Story 剧情线 saga_shi_zun 第 s4 幕（三里亭雪地） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s5 | V10Story 剧情线 saga_shi_zun 第 s5 幕（雪窝药包） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s6 | V10Story 剧情线 saga_shi_zun 第 s6 幕（禁地养骨鼎） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_shi_zun:s7 | V10Story 剧情线 saga_shi_zun 第 s7 幕（雪阶问师） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_shi_zun_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s1 | V10Story 剧情线 saga_tian_dao 第 s1 幕（雷云翻册） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s2 | V10Story 剧情线 saga_tian_dao 第 s2 幕（茶肆玉牌） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s3 | V10Story 剧情线 saga_tian_dao 第 s3 幕（野摊三牌） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s4 | V10Story 剧情线 saga_tian_dao 第 s4 幕（夜半转格） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s5 | V10Story 剧情线 saga_tian_dao 第 s5 幕（云后阵盘） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s6 | V10Story 剧情线 saga_tian_dao 第 s6 幕（金线垂天） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_tian_dao:s7 | V10Story 剧情线 saga_tian_dao 第 s7 幕（盘心落子） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_tian_dao_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s1 | V10Story 剧情线 saga_zhu_tian 第 s1 幕（城门必杀榜） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s2 | V10Story 剧情线 saga_zhu_tian 第 s2 幕（山口十二路） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s3 | V10Story 剧情线 saga_zhu_tian 第 s3 幕（干井旧城） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s4 | V10Story 剧情线 saga_zhu_tian 第 s4 幕（石桥冷箭） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s5 | V10Story 剧情线 saga_zhu_tian 第 s5 幕（外坛铜镜） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s6 | V10Story 剧情线 saga_zhu_tian 第 s6 幕（正殿残棋） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_zhu_tian:s7 | V10Story 剧情线 saga_zhu_tian 第 s7 幕（外坛火灭） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_zhu_tian_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s1 | V10Story 剧情线 saga_bu_yi 第 s1 幕（庙后草堆） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s1（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s2 | V10Story 剧情线 saga_bu_yi 第 s2 幕（粮仓告示） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s2（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s3 | V10Story 剧情线 saga_bu_yi 第 s3 幕（水门暗渠） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s3（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s4 | V10Story 剧情线 saga_bu_yi 第 s4 幕（堂前旧契） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s4（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s5 | V10Story 剧情线 saga_bu_yi 第 s5 幕（仪仗临门） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s5（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s6 | V10Story 剧情线 saga_bu_yi 第 s6 幕（驿站压折） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s6（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:saga:saga_bu_yi:s7 | V10Story 剧情线 saga_bu_yi 第 s7 幕（金阶万民书） | 旧幕模板化，缺因果链、代价、世界/状态变体 | c_saga_bu_yi_s7（CYOpen.content；V55Story 场景） | 已改写并接入 |

### 1.2 独立事件 84 则

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v10:event:ev_life_xian_di | V10Story 独立事件池 ev_life_xian_di（壁中余烬；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_xian_di（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_fei_ti | V10Story 独立事件池 ev_life_fei_ti（紫叶试毒；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_fei_ti（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_mie_zu | V10Story 独立事件池 ev_life_mie_zu（焦旗炭字；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_mie_zu（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_mo_dao | V10Story 独立事件池 ev_life_mo_dao（池面浮名；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_mo_dao（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_fan_ren | V10Story 独立事件池 ev_life_fan_ren（沙坑绊脚；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_fan_ren（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_qi_yun | V10Story 独立事件池 ev_life_qi_yun（飞骰入掌；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_qi_yun（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_gu_xing | V10Story 独立事件池 ev_life_gu_xing（狼眼对灯；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_gu_xing（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_sheng_ti | V10Story 独立事件池 ev_life_sheng_ti（金盘三碗；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_sheng_ti（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_hei_an | V10Story 独立事件池 ev_life_hei_an（枯井数声；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_hei_an（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_mu_hou | V10Story 独立事件池 ev_life_mu_hou（醒木换剑；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_mu_hou（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_jian_tai | V10Story 独立事件池 ev_life_jian_tai（荒丘断鸣；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_jian_tai（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_dan_ding | V10Story 独立事件池 ev_life_dan_ding（陈米入丹；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_dan_ding（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_yao_zu | V10Story 独立事件池 ev_life_yao_zu（北山伤狼；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_yao_zu（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_long_zu | V10Story 独立事件池 ev_life_long_zu（海眼敲钟；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_long_zu（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_ru_dao | V10Story 独立事件池 ev_life_ru_dao（残经暖纸；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_ru_dao（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_du_ming | V10Story 独立事件池 ev_life_du_ming（骰盅听点；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_du_ming（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_qi_ling | V10Story 独立事件池 ev_life_qi_ling（断刀藏纹；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_qi_ling（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_zhen_dao | V10Story 独立事件池 ev_life_zhen_dao（墙砖薄片；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_zhen_dao（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_tian_ji | V10Story 独立事件池 ev_life_tian_ji（茶棚看线；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_tian_ji（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_you_ming | V10Story 独立事件池 ev_life_you_ming（纸船小魂；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_you_ming（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_kui_lei | V10Story 独立事件池 ev_life_kui_lei（木偶抱衣；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_kui_lei（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_du_gu | V10Story 独立事件池 ev_life_du_gu（毒草陈艾；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_du_gu（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_zhe_xian | V10Story 独立事件池 ev_life_zhe_xian（落星旧井；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_zhe_xian（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_life_lun_hui | V10Story 独立事件池 ev_life_lun_hui（无名旧灯；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_life_lun_hui（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g01 | V10Story 独立事件池 ev_g01（井边陶罐；年龄 36-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g01（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g02 | V10Story 独立事件池 ev_g02（半枚旧玉；年龄 24-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g02（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g03 | V10Story 独立事件池 ev_g03（雨夜叩门；年龄 24-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g03（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g04 | V10Story 独立事件池 ev_g04（街口擂台；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g04（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g05 | V10Story 独立事件池 ev_g05（河湾钓竿；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g05（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g06 | V10Story 独立事件池 ev_g06（佛腹铁匣；年龄 60-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g06（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g07 | V10Story 独立事件池 ev_g07（乌篷夜渡；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g07（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g08 | V10Story 独立事件池 ev_g08（山道粗茶；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g08（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g09 | V10Story 独立事件池 ev_g09（馒头滚地；年龄 60-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g09（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g10 | V10Story 独立事件池 ev_g10（断桥残碑；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g10（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g11 | V10Story 独立事件池 ev_g11（猎户虎皮；年龄 24-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g11（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g12 | V10Story 独立事件池 ev_g12（虫蛀星图；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g12（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g13 | V10Story 独立事件池 ev_g13（独眼木匣；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g13（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g14 | V10Story 独立事件池 ev_g14（瀑下听剑；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g14（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g15 | V10Story 独立事件池 ev_g15（黄豆仙丹；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g15（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g16 | V10Story 独立事件池 ev_g16（荒原破驿；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g16（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g17 | V10Story 独立事件池 ev_g17（井中倒殿；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g17（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g18 | V10Story 独立事件池 ev_g18（榜下哭生；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g18（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g19 | V10Story 独立事件池 ev_g19（黑风寨口；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g19（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g20 | V10Story 独立事件池 ev_g20（缺页药方；年龄 60-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g20（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g21 | V10Story 独立事件池 ev_g21（雪岭红布；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g21（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g22 | V10Story 独立事件池 ev_g22（赌坊断手；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g22（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g23 | V10Story 独立事件池 ev_g23（崖壁青铜；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g23（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g24 | V10Story 独立事件池 ev_g24（茶肆吹妖；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g24（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g25 | V10Story 独立事件池 ev_g25（古钟自鸣；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g25（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g26 | V10Story 独立事件池 ev_g26（崖边紫花；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g26（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g27 | V10Story 独立事件池 ev_g27（义庄薄棺；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g27（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g28 | V10Story 独立事件池 ev_g28（三日炉火；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g28（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g29 | V10Story 独立事件池 ev_g29（兔子纸灯；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g29（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g30 | V10Story 独立事件池 ev_g30（紫瘴人影；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g30（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g31 | V10Story 独立事件池 ev_g31（游方义诊；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g31（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g32 | V10Story 独立事件池 ev_g32（塔顶遗匣；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g32（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g33 | V10Story 独立事件池 ev_g33（油布残卷；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g33（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g34 | V10Story 独立事件池 ev_g34（供果狸窝；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g34（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g35 | V10Story 独立事件池 ev_g35（戈壁水囊；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g35（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g36 | V10Story 独立事件池 ev_g36（百丈紫芝；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g36（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g37 | V10Story 独立事件池 ev_g37（荒宅灯油；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g37（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g38 | V10Story 独立事件池 ev_g38（铁索断板；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g38（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g39 | V10Story 独立事件池 ev_g39（墙缝旧方；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g39（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g40 | V10Story 独立事件池 ev_g40（河面灯市；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g40（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g41 | V10Story 独立事件池 ev_g41（沙埋锈戟；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g41（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g42 | V10Story 独立事件池 ev_g42（酒楼歪诗；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g42（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g43 | V10Story 独立事件池 ev_g43（山洪断索；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g43（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g44 | V10Story 独立事件池 ev_g44（石洞残棋；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g44（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g45 | V10Story 独立事件池 ev_g45（虎头旧鞋；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g45（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g46 | V10Story 独立事件池 ev_g46（焦架白书；年龄 144-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g46（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g47 | V10Story 独立事件池 ev_g47（干井老村；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g47（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g48 | V10Story 独立事件池 ev_g48（速成指南；年龄 60-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g48（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g49 | V10Story 独立事件池 ev_g49（倒扣铜钟；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g49（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g50 | V10Story 独立事件池 ev_g50（半袋过河；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g50（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g51 | V10Story 独立事件池 ev_g51（雪夜破庙；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g51（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g52 | V10Story 独立事件池 ev_g52（三只烧鸡；年龄 48-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g52（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g53 | V10Story 独立事件池 ev_g53（功德碑背；年龄 72-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g53（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g54 | V10Story 独立事件池 ev_g54（赊药书生；年龄 60-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g54（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g55 | V10Story 独立事件池 ev_g55（流星白纹；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g55（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g56 | V10Story 独立事件池 ev_g56（傩面救场；年龄 36-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g56（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g57 | V10Story 独立事件池 ev_g57（寒潭锈剑；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g57（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g58 | V10Story 独立事件池 ev_g58（坟间纸灯；年龄 120-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g58（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g59 | V10Story 独立事件池 ev_g59（船底新土；年龄 96-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g59（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:event:ev_g60 | V10Story 独立事件池 ev_g60（除夕豆花；年龄 0-999999 月） | 旧事件选项固定，缺隐藏真相、因果与状态变体 | c_ev_g60（CYOpen.content；V55Story 场景） | 已改写并接入 |

### 1.3 世界/样本素材 44 条

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| extras:c_world_qingming_life（新增） | CYOpen.content.offers 根素材/回声（磨剑石掺了沙；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_qingming_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_yaogu_life（新增） | CYOpen.content.offers 根素材/回声（猎场的饵；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_yaogu_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_xingxu_life（新增） | CYOpen.content.offers 根素材/回声（偏了一格的星轨；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_xingxu_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_huangquan_life（新增） | CYOpen.content.offers 根素材/回声（无灯渡口的船钱；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_huangquan_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_taichu_life（新增） | CYOpen.content.offers 根素材/回声（屋脊上的残诏；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_taichu_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_wugou_life（新增） | CYOpen.content.offers 根素材/回声（夜门前的药篮；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_wugou_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_jiashi_life（新增） | CYOpen.content.offers 根素材/回声（编号牌；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_jiashi_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_mofa_life（新增） | CYOpen.content.offers 根素材/回声（逾期的禁书；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_mofa_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_honghuang_life（新增） | CYOpen.content.offers 根素材/回声（裂开的骨牌；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_honghuang_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_wudao_life（新增） | CYOpen.content.offers 根素材/回声（被收走的名帖；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_wudao_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_shikong_life（新增） | CYOpen.content.offers 根素材/回声（多收的一天；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_shikong_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_haiyang_life（新增） | CYOpen.content.offers 根素材/回声（卡在荒礁的渔船；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_haiyang_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_xuwang_life（新增） | CYOpen.content.offers 根素材/回声（被扣下的半张面具；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_xuwang_life（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_qingming_follow（新增） | CYOpen.content.offers 根素材/回声（磨剑铺的旧账；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_qingming_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_yaogu_follow（新增） | CYOpen.content.offers 根素材/回声（猎场边的兽皮；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_yaogu_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_xingxu_follow（新增） | CYOpen.content.offers 根素材/回声（改期的商队；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_xingxu_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_huangquan_follow（新增） | CYOpen.content.offers 根素材/回声（渡簿上的还期；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_huangquan_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_taichu_follow（新增） | CYOpen.content.offers 根素材/回声（旧巷的新瓦；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_taichu_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_wugou_follow（新增） | CYOpen.content.offers 根素材/回声（城外的药香；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_wugou_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_jiashi_follow（新增） | CYOpen.content.offers 根素材/回声（据点的夜查；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_jiashi_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_mofa_follow（新增） | CYOpen.content.offers 根素材/回声（借书廊的补页；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_mofa_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_honghuang_follow（新增） | CYOpen.content.offers 根素材/回声（西口的新墙；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_honghuang_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_wudao_follow（新增） | CYOpen.content.offers 根素材/回声（新榜上的名字；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_wudao_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_shikong_follow（新增） | CYOpen.content.offers 根素材/回声（对过的钟；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_shikong_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_haiyang_follow（新增） | CYOpen.content.offers 根素材/回声（回港的船；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_haiyang_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_world_xuwang_follow（新增） | CYOpen.content.offers 根素材/回声（闸口的新面；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_world_xuwang_follow（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_start（新增） | CYOpen.content.offers 根素材/回声（旧帝印落到渡口；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_start（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_inherit（新增） | CYOpen.content.offers 根素材/回声（怀里多了半枚旧印；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_inherit（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_hidden（新增） | CYOpen.content.offers 根素材/回声（船板下的潮气；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_hidden（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_buyer_hunted（新增） | CYOpen.content.offers 根素材/回声（买主被追捕；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_buyer_hunted（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_returned（新增） | CYOpen.content.offers 根素材/回声（渡口多了块旧匾；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_returned（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_trace（新增） | CYOpen.content.offers 根素材/回声（上游沉船；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_trace（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_seal_ferry_news（新增） | CYOpen.content.offers 根素材/回声（渡口传来的消息；rumor） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_seal_ferry_news（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_family_boat_start（新增） | CYOpen.content.offers 根素材/回声（陈家渡船的旧债；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_family_boat_start（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_family_boat_week（新增） | CYOpen.content.offers 根素材/回声（渡口的三天；conflict） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_family_boat_week（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_family_boat_debt（新增） | CYOpen.content.offers 根素材/回声（旧账本里的收据；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_family_boat_debt（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_family_boat_echo（新增） | CYOpen.content.offers 根素材/回声（多年后的渡口；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_family_boat_echo（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_family_boat_news（新增） | CYOpen.content.offers 根素材/回声（青石镇的消息；rumor） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_family_boat_news（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_cross_three_start（新增） | CYOpen.content.offers 根素材/回声（修不好的三界航标；commission） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_cross_three_start（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_cross_three_qingming（新增） | CYOpen.content.offers 根素材/回声（青冥剑界的剑痕拓片；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_cross_three_qingming（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_cross_three_xingxu（新增） | CYOpen.content.offers 根素材/回声（星墟的星轨刻度；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_cross_three_xingxu（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_cross_three_jiashi（新增） | CYOpen.content.offers 根素材/回声（机甲残界的旧编号牌；clue） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_cross_three_jiashi（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_cross_three_finish（新增） | CYOpen.content.offers 根素材/回声（三界航标亮灯；commission） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_cross_three_finish（CYOpen.content；V55Story 场景） | 新增并接入 |
| extras:c_death_review_plain（新增） | CYOpen.content.offers 根素材/回声（此生回顾；consequence） | 旧版无对应世界本地冲突/余波/旧印/家计/跨三界/死亡回顾素材 | c_c_death_review_plain（CYOpen.content；V55Story 场景） | 新增并接入 |

### 1.4 蝴蝶回响 19 条

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v10:butterfly:bf_saved_child | V10Story 蝴蝶效应到期场景（defId=bf_saved_child；幼年救下的孩子） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_saved_child（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_spared_enemy | V10Story 蝴蝶效应到期场景（defId=bf_spared_enemy；放走的敌人） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_spared_enemy（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_gifted_manual | V10Story 蝴蝶效应到期场景（defId=bf_gifted_manual；随手赠出的功法） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_gifted_manual（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_old_debt | V10Story 蝴蝶效应到期场景（defId=bf_old_debt；还清的旧账） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_old_debt（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_rain_kindness | V10Story 蝴蝶效应到期场景（defId=bf_rain_kindness；暴雨里帮过的老婆婆） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_rain_kindness（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_letter_secret | V10Story 蝴蝶效应到期场景（defId=bf_letter_secret；拆开的旧信） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_letter_secret（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_merchant_road | V10Story 蝴蝶效应到期场景（defId=bf_merchant_road；商路上的善缘） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_merchant_road（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_river_rescue | V10Story 蝴蝶效应到期场景（defId=bf_river_rescue；逆流救下的人） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_river_rescue（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_spared_beast | V10Story 蝴蝶效应到期场景（defId=bf_spared_beast；放过的小兽） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_spared_beast（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_freed_prisoner | V10Story 蝴蝶效应到期场景（defId=bf_freed_prisoner；放出的囚徒） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_freed_prisoner（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_secret_kept | V10Story 蝴蝶效应到期场景（defId=bf_secret_kept；守住的秘密） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_secret_kept（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_broken_promise | V10Story 蝴蝶效应到期场景（defId=bf_broken_promise；违背的诺言） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_broken_promise（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_taught_beggar | V10Story 蝴蝶效应到期场景（defId=bf_taught_beggar；教给乞儿的一式） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_taught_beggar（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_planted_tree | V10Story 蝴蝶效应到期场景（defId=bf_planted_tree；种下的旧树） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_planted_tree（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_sword_left | V10Story 蝴蝶效应到期场景（defId=bf_sword_left；留在石缝里的剑） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_sword_left（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_planted_poison | V10Story 蝴蝶效应到期场景（defId=bf_planted_poison；种下的毒草） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_planted_poison（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_saved_rival | V10Story 蝴蝶效应到期场景（defId=bf_saved_rival；救下的宿敌） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_saved_rival（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_written_letter | V10Story 蝴蝶效应到期场景（defId=bf_written_letter；写下的那封信） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_written_letter（CYOpen.content；V55Story 场景） | 已改写并接入 |
| v10:butterfly:bf_sealed_demon | V10Story 蝴蝶效应到期场景（defId=bf_sealed_demon；封印的魔物） | 旧蝴蝶只有回响文案，缺代价、退出项与世界/状态变体 | c_bf_sealed_demon（CYOpen.content；V55Story 场景） | 已改写并接入 |

## 2. 早期 10 事件（出生 + 9 个幼年事件）展示层覆盖

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v55_birth（初到人间） | V6Origin.buildBirthScene / V55Story.EVENTS.v55_birth | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_birth（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_zhuazhou（周岁抓周） | V55Story.EVENTS.v55_zhuazhou / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_zhuazhou（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_qimeng（开蒙识字） | V55Story.EVENTS.v55_qimeng / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_qimeng（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_first_out（第一次出门） | V55Story.EVENTS.v55_first_out / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_first_out（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_home_lamp（灯下家屋） | V55Story.EVENTS.v55_home_lamp / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_home_lamp（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_neighbor_kid（巷口玩伴） | V55Story.EVENTS.v55_neighbor_kid / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_neighbor_kid（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_herb_garden（院角药圃） | V55Story.EVENTS.v55_herb_garden / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_herb_garden（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_lantern_walk（灯会走散） | V55Story.EVENTS.v55_lantern_walk / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_lantern_walk（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_sick_night（幼年病夜） | V55Story.EVENTS.v55_sick_night / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_sick_night（展示层干净文案；原事件效果与旧数据保留） | active |
| v55_elder_tale（村口讲古） | V55Story.EVENTS.v55_elder_tale / V6Narrative.buildScene | 系统提示音、夸张打脸词与短句口号 | CYOpen.overrides.early.v55_elder_tale（展示层干净文案；原事件效果与旧数据保留） | active |

## 3. V7 命途 114 模板展示层清洗映射

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v7:p_child_fever（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_child_words（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_child_road（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_child_lamp（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_child_boat（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_teen_rival（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_teen_letter（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_teen_rain（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_youth_debt（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_trade（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_omen（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_old_enemy（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_secret_realm（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_old_friend（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_causal_debt（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_fate_choice（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_sect_task（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_trade_contract（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_sect_reform（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_trade_robbed（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_disaster_drought（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_chance_herb（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_friend_wedding（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_orphan（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_alchemy_market（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_old_echo_letter（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_trade_salt（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_inn_rumor（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_adult_ferry（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_old_enemy_trace（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_youth_gate（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_youth_sect（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_secret_realm_deep（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_fate_choice_deep（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_sect_task_deep（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_sect_reform_deep（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_sect_rival_sabotage（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_market_stone（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_bandit_toll（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_shop_credit（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_arena_bet（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_sect_errand（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_realm_ticket（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_inn_wind（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_enemy_letter（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_friend_grain（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_drought_well（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_causal_bowl（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_beast_road（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_field_water（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_auction_miss（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_furnace_fire（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_ferry_last（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_academy_debate（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_sect_recruit（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_cave_thief（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_weapon_ore（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_pill_backlash（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_beast_steal（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_stele_rub（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_caravan_price（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_bounty（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_friend_call（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_lightning_field（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_sect_fine（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_realm_collapse（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_minor_luck_gate（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_arena（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_deal（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_sect（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_dan（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_artifact（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_enemy（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_cave（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_payoff_world（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_suppress（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_time（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_price（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_faction（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_exit（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_law_gate（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_qingming_sword（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_yaogu_blood（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xingxu_core（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_huangquan_pact（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_taichu_edict（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_wugou_lotus（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_jiashi_patrol（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_mofa_contract（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_honghuang_beast（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_wudao_stairs（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_shikong_sew（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_haiyang_altar（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xuwang_mirror（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xuwang_heart（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xingxu_map（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_wugou_sand（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_huangquan_paper（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_taichu_ruins（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_jiashi_scrap（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_world_time（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:p_world_resource（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_mingtu_dao_fan（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_yaogu_blood_press（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xingxu_star_forge（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_huangquan_contract_backfire（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_taichu_edict_snatch（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_wugou_pill_tribulation（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_jiashi_core_reverse（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_mofa_word_trial（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_honghuang_beast_roar（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_wudao_step_slaughter（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_shikong_debt_break（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |
| v7:c_xuwang_heart_break（undefined） | V6Narrative.buildScene(v7_plot_event) / V7Plot.mingtuHtml | 模板句库含系统提示音与夸张打脸尾句 | CYOpen.overrides.v7（cleanTitle/cleanBody/cleanChoice/cleanResult 展示层清洗） | active |

## 4. V9 / V6 / V10 其他部门映射

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| v6_origin:originText | src/v6_origin.js / V6Origin.buildBirthScene | 出生正文含系统提示音与觉醒口号 | CYOpen.overrides.early.v55_birth.text（原 originText 保留兼容旧测试） | active |
| v9:hype-panel | src/v9_hype.js / V9Hype.panelHtml | 面板历史文案可能带旧提示音 | CYOpen.overrides.cleanHtml（保留震惊值等玩法标签） | active |
| v9:fate-panel | src/v9_fate.js / V9Fate.panelHtml | 天命记录含系统提示音 | CYOpen.overrides.cleanHtml（保留签到/转盘/商城标签） | active |
| v9:sect-arena-auction-toast | src/v9_sect.js / src/v9_arena.js / src/v9_auction.js / window.toast / 面板 HTML | 越级播报与身份曝光文案含夸张词 | CYOpen.overrides.cleanHtml / cleanResultText（导出函数返回值保留兼容旧测试） | active |
| v6:narrative-echo | src/v6_narrative.js / V6Narrative.buildScene | “叮嘱”为普通词，非系统提示音 | 保留原文 | kept |
| v10:people-onomatopoeia | src/v10_people_data.js / V10People 事件 | “叮叮当当/叮当作响”为拟声词，非系统提示音 | 保留原文 | kept |

## 5. 人生 / 结局 / 真相 63 条

### 5.1 人生剧本 24 种

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| xian_di_zhuan_shi（仙帝转世） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| tian_sheng_fei_ti（天生废体） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| mie_zu_yi_gu（灭族遗孤） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| mo_dao_sheng_zi（魔道圣子） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| fan_ren_ni_xi（凡人逆袭） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| qi_yun_zhi_zi（气运之子） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| tian_sha_gu_xing（天煞孤星） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| huang_gu_sheng_ti（荒古圣体） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| hei_an_zhi_zun（黑暗至尊） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| mu_hou_hei_shou（幕后黑手） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| jian_tai_jiang_shi（剑胎降世） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| dan_ding_qi_tu（丹鼎弃徒） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| yao_zu_xue_mai（妖族血脉） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| long_zu_yi_mai（龙族遗脉） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| han_men_shu_sheng（寒门书生） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| du_ming_san_xiu（赌命散修） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| qi_ling_zhuan_sheng（器灵转生） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| zhen_dao_qiu_tu（阵道囚徒） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| tian_ji_mang_zhe（天机盲者） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| you_ming_yin_lu（幽冥引路人） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| kui_lei_shi（傀儡师） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| du_gu_yi_xian（毒骨医仙） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| zhe_xian_gui_wei（谪仙归位） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |
| lun_hui_bai_du（轮回摆渡人） | V10Story 人生剧本 / V10Data.lives | 旧人生描述与成长文案模板化 | V10Data.lives（04 改写；保留旧 id/name/sagaId/ability/endings） | 已改写并保留旧档 |

### 5.2 重大人生结局 32 种

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| end_du_duan_wan_gu（独断万古） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_yi_shen_he_dao（以身合道） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_ju_shi_jie_di（举世皆敌） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_fan_ren_zhong_lao（凡人终老） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_mo_zhu_jiang_shi（魔主降世） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_ni_fa_tian_dao（逆伐天道） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_xian_di_gui_lai（仙帝归来） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_wan_gu_gu_xing（万古孤星） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_sheng_ti_zhen_shi（圣体镇世） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_hei_an_yong_ye（黑暗永夜） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_mu_hou_zhi_qi（幕后执棋） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_jian_kai_tian_men（剑开天门） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_dan_ding_chang_sheng（丹鼎长生） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_yao_zu_gong_zhu（妖族共主） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_long_gui_cang_hai（龙归沧海） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_ru_dao_ji_shi（儒道济世） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_san_xiu_zi_zai（散修自在） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_qi_ling_yong_heng（器灵永恒） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_zhen_suo_zhu_tian（阵锁诸天） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_tian_ji_jin_xie（天机尽泄） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_you_ming_zhu_zai（幽冥主宰） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_kui_lei_ren_jian（傀儡人间） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_du_gu_yi_xian（毒骨医仙） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_zhe_xian_gui_wei（谪仙归位） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_lun_hui_bai_du（轮回摆渡） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_qi_gai_tian_zi（乞丐天子） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_jian_nu_shi_zhu（剑奴弑主） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_da_dao_gui_yi（大道归一） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_wan_jie_huang_hun（万界黄昏） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_hong_chen_wen_xin（红尘问心） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_po_ju_zhe（破局者） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |
| end_mie_shi_mo_zun（灭世魔尊） | V10Story 结局结算 / V10Data.endings | 旧结局文案模板化 | V10Data.endings（04 改写；保留旧 id/name/grade/style/truth） | 已改写并保留旧档 |

### 5.3 真相碎片 7 枚

| 原 ID | 触发处 | 问题 | 新去向 | 状态 |
| --- | --- | --- | --- | --- |
| truth_01（天道非天） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_02（仙帝为囚） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_03（轮回为炉） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_04（诸天是墓） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_05（执棋之人） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_06（蝴蝶改命） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |
| truth_07（破局之问） | V10Story 真相碎片 / V10Data.truths | 旧真相文案模板化 | V10Data.truths（04 改写；保留旧 id/order/name） | 已改写并保留旧档 |

## 6. 兼容与保留说明

- 旧 ID 全部保留在 `legacyIds`，`CYOpen.content.resolveId()` 兼容 `v10:saga:*`、`v10:event:*`、`v10:butterfly:*`、`extras:*` 与短 ID。
- 旧档迁移只读同步 `v10Story.history`、`v10Legacy`（truths/endings/butterflies/sagasDone）到 `v10Open04`，不改写旧字段。
- 展示层覆盖不修改旧导出函数返回值：`V55Story.EVENTS` 原文本、`V6Origin.originText`、`V7Plot.resolve().text`、`V9Sect.enterTournament().text`、`V9Arena.challenge().text` 仍满足旧测试；仅在玩家可见的场景/面板/toast 上清洗。
- `V6Narrative` 中的「叮嘱」与 `v10_people_data.js` 中的「叮叮当当/叮当作响」为普通词/拟声词，保留原文。
- 检查脚本：`node tools/open-04-check.mjs`（0 错误）；生成器：`node tools/open-04-author.mjs`；测试：`node tests/open-04.test.mjs`。
