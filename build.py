import base64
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
    def load(name):
        return (ROOT / name).read_text(encoding='utf-8')

    notes = {**json.loads(load('notes-01.json')), **json.loads(load('notes-52.json'))}
    assert set(notes) == set(map(str, articles)) and all(notes.values())
    def pair(en, zh, tag='span'):
        return f'<{tag} data-zh="{E(zh)}">{E(en)}</{tag}>'

    english = [
        ('Field notes', 'It started with a bill', 'I was sending a screenshot to a model at every step. Often the answer was already there in the page structure.', 'USD · my monthly API bill'),
        ('First series', 'Fifteen stories later', 'A reader put a name to the kind of person I was trying to write. Before each new story, I went back to that comment.', 'stories · AI, Ego & Regret'),
        ('Halfway', 'A week off', 'Eighteen stories in, I ran out of steam. A short post got more attention than most of the series. I kept the series and gave up the late nights.', 'stories · halfway through the series'),
        ('The ledger', 'Twenty-four cups on the shelf', 'I let the bartender take stock this time. He remembered the guests who sat quietly, too.', 'cups in a fictional ledger'),
        ('New desk', 'The new guy, fifteen years in', 'My new team worked at a different pace. Before telling anyone how I’d do things, I wanted to understand why they did it their way.', 'weeks at a new job'),
        ('Coffee break', 'What do you drink at work?', 'It took me a while to notice how much a coffee order could tell me about a character. Then I asked the readers what they drank.', 'coffees for six characters'),
        ('Hands on', 'Back to manual testing', 'I build test automation. Today I clicked through the product myself. A short bug report can take a long time to earn.', 'one bug report · a day of manual testing'),
        ('Guest posts', 'I skipped my own posts', 'I read the café’s guest posts from the bottom up. The laundry that had to wait. An API that knew when to turn people away. Their stories, in their words.', 'guest stories · The Third Cup'),
    ]
    headings = {
        1:'It started with a bill', 27:'After fifteen stories', 72:'Starting over in QA',
        90:'Back to manual testing', 93:'The posts I skipped', 36:'06 / A different kind of win',
        44:'12 / A change of lead', 52:'18 / Taking a week off', 59:'24 / Counting cups',
        71:'30 / A file nobody wrote', 84:'Epilogue / Three questions',
        5:'Two phones, three platforms', 95:'A translator for reading DEV',
        20:'Mark and the missing context', 63:'Six readers in the opening pages',
        75:'Six regulars, six coffees', 94:'An ending of your own',
    }
    def story(n, heading, text, highlight=False):
        when, title, url, *_ = articles[n]
        return (f'<article class="milestone"><time datetime="{when}">{when[5:].replace("-", "/")}</time>'
                f'{pair(headings[n],heading,"h3")}{pair(notes[str(n)],text,"p")}'
                f'<a href="{E(url)}">{pair("Read on DEV ↗","读 DEV 原文 ↗")}<span class="sr-only">: {E(title)}</span></a></article>')

    def path(items):
        return ''.join(story(n, heading, articles[n][4]) for n,heading in items)

    tabs, pages, cards = [], [], []
    leaves = [(3,'Boating in Spring Water','春水泛舟'),(4,'The Stream of Wuling','武陵溪'),
              (9,'Pleasure in a Mountain Brook','山溪清趣'),(12,'Shibiao Waiting for the Moon','士标待月'),
              (7,'Landscape with Artist on a Bridge','桥上观山'),(6,'Traveling in Autumn Mountains','秋山行旅'),
              (8,'Landscape after Mi Fei','仿米芾山水'),(11,'Snowy Landscape','雪景')]
    cn_names = ['五月','六月','七月','八月','九月','十月','十一月','十二月']
    en_names = ['May','June','July','August','September','October','November','December']
    for i,(n,tag,heading,desc,stamp,caption) in enumerate(months):
        m = f'{i+5:02}'
        when,title,url,*_ = articles[n]
        assert when[5:7] == m
        tally = sum(a[0][5:7] == m for a in articles.values())
        theme, title_en, line, unit = english[i]
        leaf, art_en, art_zh = leaves[i]
        acc = f'1955.37.{leaf}'
        image = f'art/{acc}.webp'
        assert (ROOT/image).is_file()
        encoded = base64.b64encode((ROOT/image).read_bytes()).decode('ascii')
        cards.append(f'<button type="button" data-leaf="{acc}" aria-pressed="false"><img alt="" src="data:image/webp;base64,{encoded}">{pair(art_en, art_zh)}</button>')
        invitation = '<a class="last-link" href="postcard.html?season=winter" data-zh="最后一页，留给你 →">The last page is yours →</a>' if m=='12' else ''
        tabs.append(f'<button type="button" data-issue="{m}" aria-controls="issue-{m}" aria-pressed="false">{pair(en_names[i][:3],cn_names[i],"b")}{pair(theme,tag)}</button>')
        pages.append(f'<article class="issue" id="issue-{m}" data-issue-page="{m}"><div class="issue-copy">'
                     f'<p class="issue-meta"><time datetime="{when}">{when.replace("-", ".")}</time> · {pair(theme,tag)}</p>'
                     f'{pair(title_en,heading,"h3")}<p class="issue-deck">{pair(line,desc)}</p><div class="issue-links">'
                     f'<a class="read-primary" href="{E(url)}" title="{E(title)}">{pair("Read on DEV ↗","读这一篇 ↗")}</a>'
                     f'<a class="month-link" href="catalog.html?month={m}" data-filter-month="{m}">{pair(f"All {tally} posts →",f"翻本月 {tally} 篇 →")}</a></div>{invitation}</div>'
                     f'<figure class="leaf"><button class="enlarge" type="button" aria-haspopup="dialog" data-art="{acc}">'
                     f'<img src="{image}" alt="{E(art_en)}" data-alt="{E(art_zh)}"><span aria-hidden="true">⤢</span>'
                     f'<span class="sr-only" data-zh="放大画作">Enlarge painting</span></button>'
                     f'<figcaption>{pair(art_en,art_zh)} · <a href="https://www.clevelandart.org/art/{acc}">CC0 ↗</a></figcaption></figure></article>')

    categories = {'AI, Ego & Regret·小说':'AI, Ego & Regret · Fiction','三十六计·正篇':'36 Stratagems · Fiction','三十六计·预告／回看／后记':'36 Stratagems · Series notes','个人工作记录':'Work diaries','五月技术实践／Agent 观察':'QA & agent experiments','写作／出书':'Writing & publishing','孙子兵法·预告':'The Art of War · Preview','开放讨论':'Discussion','早期职场故事':'Workplace stories','独立文章':'Essays','第三杯·小说':'The Third Cup · Fiction','第三杯·技术／社区':'The Third Cup · Tech & community','第三杯·活动':'The Third Cup · Events'}
    def listing(n, item):
        date, title, url, group, note, cid, archived = item
        classes = pair(categories[group]+(' · Archived' if archived else ''),group+(' · 后台归档' if archived else ''))
        return (f'<li class="entry" data-month="{date[5:7]}" data-series="{cid or 0}" data-summary="{int(url in summary_links)}">'
                f'<div class="entry-meta"><time datetime="{date}">{date}</time> {classes}</div>'
                f'<h3><a href="{E(url)}" lang="en">{E(title)}</a></h3>{pair(notes[str(n)],note,"p")}</li>')

    series = {40565:'AI, Ego & Regret',41202:'AI, Ego & the 36 Stratagems',47249:'The Third Cup',48859:'The Third Cup Events',48409:'AI, Ego & The Art of War'}
    def render(file, title, nav, hero, content, script, parts):
        page = load('layout.html')
        data = {'TITLE':title, 'NAV':nav, 'COVER':hero, 'CONTENT':load(content), 'COMMON':load('locale.js'), 'SCRIPT':load(script),
                'DESIGN':load('edition.css')+'\n'+load('bilingual.css')+('\n'+load('seasons.css')+'\n'+load('ink.css') if file=='index.html' else ''), **parts}
        if file=='index.html':
            data['SCRIPT'] = load('ink.js')+'\n'+data['SCRIPT']
            data['CONTENT'] += load('invitation.html')
        if file!='catalog.html':
            data['DESIGN']+='\n'+load('postcard.css')
        for key, value in data.items():
            page = page.replace('{{'+key+'}}', value)
        # Some CJK fonts give a curly apostrophe a full character's advance.
        # Normalize Latin contractions in markup only, never code or reader input.
        markup, tag, script = page.partition('<script>')
        page = re.sub(r'(?<=[A-Za-zÀ-ÖØ-öø-ÿ])[‘’](?=[a-zA-Z])|(?<=s)’(?=\s)', "'", markup) + tag + script
        assert not re.search(r'\{\{[A-Z_]+\}\}',page)
        (ROOT/file).write_text(page,encoding='utf-8')
    render('index.html','My First Year on DEV · 2026',
           '<a class="notes-link" href="#checkpoints" data-zh="连载手记">Series notes</a><a href="catalog.html" data-zh="文章索引 ↗">Index ↗</a>',
           load('cover.html'),'scroll.html','issue.js',{
               'WINDOW':load('window.svg'), 'ISSUE_TABS':''.join(tabs),'ISSUE_PAGES':''.join(pages),
               'FEATURED':''.join(story(*x) for x in featured),'CHECKPOINTS':''.join(story(*x) for x in checkpoints),
               'EARTH':path([(1,'从一张账单开始'),(5,'两台手机，三个端'),(90,'回去做手测'),(95,'做个读 DEV 的翻译器')]),
               'PEOPLE':path([(20,'Mark 和丢失的上下文'),(63,'写在书前的六位读者'),(75,'六个常客，六杯咖啡'),(93,'翻到自己的文章就跳过'),(94,'如果你来写结局')])})
    render('catalog.html','Article Index · My First Year on DEV',
           '<a id="back-to-scroll" href="index.html#timeline" data-zh="← 回到年卷">← Scroll</a>',
           '<div class="catalog-title"><p class="folio" data-zh="二〇二六 · 文章索引">2026 · THE INDEX</p><h1 data-zh="吧台索引">All 102 posts</h1></div>',
           'catalog-layout.html','catalog.js',{
               'MONTHS':''.join(f'<option value="{i+5:02}" data-zh="{cn_names[i]}">{name}</option>' for i,name in enumerate(en_names)),
               'SERIES':''.join(f'<option value="{k}">{E(v)}</option>' for k,v in series.items())+'<option value="0" data-zh="未归入系列">Standalone</option>',
               'ENTRIES':'\n'.join(listing(n,row) for n,row in articles.items())})
    render('postcard.html','The Last Page Is Yours · 2026',
           '<a href="index.html#your-page" data-zh="← 回年卷">← Scroll</a>',
           '', 'postcard-layout.html','postcard.js',{'LEAVES':''.join(cards)})
    print('Built three bilingual pages with 102 entries, 19 retrospectives and a postcard studio.')

if __name__ == '__main__':
    main()
