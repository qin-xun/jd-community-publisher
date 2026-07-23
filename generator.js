/**
 * 京东金融社区帖子内容生成器 v2
 * 
 * 基于社区真实帖子语气分析，生成自然、有温度、有细节的基金动态。
 * 不写研报腔，不写公文调，说话像人不像机器。
 * 
 * v2 改进：帖子更长（80-200字），有故事有细节有情绪起伏
 */

// ============ 随机工具 ============
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function chance(p) { return Math.random() < p; }
function maybe(arr, p = 0.5) { return chance(p) ? pick(arr) : ''; }
function maybeStr(str, p = 0.5) { return chance(p) ? str : ''; }
// 多个随机拼接
function pickN(arr, n) {
    const shuffled = [...arr].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
}

// ============ 情绪词库 ============
const EMOTIONS = {
    up: ['支棱起来了', '终于回血了', '爽到', '起飞了', '红了红了', '吃肉了', '终于争气了', '总算给面子了', '扬眉吐气', '活过来了'],
    down: ['又绿了', '亏麻了', '大出血', '心态崩了', '绿得发慌', '吃面了', '血亏', '跌麻了', '又回到解放前', '肉疼'],
    flat: ['波澜不惊', '纹丝不动', '佛系了', '就这？', '继续装死', '不痛不痒', '织布机模式'],
    resigned: ['躺平了', '装死中', '不管了', '随它去吧', '爱咋咋地', '摆烂了', '看淡了', '佛了'],
    excited: ['太猛了', '牛啊', '这波可以', '终于等到你', '我直接好家伙', '起飞'],
    frustrated: ['又来', '不是吧', '服了', '怎么又跌', '心态炸了', '离谱', '绷不住了'],
};

const INTERACTIONS = [
    '你们觉得呢？', '有人一起吗？', '大家什么情况？', '有懂哥分析下吗？',
    '就我一个人这样吗？', '你们咋操作的？', '评论区说说？', '同感的扣1',
    '有人扛住了吗？', '大家还好吗？', '有没有大佬指点下？', '评论区交流下呗',
];

const EMOJIS = {
    up: ['📈', '🚀', '🔥', '💪', '✨'],
    down: ['📉', '😭', '💔', '🥲', '🙈'],
    flat: ['🤔', '😴', '😐', '🌚'],
    money: ['💰', '🤑'],
    community: ['🫶🏻', '🤝', '🙋'],
};

// 时间描述
const TIME_DESC = ['今天', '这周', '最近', '这段时间', '这几天', '本周'];
// 持仓描述
const POSITION_DESC = ['重仓', '满仓', '半仓', '小仓位', '定投中', '持有好几个月了'];
// 操作描述
const ACTIONS = ['加了一手', '减了一点', '没动', '补了仓', '止盈了一部分', '又定投了一笔', '忍住没割', '做了个T'];

// ============ 帖子模板 ============

// 类型1：日常吐槽/感叹型（80-180字）
const TEMPLATES_DAILY = [
    (d) => {
        const isUp = d.change ? d.change.includes('+') : chance(0.45);
        const subject = d.fund || pick(['大A', '持仓', '重仓的基', '账户']);
        const change = d.change || (isUp ? pick(['+1.2%', '+0.8%', '+2.1%']) : pick(['-1.5%', '-0.9%', '-2.3%']));
        
        if (isUp) {
            const lines = [
                `${pick(EMOTIONS.up)}！${subject}今天${change}，`,
                pick(['总算没白扛这么多天', '连跌了好几天终于看到点红色', '前几天的亏损总算回来一点', '坚持没割是对的']),
                `。${pick(POSITION_DESC)}的我${pick(['松了口气', '心情好了一点', '总算能睡个好觉了'])}，`,
                `${pick(['继续拿着', '不急着跑', '看看能不能连红几天', '方向对了就稳住'])}。`,
                maybeStr(pick(EMOJIS.up), 0.4),
            ];
            return lines.join('');
        } else {
            const lines = [
                `${pick(EMOTIONS.down)}，${subject}今天${change}，`,
                pick(['又亏了一天的饭钱', '上周赚的两天就亏回去了', '账户又创新低了', '已经不敢看账户了']),
                `。${pick(['扛着吧', '不割，不信它不回来', '装死中，等反弹', '已经麻木了'])}，`,
                `${pick(['就是心态有点崩', '钱包在滴血但人还得稳住', '说好的长期投资呢', '这波动真的考验人'])}。`,
                maybeStr(pick(EMOJIS.down), 0.4),
            ];
            return lines.join('');
        }
    },
    (d) => {
        const subject = d.fund || pick(['持仓', '重仓的基', '账户']);
        const isUp = d.change ? d.change.includes('+') : chance(0.4);
        const days = Math.floor(Math.random() * 10 + 3);
        
        if (isUp) {
            return `连${days}天${pick(['绿', '跌'])}之后今天终于红了！${subject}${d.change || '涨了'}，${pick(['差点就扛不住了', '还好没割肉', '这就是坚持的意义吧'])}。${pick(EMOTIONS.up)}，${pick(['但也不敢太乐观', '希望别是一日游', '能不能连红几天啊'])}。${pick(ACTIONS)}，${pick(['继续观察', '走一步看一步', '保持仓位不动'])}。`;
        } else {
            return `第${days}天${pick(['绿', '跌'])}了，${subject}${d.change || '又跌了'}，${pick(['已经从心痛变成麻木了', '钱包在哭泣但我已经没有感情了', '从短线扛成了长线'])}。${pick(EMOTIONS.resigned)}，${pick(['装死不看账户了', '删app保平安', '等着吧总有涨回来的一天'])}，${pick(['就是不知道那天什么时候来', '希望能撑到那天', '共勉吧各位'])}。`;
        }
    },
    (d) => {
        const subject = d.fund || pick(['今天的大A', '持仓', '账户']);
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const morning = isUp ? pick(['开盘还以为要凉', '早上低开吓了一跳', '开盘还挺稳']) : pick(['开盘还觉得行', '早上看着还凑合', '开盘还挺正常']);
        const result = isUp ? pick(['结果收盘居然红了', '尾盘拉起来了', '下午突然发力']) : pick(['结果尾盘跳水了', '下午一路阴跌', '收盘跌得妈都不认识']);
        const reaction = isUp ? pick(['总算没白盯一天', '心情从谷底到山顶', '这过山车坐得值了']) : pick(['白高兴一场', '从希望到绝望只需要一个下午', '又被骗炮了']);
        
        return `${morning}，${result}。${subject}${d.change || ''}，${reaction}。${pick(['这行情真的考验心脏', '做基民太不容易了', '一天的心情跟坐过山车似的'])}，${pick(['继续拿', '装死中', '不慌'])}。`;
    },
    (d) => {
        const subject = d.fund || pick(['黄金', '新能源', '半导体', '医药', '消费', '白酒']);
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const change = d.change || (isUp ? pick(['+1.5%', '+0.8%', '+2.3%']) : pick(['-1.2%', '-0.9%', '-2.1%']));
        const direction = isUp ? '涨' : '跌';
        
        return `${subject}${direction}了${change}，${pick(EMOTIONS[isUp ? 'up' : 'down'])}。${pick([
            `说真的这波${direction}得我${pick(['没想到', '有点意外', '在预料之中'])}`,
            `看了一圈大家的${isUp ? '收益' : '亏损'}，${pick(['差不多都这样', '有人比我惨多了', '还有大佬赚翻了'])}`,
            `${pick(TIME_DESC)}操作上${pick(ACTIONS)}，${pick(['感觉还行', '有点犹豫', '可能需要调整下'])}`,
        ])}。${pick(['继续观察吧', '走一步看一步', '先把仓位稳住'])}，${pick(INTERACTIONS)}`;
    },
];

// 类型2：复盘反思型（100-200字）
const TEMPLATES_REFLECT = [
    (d) => {
        const topic = d.topic || d.fund || pick(['这波调整', '最近这行情', '这两个月的过山车', '从高点到现在']);
        const lesson = pick([
            '追涨杀跌的毛病真的得改，每次一跌就想跑，一涨就fomo追进去，来回割肉',
            '仓位管理太重要了，之前满仓一只基，跌起来完全没有回旋余地',
            '不能all in一个方向，分散配置才是王道，这次教训深刻',
            '止盈止损得严格执行，到了目标位不走，结果坐了个过山车',
            '定投真的需要纪律性，情绪化操作只会让自己更被动',
            '选基要看长期逻辑而不是短期排名，追冠军基的代价太大了',
        ]);
        const plan = pick([
            '先把仓位降下来，等右侧信号再考虑加',
            '慢慢调整结构，把仓位往确定性高的方向靠',
            '接下来严格执行纪律，到了点位就操作不带感情的',
            '先苟住不动，等这波调整走完再说',
            '调整策略重新出发，把学到的教训用上',
        ]);
        
        return `${topic}给我好好上了一课。${lesson}。现在复盘想想，${pick(['亏的学费没白交', '市场永远是对的', '散户的优势就是时间', '这些道理看书没用得亲身经历'])}。${plan}。${pick(['共勉', '慢慢来吧', '且行且学', '希望下次能做得好一点'])}。`;
    },
    (d) => {
        const subject = d.fund || d.topic || '持仓';
        const period = pick(['这三个月', '从年初到现在', '这半年', '最近两个月']);
        const gain = pick(['还有4个点收益', '勉强保本', '亏了十几个点', '从赚到亏', '收益归零了']);
        const attitude = pick([
            '知足常乐，至少还在桌上',
            '从头再来吧，最起码没出局',
            '虽然没赚到什么但也没大亏，可以接受',
            '比起那些割在底部的，我已经算幸运了',
            '赚钱不重要，活着最重要',
        ]);
        
        return `${period}，${subject}经历了${pick(['一轮过山车', '从大赚到小亏', '从希望到绝望再到平静', '一波三折'])}，目前${gain}。${attitude}。${pick(['接下来的策略是', '下一步打算'])}：${pick(['保持现有仓位不动', '逢低慢慢加', '先减仓观望', '继续定投摊薄成本'])}，${pick(['等确定性信号再行动', '不急着操作', '时间会给出答案', '长期逻辑没变就继续拿着'])}。`;
    },
    (d) => {
        const topic = d.topic || d.fund || pick(['这波行情', '最近的操作', '这轮调整']);
        return `${topic}让我想明白一个道理：${pick([
            '别跟趋势作对，但也别在趋势末端追进去',
            '守住自己的能力圈，不懂的不碰比什么都强',
            '耐心比判断更重要，方向对了但拿不住也白搭',
            '仓位比选基更重要，再好的基满仓梭哈也是赌',
            '市场不可预测但可以应对，策略比预测重要一百倍',
            '别人的操作参考就好，每个人的风险承受力不一样',
        ])}。${pick(['继续修炼', '慢慢悟吧', '且行且学', '投资是一辈子的事，不急'])}。${pick(INTERACTIONS)}`;
    },
    (d) => {
        const subject = d.fund || pick(['科技', '新能源', '消费', '医药']);
        const before = pick(['之前一直看好', '重仓拿了很久', '从去年就开始布局']);
        const now = pick(['最近确实跌得有点多', '逻辑出现了一些变化', '短期波动比较大但长期我还是信的']);
        const decision = pick([
            '打算继续拿着，逻辑没变就不走',
            '减了一点仓，控制下风险但不全清',
            '反而加了一点，跌出性价比了',
            '先观望，等右侧信号再说',
        ]);
        
        return `${subject}这条线我${before}，${now}。想了想还是${decision}。${pick([
            '投资最怕的就是涨了觉得自己牛，跌了觉得自己错',
            '短期波动不影响长期判断，但仓位要控制好',
            '市场情绪悲观的时候反而要冷静',
            '每个人都有自己的节奏，不跟别人比',
        ])}。${pick(['继续观察', '走一步看一步', '保持耐心'])}。`;
    },
];

// 类型3：互动话题型（80-150字）
const TEMPLATES_INTERACT = [
    (d) => {
        const subject = d.topic || d.fund || pick(['科技', '新能源', '消费', '现在的行情', '红利策略']);
        const opinion = pick([
            `我个人感觉${pick(['还有空间', '差不多到位了', '不好说，要看接下来的量能', '可能还要再调整一波'])}`,
            `我觉得${pick(['可以小仓位试试', '再等等比较稳妥', '机会大于风险了', '风险还没释放完'])}`,
            `我的判断是${pick(['短期震荡中期看好', '这位置比较尴尬', '往下空间有限但往上也难', '看不太懂先观望'])}`,
        ]);
        const action = pick(['先不急着加仓', '准备动手了', '继续观望', '小仓位试试水', '已经加了一点']);
        
        return `大家觉得${subject}现在什么位置了？${opinion}，${action}。${pick([
            '不确定的时候少动多看',
            '每个人都有自己的判断，交流下',
            '最近行情确实难搞，想听听大家的思路',
            '感觉这个位置分歧挺大的',
        ])}。${pick(INTERACTIONS)}`;
    },
    (d) => {
        const subject = d.fund || d.topic || pick(['科技', '新能源', '半导体', '医药']);
        return `${subject}这条线还有人坚守吗？${d.change ? `今天${d.change}，` : ''}${pick([
            '有点动摇但长期逻辑还在，舍不得走',
            '准备继续拿，逻辑没变就不慌',
            '想加仓又怕接飞刀，纠结中',
            '已经躺平了，不看不动',
            '减了一部分仓位，留底仓继续观察',
        ])}。${pick(['感觉最近讨论的人少了', '之前一起的不少人都跑了', '不知道还有多少人在扛'])}。${pick(INTERACTIONS)}`;
    },
    (d) => {
        const subject = d.topic || d.fund || '现在的行情';
        const options = pickN(['我选择装死等反弹', '我在逢低加仓', '我已经减仓观望了', '我在坚持定投', '我做T降低成本', '我满仓躺平了'], 2);
        return `${pick(['好奇问一下', '想听听大家的想法', '讨论个话题'])}，${subject}你们怎么操作？我先说：${options[0]}。${pick(['你们呢？', '感觉每个人策略都不一样', '想知道有没有跟我一样的'])} ${pick(INTERACTIONS)}`;
    },
    (d) => {
        const subject = d.topic || d.fund || pick(['定投', '红利策略', '指数基金']);
        const duration = pick(['已经坚持了好几个月了', '刚开始不久', '打算长期搞下去', '快一年了']);
        const feeling = pick(['效果还行，贵在坚持', '需要耐心，短期看不出什么', '跌的时候确实考验心态但长期看问题不大', '比追涨杀跌强多了，至少不会踏空']);
        return `${pick(['有没有', '大家都是', '想知道有没有人'])}跟我一样在搞${subject}的？${duration}，${feeling}。${pick(['想交流下经验', '不知道大家收益怎么样', '有没有什么心得分享', '一起交流互相学习'])}。${pick(INTERACTIONS)}`;
    },
];

// 类型4：短小精悍型（60-120字，有态度有细节）
const TEMPLATES_SHORT = [
    (d) => {
        const subject = d.fund || pick(['持仓', '重仓', '这基']);
        const days = Math.floor(Math.random() * 8 + 3);
        return `${pick(EMOTIONS.frustrated)}，${subject}怎么又${pick(['绿了', '跌了'])}？？？？？？${pick(['真的会谢', '心态崩了啊', '能不能行', '服了'])}。连${days}天${pick(['绿', '阴跌'])}了，${pick(['扛着吧不然呢', '已经不想看了', '装死保平安', '删app保平安'])}。`;
    },
    (d) => {
        const subject = d.fund || '定投';
        const day = Math.floor(Math.random() * 200 + 30);
        return `${subject}第${day}天，${pick(['继续加仓不慌', '稳如老狗', '无脑定投就完事了', '时间复利YYDS', '跌了多买涨了少买，就这么简单'])}。${pick(['不看短期波动，把命运交给时间', '定投的人不慌，慌的都是想抄底的', '短期涨跌不重要，重要的是坚持纪律', '别人恐惧我贪婪，别人贪婪我定投'])}。`;
    },
    (d) => {
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const subject = d.fund || pick(['今天', '持仓']);
        if (isUp) {
            return `${subject}${d.change || '涨了'}，${pick(['虽然不多但聊胜于无', '总算看到点希望', '红一天是一天', '来之不易'])}。${pick(['继续拿着看看后续', '不急，走一步看一步', '稳住，别追涨也别杀跌', '希望不是一日游'])}。`;
        }
        return `${subject}${d.change || '又绿了'}，${pick(['钱不是钱是数字了', '已经PTSD了', '看到绿色就头大', '从心痛到麻木'])}。${pick(['装死中，等它自己回来', '不看了，保平安', '扛着吧，不信它不回来', '删app，眼不见心不烦'])}。`;
    },
    (d) => {
        const subject = d.fund || '这行情';
        return `${pick(['笑死', '绷不住了', '服了', '离谱', '绝了'])}，${subject}${pick(['真的离谱', '看不懂', '太刺激了', '考验心态', '一天一个样'])}。${pick(['算了不看了，躺平保平安', '爱咋咋地，扛着就完事了', '心态已经练出来了，波澜不惊', '这种行情就是用来洗人的'])}。`;
    },
    (d) => {
        const mood = pick(['又是绿色的一天', '终于红了', '白玩了一天', '过山车坐了一趟', '心脏又经受了一次考验']);
        const plan = pick(['明天继续，装死保平安', '不慌，长期持有不差这一天', '继续熬，总会涨回来的', '调整心态，明天再战']);
        return `今天${mood}。${plan}。${pick(['做基民真的需要好心态', '短期波动不影响长期判断', '稳住就是胜利'])}。`;
    },
    (d) => {
        const subject = d.fund || pick(['持仓', '重仓的基']);
        return `${subject}${pick(['还行', '能看', '凑合', '就这样吧', '不温不火'])}，${pick(['不慌', '稳住', '继续拿', '等着吧', '走一步看一步'])}。${pick(['没什么好多说的，平淡的一天', '继续熬，时间会给出答案', '不急，慢慢来就好', '保持耐心，别乱操作'])}。`;
    },
];

// 类型5：基金动态型（100-180字，结合具体基金数据）
const TEMPLATES_FUND = [
    (d) => {
        const fund = d.fund || pick(['黄金', '新能源', '半导体', '债基', '消费', '医药', '白酒', '军工']);
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const change = d.change || (isUp ? pick(['+1.2%', '+0.8%', '+2.1%', '+1.5%']) : pick(['-1.5%', '-0.9%', '-2.3%', '-1.1%']));
        const emo = isUp ? pick(EMOTIONS.up) : pick(EMOTIONS.down);
        const emoji = isUp ? maybeStr(pick(EMOJIS.up), 0.5) : maybeStr(pick(EMOJIS.down), 0.4);
        
        const detail = isUp ? pick([
            `比想象中强，${pick(['看来方向是对的', '之前的判断没错', '总算没白等'])}`,
            `吃了口肉，${pick(['希望能持续', '不敢太乐观但心情不错', '继续拿着看后续'])}`,
            `总算回了一口血，${pick(['前几天的亏空补了一点', '继续定投摊薄成本', '方向对了就稳住'])}`,
        ]) : pick([
            `有点意外，${pick(['没想到跌这么多', '以为是底了结果还有底', '这波调整比预期深'])}`,
            `又回吐了，${pick(['上周赚的两天就还回去了', '心态有点崩但还能扛', '已经从心痛变成麻木'])}`,
            `在预期之内，${pick(['之前就感觉要调一调', '正常波动不用慌', '调整完了可能是机会'])}`,
        ]);
        
        const plan = isUp ? pick(['继续拿着不松手', '保持仓位不动', '看看能不能连红几天', '不急，走一步看一步']) : pick(['先扛着不割', '装死等反弹', '可能加一点摊成本', '不动，等信号']);
        
        return `${emo}${emoji ? ' ' + emoji : ''} ${fund}今天${change}，${detail}。${plan}。${pick(['大家呢？', '你们的情况怎么样？', '有同款的吗？', ''])}`;
    },
    (d) => {
        const fund = d.fund || pick(['这只基', '持仓', '重仓的基', '定投的基']);
        const assessment = pick(['真稳', '波动有点大', '符合预期', '比想象中强', '比大盘好一点', '跟大盘差不多']);
        const changeText = d.change ? `今天${d.change}，` : '';
        const reaction = pick(['还行', '可以接受', '有点意外', '在预期内', '不好不坏', '比上不足比下有余']);
        const strategy = pick(['继续定投', '保持仓位', '不动', '按计划执行', '逢低加点', '先观察几天']);
        const thought = pick([
            '长期拿着不用天天盯',
            '做时间的朋友',
            '短期波动不影响大局',
            '拿得住才赚得到',
            '定投的核心就是纪律',
            '不用跟别人比，跑赢自己的预期就行',
        ]);
        
        return `${fund}${assessment}，${changeText}${reaction}。${strategy}，${thought}。${pick(['继续熬', '慢慢来', '不急', '稳住就完事了'])}。`;
    },
    (d) => {
        const fund = d.fund || pick(['黄金', '新能源', '半导体', '债基']);
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const change = d.change || (isUp ? '+1.2%' : '-1.5%');
        const opinion = pick(['说真的', '讲道理', '有一说一', '实话说']);
        const view = isUp ? pick([
            `${fund}这波确实强，${change}不算多但趋势对了`,
            `${fund}比大盘硬，${change}的表现可以了`,
        ]) : pick([
            `${fund}${change}虽然不好看但不用太担心`,
            `${fund}短期调整正常，${change}在可接受范围内`,
        ]);
        const conviction = pick([
            '长期逻辑还在，拿住就行',
            '定投就完事了，不用想太多',
            '不用天天盯，到了点位再操作',
            '时间会证明一切，急也没用',
            '做投资最怕的就是拿不住',
        ]);
        
        return `${opinion}，${view}。${conviction}。${pick(['继续拿着', '按计划走', '不急慢慢来', '保持耐心'])}。`;
    },
    (d) => {
        const fund = d.fund || pick(['持仓', '重仓', '这只基']);
        const isUp = d.change ? d.change.includes('+') : chance(0.5);
        const change = d.change || '';
        const period = pick(['最近一周', '这几天', '这周', '今天']);
        const summary = isUp ? pick(['回血了', '终于红了', '吃到了一点肉', '稳住了']) : pick(['又回吐了', '继续装死', '扛着', '亏损扩大了一点']);
        const detail = isUp ? pick([
            `${period}${fund}${change}，${pick(['虽然不多但方向对了', '总算看到点希望', '坚持没割是对的'])}`,
            `${fund}${period}${change}，${pick(['比预期好一点', '可以接受', '继续拿着'])}`,
        ]) : pick([
            `${period}${fund}${change}，${pick(['心态有点崩但还能扛', '已经麻木了', '不信它不回来'])}`,
            `${fund}${period}${change}，${pick(['正常调整不用慌', '先扛着等反弹', '可能还要再磨一磨'])}`,
        ]);
        const plan = isUp ? pick(['继续持有', '不急着跑', '看看后续走势']) : pick(['不割，扛着', '装死等反弹', '可能补一点']);
        
        return `${summary}。${detail}。${plan}。${pick(['走一步看一步', '保持仓位不动', '共勉'])}。`;
    },
];

// ============ 类型映射 ============
const TYPE_MAP = {
    '吐槽': TEMPLATES_DAILY, 'daily': TEMPLATES_DAILY,
    '复盘': TEMPLATES_REFLECT, 'reflect': TEMPLATES_REFLECT,
    '互动': TEMPLATES_INTERACT, 'interact': TEMPLATES_INTERACT,
    '短评': TEMPLATES_SHORT, 'short': TEMPLATES_SHORT,
    '基金': TEMPLATES_FUND, 'fund': TEMPLATES_FUND,
};

const TYPE_NAMES_CN = {
    'daily': '日常吐槽', 'reflect': '复盘反思', 'interact': '互动话题',
    'short': '短小精悍', 'fund': '基金动态',
};

// ============ 去重 ============
const recentPosts = [];
const MAX_RECENT = 15;
let lastType = '';

// ============ 主生成函数 ============
function generate(input = {}) {
    let { type, fund, change, topic } = input;
    
    let templates;
    if (type && TYPE_MAP[type]) {
        templates = TYPE_MAP[type];
    } else {
        // 随机但不连续选同一种
        const allTypes = [TEMPLATES_DAILY, TEMPLATES_FUND, TEMPLATES_INTERACT, TEMPLATES_REFLECT, TEMPLATES_SHORT];
        let attempts = 0;
        do {
            templates = pick(allTypes);
            attempts++;
        } while (templates === lastType && attempts < 3);
    }
    
    let post;
    let attempts = 0;
    do {
        const template = pick(templates);
        post = template({ fund: fund || '', change: change || '', topic: topic || '' });
        post = post.replace(/\s+/g, ' ').trim();
        // 清理多余标点
        post = post.replace(/，。/g, '。').replace(/。，/g, '。');
        // 清理末尾多余的空格和问号叠加
        post = post.replace(/\s+([！？。])/g, '$1');
        attempts++;
    } while (recentPosts.includes(post) && attempts < 5);
    
    recentPosts.push(post);
    if (recentPosts.length > MAX_RECENT) recentPosts.shift();
    
    const typeKey = Object.keys(TYPE_MAP).find(k => TYPE_MAP[k] === templates);
    lastType = TYPE_NAMES_CN[typeKey] || typeKey || '随机';
    
    return post;
}

function preview(count = 5, input = {}) {
    const results = [];
    for (let i = 0; i < count; i++) {
        results.push(generate(input));
    }
    return results;
}

// ============ 分析型帖子生成 ============
// 接受结构化市场数据，生成社区风格的分析帖
// 数据由 WorkBuddy (AI) 通过 westock MCP 工具拉取并分析后传入

/**
 * @param {Object} analysis - 结构化分析数据
 * @param {string} analysis.fundName - 基金/ETF名称，如 "黄金ETF华安"
 * @param {string} analysis.fundCode - 基金代码，如 "sh518880"
 * @param {number} analysis.currentPrice - 当前价格
 * @param {string} analysis.changePct - 今日涨跌幅，如 "-0.6%"
 * @param {string} analysis.trend - 趋势描述：下跌/上涨/震荡
 * @param {string} analysis.trendDesc - 趋势细节，如 "从4月10元跌到8.37，跌了16%"
 * @param {string} analysis.maSignal - 均线信号：多头排列/空头排列/纠缠
 * @param {string} analysis.macdSignal - MACD信号：金叉/死叉/即将金叉/即将死叉
 * @param {string} analysis.kdjSignal - KDJ信号：超买/超卖/中性
 * @param {number} analysis.rsiValue - RSI值
 * @param {string} analysis.bollPosition - 布林带位置：上轨/中轨/下轨/中下轨之间
 * @param {string} analysis.sectorName - 所属板块
 * @param {string} analysis.sectorTrend - 板块趋势
 * @param {string} analysis.fundFlow - 资金流向：净流入/净流出
 * @param {string} analysis.fundFlowDesc - 资金细节，如 "主力5日净流出3.89亿"
 * @param {string} analysis.recommendation - 建议：加仓/观望/减仓/持有
 * @param {string} analysis.reasoning - 推荐理由
 * @param {string[]} analysis.keyPoints - 关键要点数组
 */
function generateAnalysis(analysis = {}) {
    const a = analysis;
    const name = a.fundName || a.fundCode || '这只基';
    const price = a.currentPrice ? (typeof a.currentPrice === 'number' ? String(parseFloat(a.currentPrice.toFixed(4))) : String(a.currentPrice)) : '';
    const change = a.changePct || '';
    const rec = a.recommendation || '观望';

    // 构建"结论+理由"的多种表达方式
    const recMap = {
        '加仓': ['可以考虑加一点', '这位置可以小仓位上加', '个人觉得可以动手了', '准备加仓了'],
        '观望': ['不急，再等等', '建议先观望', '别急着抄底', '再等等信号更稳'],
        '减仓': ['可以考虑减一点', '适当减仓控制风险', '这位置可以止盈一部分', '减一点仓位比较稳妥'],
        '持有': ['继续拿着不动', '保持仓位就好', '拿住别慌', '持仓不动等信号'],
    };
    const recPhrase = (recMap[rec] || recMap['观望'])[Math.floor(Math.random() * (recMap[rec] || recMap['观望']).length)];

    // 开场：价格 + 趋势描述
    const openers = [];
    if (price && change) {
        openers.push(`${name}现在${price}，今天${change}`);
    } else if (price) {
        openers.push(`${name}现在${price}`);
    } else {
        openers.push(`看了下${name}`);
    }
    if (a.trendDesc) {
        openers.push(a.trendDesc);
    }

    // 技术面描述（自然语气，不是研报腔）
    const techParts = [];
    if (a.rsiValue !== undefined) {
        const rsi = typeof a.rsiValue === 'number' ? a.rsiValue.toFixed(1) : a.rsiValue;
        if (rsi < 35) {
            techParts.push(`RSI才${rsi}超卖了`);
        } else if (rsi > 65) {
            techParts.push(`RSI到${rsi}有点高了`);
        } else {
            techParts.push(`RSI在${rsi}中性区间`);
        }
    }
    if (a.kdjSignal === '超卖') {
        techParts.push(pick(['KDJ超卖区了', 'KDJ的J值很低，超卖信号明显']));
    } else if (a.kdjSignal === '超买') {
        techParts.push(pick(['KDJ超买了', 'KDJ偏高要注意']));
    }
    if (a.macdSignal === '金叉') {
        techParts.push('MACD金叉了');
    } else if (a.macdSignal === '即将金叉') {
        techParts.push(pick(['MACD绿柱在缩短有金叉迹象', 'MACD快金叉了']));
    } else if (a.macdSignal === '死叉') {
        techParts.push('MACD死叉了');
    } else if (a.macdSignal === '即将死叉') {
        techParts.push(pick(['MACD红柱缩短要小心死叉', 'MACD有点走弱']));
    }
    if (a.maSignal === '多头排列') {
        techParts.push(pick(['均线多头排列趋势不错', '站上了主要均线']));
    } else if (a.maSignal === '空头排列') {
        techParts.push(pick(['均线还是空头排列', '在所有均线下方']));
    } else if (a.maSignal === '纠缠') {
        techParts.push(pick(['均线纠缠在一起', '均线粘合要选方向了']));
    }
    if (a.bollPosition) {
        if (a.bollPosition.includes('下轨')) {
            techParts.push(pick(['布林带下轨附近有支撑', '价格接近布林下轨了']));
        } else if (a.bollPosition.includes('上轨')) {
            techParts.push(pick(['到布林上轨了压力不小', '布林上轨附近要注意']));
        } else if (a.bollPosition.includes('中轨')) {
            techParts.push('布林中轨附近');
        }
    }

    // 资金面描述
    const flowParts = [];
    if (a.fundFlow === '净流出' && a.fundFlowDesc) {
        flowParts.push(pick([`不过${a.fundFlowDesc}，主力还在跑`, `${a.fundFlowDesc}，资金面不太好`, `${a.fundFlowDesc}`]));
    } else if (a.fundFlow === '净流入' && a.fundFlowDesc) {
        flowParts.push(pick([`${a.fundFlowDesc}，资金在进场`, `${a.fundFlowDesc}，主力在买`, `${a.fundFlowDesc}`]));
    }

    // 板块描述
    const sectorParts = [];
    if (a.sectorName && a.sectorTrend) {
        sectorParts.push(`${a.sectorName}板块${a.sectorTrend}`);
    }

    // 关键要点（如果有）
    const keyPointStr = a.keyPoints && a.keyPoints.length > 0
        ? a.keyPoints.slice(0, 3).join('，')
        : '';

    // 结尾互动
    const endings = [
        '大家怎么看？',
        '有人也在关注这个吗？',
        '你们觉得呢？',
        '有懂哥补充下吗？',
        '一起交流下？',
        '你们怎么操作的？',
    ];

    // 组装帖子 — 多种结构随机选择
    const structures = [
        // 结构1: 开场 → 技术 → 资金 → 结论 → 互动
        () => {
            const parts = [];
            if (openers.length) parts.push(openers.join('，') + '。');
            if (techParts.length) parts.push(pick(['技术面看', '看了下技术面']) + '，' + techParts.slice(0, 3).join('，') + '。');
            if (flowParts.length) parts.push(flowParts[0] + '。');
            parts.push(`个人觉得${recPhrase}。`);
            return parts.join('') + pick(endings);
        },
        // 结构2: 开场 → 要点列举 → 结论 → 互动
        () => {
            const parts = [];
            if (openers.length) parts.push(openers.join('，') + '。');
            if (keyPointStr) {
                parts.push('几个关键点：' + keyPointStr + '。');
                // 要点已包含资金信息则不再重复
            } else if (techParts.length) {
                parts.push(techParts.slice(0, 3).join('，') + '。');
                if (flowParts.length) parts.push(flowParts[0] + '。');
            }
            if (sectorParts.length && !keyPointStr) parts.push(sectorParts[0] + '。');
            parts.push(recPhrase + '。');
            return parts.join('') + pick(endings);
        },
        // 结构3: 结论先行 → 技术面支撑 → 资金面 → 互动
        () => {
            const parts = [];
            parts.push(`${name}${price ? '现在' + price : ''}${change ? '今天' + change : ''}，我的判断是${recPhrase}。`);
            if (a.reasoning) {
                parts.push(a.reasoning + '。');
            } else if (techParts.length) {
                parts.push(pick(['因为', '主要是']) + techParts.slice(0, 2).join('，') + '。');
            }
            if (flowParts.length) parts.push(flowParts[0] + '。');
            return parts.join('') + pick(endings);
        },
        // 结构4: 像在跟朋友聊天 — 更口语化
        () => {
            const parts = [];
            if (openers.length) parts.push(openers.join('，') + '。');
            if (techParts.length) {
                parts.push(pick(['扒了一下技术面', '看了下技术指标']) + '：' + techParts.slice(0, 3).join('，') + '。');
            }
            if (flowParts.length) parts.push(flowParts[0] + '。');
            if (sectorParts.length) parts.push(sectorParts[0] + '。');
            parts.push(pick(['综合看', '总的来说', '所以']) + '，' + recPhrase + '。');
            return parts.join('') + pick(endings);
        },
    ];

    let post = pick(structures)();
    // 清理
    post = post.replace(/。{2,}/g, '。').replace(/，。/g, '。').replace(/\s+/g, ' ').trim();
    // 确保以互动结尾
    if (!endings.some(e => post.endsWith(e))) {
        post = post + pick(endings);
    }

    lastType = '分析型';
    return post;
}

module.exports = { generate, preview, generateAnalysis, get lastType() { return lastType; } };
