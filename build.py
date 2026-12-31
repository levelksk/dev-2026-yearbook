import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUT = ROOT / 'index.html'
E = html.escape


def main():
    rows = json.loads((ROOT / 'articles.json').read_text(encoding='utf-8'))
    assert len(rows) == len({row['url'] for row in rows}) == 102
    assert all(re.fullmatch(r'https://dev\.to/(?:xulingfeng|thethirdcup)/[\w-]+', row['url']) for row in rows)
    assert [row['number'] for row in rows] == list(range(1, 103))
    articles = {row['number']: tuple(row[key] for key in ('date', 'title', 'url', 'category', 'note', 'series', 'archived')) for row in rows}
    summary_links = {row['url'] for row in rows if row['summary']}
    assert len(summary_links) == 19
    assert articles[27][2].endswith('15-ai-stories-later-some-honest-words-o9j')
    assert articles[84][2].endswith('after-the-thirty-six-stratagems-three-questions-gb1')

    def story(n, heading, text, highlight):
        when, title, url, *_ = articles[n]
        return (f'<article class="milestone{ " lead" if highlight else ""}"><time datetime="{when}">{when[5:].replace("-", "/")}</time>'
                f'<h3>{E(heading)}</h3><p>{E(text)}</p><a href="{E(url)}">读 DEV 原文 <span aria-hidden="true">↗</span>'
                f'<span class="sr-only">：{E(title)}</span></a></article>')

    featured = [
        (1, '从一张账单开始', '五月，每跑一步测试就发一张截图。后来发现，网页结构里已经有大部分答案。', True),
        (27, '写完十五篇，回头看看', '最早是想把测试经验说清楚，后来写完了一组虚构故事。读者的一句评论，让我认出了自己一直想写的那种人。', True),
        (72, '十五年 QA，重新当新人', '换工作后，熟悉的判断不见得适用。我在这篇也提起一条旧评论：小说里的一个时间矛盾，我竟然看了三十多遍还没看出来。', False),
        (90, '又坐下来做手测', '五月问的是怎么少做重复操作。到十一月，我又从一张很短的缺陷单想起：报告写得短，不等于发现它没费功夫。', False),
        (93, '翻到自己的文章就跳过', '十二月回读第三杯的客稿。Sylwia 写没空洗的衣服，Shubhra 写客满的咖啡馆和接不了请求的 API。这些不是我的故事。', True),
    ]
    checkpoints = [
        (36, '06 / 放下旧套路', '让角色自己走一步，而不是总等系统坏了才有人叫他回来。', False),
        (44, '12 / 换一个人入场', '用一场模拟访谈回看写法；静音频道那篇，主角从 Leo 换成了 Mark。', False),
        (52, '18 / 停下来一周', '写到一半精力见底。不追日更，也没有因为一篇短文更受关注，就把连载改成另一种写法。', False),
        (59, '24 / 让吧台人数杯子', '把阶段总结写成虚构账本，数故事，也留意那些坐下或经过的人。', False),
        (71, '30 / 多出来一份文件', '让小说里的半协议 AI 回看已经发生的事，保留一份还说不清来路的文件。', False),
        (84, '完结 / 留下三个问题', '吧台人关灯收书，半协议 AI 的三个问题都没得到回答。', False),
    ]

    months = [
        (1, '现场笔记', '从一张账单开始', '每跑一步测试，就得发一张截图。后来我发现，很多答案本来就在网页里。', '400', '美元 · 那时一个月的 API 账单'),
        (27, '第一部完结', '写完十五篇，回头看看', '故事发出去之后，有位读者说中了我还没想好怎么形容的那种人。后来每写一篇，我都回去看看那条留言。', '15', '篇故事 · AI, Ego & Regret'),
        (52, '写到一半', '停下来一周', '连载写到十八篇，人先没了力气。我不再熬夜赶日更，也没因为一篇短文更热闹，就改写这部小说。', '18', '篇 · 《三十六计》的中点'),
        (59, '吧台账本', '数到二十四只杯子', '这一回不由我来交总结，让虚构的吧台人数杯子。他也记得那些只坐一会儿、不怎么说话的人。', '24', '只杯子 · 虚构账本里的故事'),
        (72, '换一张工位', '十五年 QA，重新当新人', '新团队有自己的节奏。先看懂它为什么这样工作，比抢着说应该怎么做更有用。', '02', '周 · 新工作的第一篇随笔'),
        (75, '桌边闲聊', '工作时，你喝什么？', '写人物写着写着，我发现点单也能写出一个人。这次就不谈指标，问问读者工作时喝哪一杯。', '06', '杯咖啡 · 六位小说角色'),
        (90, '回到现场', '又坐下来做手测', '写过 AI 自动化，也会亲自去点一遍。一张缺陷单很短，不代表找出问题没费功夫。', 'QA', '一张缺陷单 · 一次手测'),
        (93, '读者来稿', '翻到自己的文章就跳过', '我从第三杯的文章列表底部开始往回读。没洗的衣服、客满的咖啡馆，这些是别人用自己的名字发表的故事。', '客', '客稿回顾 · The Third Cup'),
    ]
    tabs, pages = [], []
    for i,(n,tag,heading,desc,stamp,caption) in enumerate(months):
        m = f'{i+5:02}'
        when,title,url,*_ = articles[n]
        assert when[5:7] == m, (m,title)
        tally = sum(a[0][5:7] == m for a in articles.values())
        cn = ('五','六','七','八','九','十','十一','十二')[i]
        tabs.append(f'<button type="button" data-issue="{m}" aria-controls="issue-{m}" aria-pressed="false"><b>{cn}月</b><span>{E(tag)}</span></button>')
        pages.append(f'<article class="issue" id="issue-{m}" data-issue-page="{m}"><div class="issue-copy">'
                     f'<p class="issue-meta"><time datetime="{when}">{when.replace("-", ".")}</time> <span>{E(tag)}</span></p>'
                     f'<h3>{E(heading)}</h3><p class="issue-deck">{E(desc)}</p><div class="issue-links">'
                     f'<a class="read-primary" href="{E(url)}" title="{E(title)}">读这一篇 ↗</a>'
                     f'<a class="month-link" href="catalog.html?month={m}" data-filter-month="{m}">翻本月 {tally} 篇 →</a></div></div>'
                     f'<div class="issue-art tone-{i}"><span>{cn}月记</span><strong>{E(stamp)}</strong><span>{E(caption)}</span></div></article>')

    series = {40565:'AI, Ego & Regret', 41202:'AI, Ego & the 36 Stratagems', 47249:'The Third Cup', 48859:'The Third Cup Events', 48409:'AI, Ego & The Art of War', 0:'未归入系列'}
    def options(items):
        return ''.join(f'<option value="{key}">{E(name)}</option>' for key,name in items)

    def listing(n, item):
        date, title, url, group, note, cid, archived = item
        classes = ' · '.join([group] + (['后台归档'] if archived else []))
        return (f'<li class="entry" data-month="{date[5:7]}" data-series="{cid or 0}" data-summary="{int(url in summary_links)}">'
                f'<div class="entry-meta"><time datetime="{date}">{date}</time> <span>{E(classes)}</span></div>'
                f'<h3><a href="{E(url)}">{E(title)}</a></h3><p>{E(note)}</p></li>')

    substitutions = {
        '{{WINDOW}}': (ROOT / 'window.svg').read_text(encoding='utf-8'),
        '{{DESIGN}}': (ROOT / 'edition.css').read_text(encoding='utf-8'),
        '{{ISSUE_JS}}': (ROOT / 'issue.js').read_text(encoding='utf-8'),
        '{{ISSUE_TABS}}': ''.join(tabs),
        '{{ISSUE_PAGES}}': ''.join(pages),
        '{{FEATURED}}': ''.join(story(*x) for x in featured),
        '{{CHECKPOINTS}}': ''.join(story(*x) for x in checkpoints),
        '{{MONTHS}}': options((f'{m:02}',f'{m} 月') for m in range(5,13)),
        '{{SERIES}}': options(series.items()),
        '{{ENTRIES}}': '\n'.join(listing(n,row) for n,row in articles.items()),
    }
    def render(page):
        for key, value in substitutions.items():
            page = page.replace(key,value)
        assert '{{' not in page
        return page
    page = (ROOT / 'layout.html').read_text(encoding='utf-8')
    head, rest = page.split('</head>',1)
    before, rest = rest.split('<section id="archive"',1)
    listing, rest = ('<section id="archive"'+rest).split('</section>',1)
    footer, script = rest.split('<script>',1)
    catalog_script, issue_script = script.split('{{ISSUE_JS}}',1)
    OUT.write_text(render(head+'</head>'+before+footer+'<script>\n"use strict";\n{{ISSUE_JS}}'+issue_script),encoding='utf-8')
    catalog_head = head.replace('我在 DEV 的第一年 · 2026</title>', '文章索引 · 我在 DEV 的第一年</title>')
    catalog = catalog_head + '''</head><body><header class="catalog-header"><div class="wrap"><a id="back-to-scroll" href="index.html#timeline">← 回到年卷</a><p class="folio">第三杯 · 二〇二六</p><h1>吧台索引</h1><p>找一篇文章，或只翻一个月。</p></div></header><main class="wrap">''' + listing + '</section>' + footer + '<script>' + catalog_script + '</script></body></html>'
    (ROOT / 'catalog.html').write_text(render(catalog),encoding='utf-8')
    print(f'Built {OUT.name}: {len(articles)} articles, {len(summary_links)} summaries, {len(featured)+len(checkpoints)} featured entries.')


if __name__ == '__main__':
    main()
