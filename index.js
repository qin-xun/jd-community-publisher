/**
 * JD Community Publisher
 * 京东金融社区（基金圈）自动发帖工具
 *
 * 用法:
 *   node index.js "要发布的内容"                              # 直接发布指定内容
 *   node index.js --generate                                  # 自动生成并发布一条基金动态
 *   node index.js --generate --fund "黄金" --change "+1.5%"    # 根据基金数据生成
 *   node index.js --generate --type "吐槽"                     # 指定帖子类型
 *   node index.js --generate --dry-run                        # 只生成不发布（预览）
 *   node index.js --analysis '{"fundName":"黄金ETF",...}'      # 基于结构化分析数据生成
 *   node index.js --analysis-file analysis.json               # 从 JSON 文件读取分析数据
 *   node index.js --doctor                                    # 环境诊断
 *
 * 依赖: playwright-core (npm install)
 */

let chromium;
try {
    chromium = require('playwright-core').chromium;
} catch (e) {
    console.error('❌ playwright-core 未安装！');
    console.error('   请先运行: npm install');
    console.error('   或全局安装: npm install -g playwright-core');
    process.exit(1);
}

// ============ 配置 ============
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const JD_HOSTNAME = 'jdjr.jd.com';
const JRQ_FRAME_PATTERN = 'content.jr.jd.com/jrq';

// ============ 内容生成器 ============
const GENERATOR = require('./generator.js');

// ============ 参数解析 ============
function parseArgs() {
    const args = process.argv.slice(2);
    let title = '';
    let content = '';
    let doctor = false;
    let generate = false;
    let dryRun = false;
    let postType = '';
    let fund = '';
    let change = '';
    let topic = '';
    let analysisJson = '';
    let analysisFile = '';

    for (let i = 0; i < args.length; i++) {
        if (args[i] === '--doctor') { doctor = true; }
        else if (args[i] === '--generate') { generate = true; }
        else if (args[i] === '--dry-run') { dryRun = true; }
        else if (args[i] === '--title') { title = args[++i] || ''; }
        else if (args[i] === '--type') { postType = args[++i] || ''; }
        else if (args[i] === '--fund') { fund = args[++i] || ''; }
        else if (args[i] === '--change') { change = args[++i] || ''; }
        else if (args[i] === '--topic') { topic = args[++i] || ''; }
        else if (args[i] === '--analysis') { analysisJson = args[++i] || ''; }
        else if (args[i] === '--analysis-file') { analysisFile = args[++i] || ''; }
        else if (!args[i].startsWith('--')) { content = args[i]; }
    }

    return { title, content, doctor, generate, dryRun, postType, fund, change, topic, analysisJson, analysisFile };
}

// ============ 主流程 ============
async function main() {
    const opts = parseArgs();

    if (opts.doctor) {
        return runDoctor();
    }

    // 分析模式 — 基于结构化市场数据生成帖子
    if (opts.analysisJson || opts.analysisFile) {
        let analysisData;
        try {
            if (opts.analysisFile) {
                const fs = require('fs');
                analysisData = JSON.parse(fs.readFileSync(opts.analysisFile, 'utf-8'));
            } else {
                analysisData = JSON.parse(opts.analysisJson);
            }
        } catch (e) {
            console.error('❌ 分析数据 JSON 解析失败:', e.message);
            process.exit(1);
        }

        console.log('[分析] 输入数据:');
        console.log(`  基金: ${analysisData.fundName || analysisData.fundCode || '(未指定)'}`);
        console.log(`  价格: ${analysisData.currentPrice || '(未指定)'}`);
        console.log(`  建议: ${analysisData.recommendation || '(未指定)'}`);

        const generated = GENERATOR.generateAnalysis(analysisData);
        console.log('\n[生成] 分析型帖子:');
        console.log(`  "${generated}"`);
        console.log(`  (类型: ${GENERATOR.lastType}, ${generated.length}字)`);

        if (opts.dryRun) {
            console.log('\n[--dry-run] 未发布，仅预览。去掉 --dry-run 即可发布。');
            return;
        }

        opts.content = generated;
    }

    // 生成模式
    if (opts.generate) {
        const genInput = {
            type: opts.postType || null,
            fund: opts.fund || null,
            change: opts.change || null,
            topic: opts.topic || null,
        };
        const generated = GENERATOR.generate(genInput);
        console.log('[生成] 帖子内容:');
        console.log(`  "${generated}"`);
        console.log(`  (类型: ${GENERATOR.lastType})`);

        if (opts.dryRun) {
            console.log('\n[--dry-run] 未发布，仅预览。去掉 --dry-run 即可发布。');
            return;
        }

        opts.content = generated;
    }

    if (!opts.content) {
        console.error('❌ 请提供要发布的内容，或使用 --generate 自动生成');
        console.error('   用法: node index.js "你的文案"');
        console.error('        node index.js --generate');
        console.error('        node index.js --generate --dry-run  (预览不发布)');
        console.error('   或使用 --doctor 检查环境');
        process.exit(1);
    }

    const fullContent = opts.title ? `${opts.title}\n${opts.content}` : opts.content;

    console.log('[1/7] 连接 Chrome CDP...');
    const browser = await chromium.connectOverCDP(CDP_URL);
    const context = browser.contexts()[0];
    const pages = context.pages();

    console.log('[2/7] 查找京东金融页面...');
    const page = pages.find(p => {
        try { return new URL(p.url()).hostname === JD_HOSTNAME; }
        catch { return false; }
    });
    if (!page) {
        console.error('❌ 未找到京东金融页面，请在 Chrome 中打开 https://jdjr.jd.com/');
        browser.close();
        process.exit(1);
    }
    console.log(`  ✅ 找到: ${await page.title()}`);

    console.log('[3/7] 进入基金圈 iframe...');
    const jrqFrame = page.frames().find(f => f.url().includes(JRQ_FRAME_PATTERN));
    if (!jrqFrame) {
        console.error('❌ 未找到基金圈 iframe，请确保页面已完全加载');
        browser.close();
        process.exit(1);
    }

    console.log('[4/7] 检查发动态弹窗...');
    let fbqOpen = await jrqFrame.evaluate(() => {
        const fbq = document.querySelector('.pc-fbq');
        return fbq && fbq.offsetHeight > 100;
    });

    if (!fbqOpen) {
        console.log('  弹窗未打开，点击发布按钮...');
        const publishImg = await jrqFrame.$('img.publish, img[src*="ic_fabuqi"]');
        if (!publishImg) {
            console.error('❌ 未找到发布按钮');
            browser.close();
            process.exit(1);
        }
        await publishImg.click({ force: true, timeout: 10000 });
        await page.waitForTimeout(3000);

        fbqOpen = await jrqFrame.evaluate(() => {
            const fbq = document.querySelector('.pc-fbq');
            return fbq && fbq.offsetHeight > 100;
        });
        if (!fbqOpen) {
            console.error('❌ 无法打开发动态弹窗');
            browser.close();
            process.exit(1);
        }
    }
    console.log('  ✅ 弹窗已打开');

    console.log('[5/7] 输入文案内容...');
    const textarea = await jrqFrame.$('textarea.rp-textarea, textarea.rp-textarea-overlay');
    if (!textarea) {
        console.error('❌ 未找到输入框');
        browser.close();
        process.exit(1);
    }

    try {
        await textarea.click({ force: true });
        await page.waitForTimeout(300);
        await textarea.fill('');
        await page.waitForTimeout(200);
        await textarea.fill(fullContent);
        await page.waitForTimeout(500);
    } catch (e) {
        console.log('  fill 方式失败，使用 JS setter...', e.message);
        await jrqFrame.evaluate((text) => {
            const ta = document.querySelector('textarea.rp-textarea, textarea.rp-textarea-overlay');
            if (ta) {
                const setter = Object.getOwnPropertyDescriptor(
                    window.HTMLTextAreaElement.prototype, 'value'
                ).set;
                setter.call(ta, text);
                ta.dispatchEvent(new Event('input', { bubbles: true }));
                ta.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }, fullContent);
        await page.waitForTimeout(500);
    }

    const inputCheck = await jrqFrame.evaluate(() => {
        const ta = document.querySelector('textarea.rp-textarea, textarea.rp-textarea-overlay');
        const editor = document.querySelector('.rp-editor');
        return {
            taValue: ta?.value || '',
            editorText: editor?.innerText || ''
        };
    });

    if (!inputCheck.taValue && !inputCheck.editorText) {
        console.error('❌ 内容输入失败');
        browser.close();
        process.exit(1);
    }
    console.log(`  ✅ 已输入: "${fullContent.substring(0, 40)}${fullContent.length > 40 ? '...' : ''}"`);

    console.log('[6/7] 点击发布按钮...');

    const btnCheck = await jrqFrame.evaluate(() => {
        const btn = document.querySelector('.pc-fbq-publish');
        if (!btn) return { found: false };
        return {
            found: true,
            text: btn.innerText,
            classList: btn.className,
            disabled: btn.getAttribute('disabled')
        };
    });

    if (!btnCheck.found) {
        console.error('❌ 未找到发布按钮');
        browser.close();
        process.exit(1);
    }

    await jrqFrame.evaluate(() => {
        const btn = document.querySelector('.pc-fbq-publish');
        if (btn) btn.click();
    });

    await page.waitForTimeout(3000);

    console.log('[7/7] 检查发布结果...');
    const result = await jrqFrame.evaluate(() => {
        const toasts = Array.from(document.querySelectorAll(
            "[class*='toast'], [class*='message'], [class*='tip'], [class*='alert'], [class*='notice'], .van-toast, .van-dialog"
        ));
        const visibleToasts = toasts
            .filter(t => t.offsetHeight > 0)
            .map(t => ({ text: t.innerText?.trim()?.substring(0, 80), class: t.className?.substring(0, 60) }));

        const fbq = document.querySelector('.pc-fbq');
        const fbqClosed = !fbq || fbq.offsetHeight < 100;

        const ta = document.querySelector('textarea.rp-textarea, textarea.rp-textarea-overlay');
        const taCleared = !ta || !ta.value;

        const errors = Array.from(document.querySelectorAll("[class*='error'], [class*='warn']"))
            .filter(e => e.offsetHeight > 0 && e.innerText?.trim())
            .map(e => ({ text: e.innerText.trim().substring(0, 80), class: e.className.substring(0, 60) }));

        return { visibleToasts, fbqClosed, taCleared, errors };
    });

    const success = (result.fbqClosed && result.taCleared) ||
                    result.visibleToasts.some(t => t.text?.match(/\+\d+/));

    if (success) {
        console.log('  ✅ 发布成功！');
        if (result.visibleToasts.length > 0) {
            console.log('  提示:', result.visibleToasts.map(t => t.text).join(', '));
        }
    } else if (result.errors.length > 0) {
        console.log('  ❌ 发布失败:', result.errors.map(e => e.text).join('; '));
    } else {
        console.log('  ⚠️ 发布状态不确定');
        console.log('  弹窗关闭:', result.fbqClosed, '| 输入框清空:', result.taCleared);
        if (result.visibleToasts.length > 0) {
            console.log('  提示:', result.visibleToasts.map(t => t.text).join(', '));
        }
    }

    console.log('\n✅ 完成');
    browser.close();
    process.exit(success ? 0 : 1);
}

// ============ 环境诊断 ============
async function runDoctor() {
    console.log('=== JD Community Publisher 环境诊断 ===\n');

    console.log(`[1] Node.js: ${process.version} ✅`);

    try {
        require('playwright-core');
        console.log('[2] playwright-core: 已加载 ✅');
    } catch {
        console.log('[2] playwright-core: 未找到 ❌');
        console.log('   请运行: npm install');
    }

    try {
        const generator = require('./generator.js');
        const sample = generator.generate({ fund: '黄金', change: '+1.5%' });
        console.log(`[3] 内容生成器: 已加载 ✅ (示例: "${sample}")`);
    } catch (e) {
        console.log(`[3] 内容生成器: 加载失败 ❌ (${e.message})`);
    }

    try {
        console.log('[4] Chrome CDP...');
        const browser = await chromium.connectOverCDP(CDP_URL);
        const version = await browser.version();
        console.log(`   Chrome 版本: ${version} ✅`);

        const context = browser.contexts()[0];
        const pages = context.pages();
        const jdPage = pages.find(p => {
            try { return new URL(p.url()).hostname === JD_HOSTNAME; }
            catch { return false; }
        });

        if (jdPage) {
            console.log(`[5] 京东金融页面: ${jdPage.url()} ✅`);

            const jrqFrame = jdPage.frames().find(f => f.url().includes(JRQ_FRAME_PATTERN));
            if (jrqFrame) {
                console.log(`[6] 基金圈 iframe: ${jrqFrame.url().substring(0, 50)}... ✅`);

                const hasPublishBtn = await jrqFrame.evaluate(() => {
                    return !!document.querySelector('img.publish, img[src*="ic_fabuqi"]');
                });
                console.log(`[7] 发布按钮: ${hasPublishBtn ? '存在' : '未找到'} ${hasPublishBtn ? '✅' : '❌'}`);

                const fbqOpen = await jrqFrame.evaluate(() => {
                    const fbq = document.querySelector('.pc-fbq');
                    return fbq && fbq.offsetHeight > 100;
                });
                console.log(`[8] 发动态弹窗: ${fbqOpen ? '已打开' : '未打开'} ${fbqOpen ? '✅' : '⚠️ (点击发布按钮后可打开)'}`);
            } else {
                console.log('[6] 基金圈 iframe: 未找到 ❌');
            }
        } else {
            console.log('[5] 京东金融页面: 未找到 ❌');
            console.log('   请在 Chrome 中打开 https://jdjr.jd.com/');
        }

        browser.close();
    } catch (e) {
        console.log(`[4] Chrome CDP: 连接失败 ❌ (${e.message})`);
        console.log('   请运行 scripts/start-chrome 启动 Chrome 调试模式');
    }

    console.log('\n=== 诊断完成 ===');
}

// ============ 启动 ============
main().catch(e => {
    console.error('❌ 错误:', e.message);
    process.exit(1);
});
