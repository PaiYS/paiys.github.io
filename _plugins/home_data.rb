# encoding: utf-8
# Builds the data behind the homepage from the normal site content:
# _bibliography/papers.bib, _data/cv.yml, _news, _projects and _pages/about.md.
# Layouts read it as site.data.home, the browser reads assets/home/data.js.
require 'yaml'
require 'json'
require 'date'
require 'fileutils'

module HomeData
  extend self

  EM   = [0x2014].pack('U')
  EN   = [0x2013].pack('U')

  # ------------------------------------------------------------ text helpers
  ACCENTS = {
    "\\'s" => 'ś', '\\"a' => 'ä', '\\"u' => 'ü', '\\"o' => 'ö', '\\ug' => 'ğ', '\\cc' => 'ç'
  }
  def tidy(s)
    return nil if s.nil?
    t = s.dup
    t.gsub!(/\{\\(['"])\s*\{?(\w)\}?\}/) { ACCENTS["\\#{$1}#{$2}"] || $2 }
    t.gsub!(/\\(['"])\{?(\w)\}?/)        { ACCENTS["\\#{$1}#{$2}"] || $2 }
    t.gsub!(/\\([uc])\{(\w)\}/)          { ACCENTS["\\#{$1}#{$2}"] || $2 }
    t.gsub!(/\\([&_%$#])/, '\1')
    t.gsub!(/[{}]/, '')
    t.gsub!('--', '-')
    t.gsub!('" Can I', '"Can I')
    no_dash(t.gsub(/\s+/, ' ').strip)
  end

  # The site owner wants no em dashes anywhere.
  def no_dash(s)
    s.gsub(/\s*#{EM}\s*/, ', ').gsub(EN, '-')
  end

  def front_matter(path)
    raw = File.read(path, encoding: 'UTF-8')
    m = raw.match(/\A---\s*\n(.*?)\n---\s*\n?(.*)\z/m) or return [{}, raw]
    [YAML.safe_load(m[1], permitted_classes: [Date, Time]) || {}, m[2]]
  end

  # Small copy if there is one, the original otherwise.
  def thumb(root, img)
    return nil if img.to_s.empty?
    small = "/assets/home/thumbs/#{File.basename(img, '.*')}.webp"
    File.exist?(File.join(root, small)) ? small : "/assets/img/#{File.basename(img)}"
  end

  # ------------------------------------------------------------ people
  SELF_NAMES = ['Yun Suen Pai', 'Yun-Suen Pai', 'Pai Yun Suen']
  # Same person, spelled differently across the bibliography.
  ALIASES = {
    'Yap Hwa Jen' => 'Hwa Jen Yap', 'Hwa-Jen Yap' => 'Hwa Jen Yap',
    'Sin-Ye Phoon' => 'Sin Ye Phoon',
    'Minamizawa Kouta' => 'Kouta Minamizawa', '南澤孝太' => 'Kouta Minamizawa',
    'Peng Danyang' => 'Danyang Peng', '彭丹陽' => 'Danyang Peng',
    '脇坂崇平' => 'Sohei Wakisaka',
    'Kinga Skierś' => 'Kinga Skiers',
    'Benjamin Outram' => 'Benjamin I Outram',
    'Wang ZiYue' => 'Ziyue Wang',
    'Stevanus Kevin Santana' => 'Stevanus Kevin',
    'Singh Ramesh' => 'Ramesh Singh', 'S Ramesh' => 'Ramesh Singh',
    'Raja Ghazilla Raja Ariffin' => 'Raja Ariffin Raja Ghazilla',
    'Taha Zahari' => 'Zahari Taha'
  }
  def parse_authors(raw)
    return [] unless raw
    # One entry has two people glued together in the source.
    raw = raw.sub('Kaisa, Pfeiffer, Thies', 'Kaisa and Pfeiffer, Thies')
    toks = if raw.include?(' and ') then raw.split(/\s+and\s+/)
           elsif raw.count(',') == 1 then [raw]
           else raw.split(/,\s*/) end
    toks.map do |t|
      t = tidy(t)
      if t.include?(',')
        last, first = t.split(',', 2).map(&:strip)
        t = "#{first} #{last}"
      end
      SELF_NAMES.include?(t) ? 'Yun Suen Pai' : t
    end.reject(&:empty?)
  end

  # ------------------------------------------------------------ topics
  TOPICS = {
    'Virtual Reality'        => /virtual reality|virtual environment|virtual space|\bvr\b|vr\b|metaverse/i,
    'Augmented and Mixed Reality' => /augmented reality|mixed reality|cross reality|smart glasses|\bar\b|\bmr\b|\bxr\b/i,
    'Eye Gaze and Vision'    => /gaze|eye.track|foveat|field.of.view|360.degree|panoramic|blind spot|multiplex vision|omniview/i,
    'Haptics'                => /haptic|tactile|shape memory alloy|artificial muscle|force feedback|asmr|frisson/i,
    'Physiological Sensing'  => /physiolog|heart ?(rate|beat)|biosignal|bioresponsive|electromyo|\bemg\b|\beeg\b|\beog\b|\beda\b|biofeedback|brain/i,
    'Emotion and Empathy'    => /emotion|affective|empath|mood|frisson|anxiety/i,
    'Avatars'                => /avatar|embodiment|body ownership|virtual agent|virtual assistant|mixed reality agent/i,
    'Drones and Robots'      => /drone|robot|copter|cuddle-fish/i,
    'Food and Dining'        => /food|dining|bento|noodle|drink|tea\b|spice|dinnerware|tableware/i,
    'Assistive Technology'   => /assistive|accessib|dementia|autis|\basd\b|impair|\bkids\b|children|posture/i,
    'Human Augmentation'     => /human augmentation|amplif|superhuman|wearable|augmented human|proprioce|robotic avatar|teleop/i,
    'Movement and Navigation'=> /navigation|locomotion|orbit|arm.?swing|user mobility|peripersonal|training environment|ubiquitous training/i,
    'Radar and Gesture'      => /radar|gestur|hands-free|tongue|micro-motion/i,
    'Memory and Learning'    => /memory|recall|learning|education|preconceived|journal(ing|ist)/i,
    'Wellbeing'              => /well-?being|mindful|meditat|chakra|sleep|relax|self-regulation|self-efficacy|counselling|psychotherapy|mental/i,
    'Social and Collaborative' => /social|collaborat|remote|communicat|sharing|synchron|distance|family/i,
    'Manufacturing'          => /manufactur|machining|numerical control|factory|g-code|work cell|loop layout|ergonomic|voice-control/i
  }
  def topics_for(strong, weak)
    hits = TOPICS.select { |_, rx| strong =~ rx }.keys
    hits = TOPICS.select { |_, rx| weak =~ rx }.keys if hits.empty?
    hits
  end

  # ------------------------------------------------------------ venues
  # Real host cities per edition. Online editions keep the city they were
  # planned for but are grouped as online, not pinned.
  SERIES = [
    [/siggraph asia/i, 'SIGGRAPH Asia'], [/siggraph/i, 'SIGGRAPH'],
    [/interactive, mobile, wearable/i, 'IMWUT', :journal],
    [/hum.*comput.*interact\.$|acm on human-computer interaction/i, 'PACM HCI', :journal],
    [/pervasive and ubiquitous/i, 'UbiComp'],
    [/human factors in computing|\bchi\b|empathy-centric design/i, 'CHI'],
    [/user interface software/i, 'UIST'], [/spatial user interaction/i, 'SUI'],
    [/ismar/i, 'ISMAR'], [/virtual reality software/i, 'VRST'],
    [/ieee conference.*virtual reality/i, 'IEEE VR'],
    [/augmented humans/i, 'Augmented Humans'],
    [/human haptic sensing/i, 'EuroHaptics'], [/world haptics/i, 'World Haptics'],
    [/mobile human-computer interaction|human-computer interaction with mobile/i, 'MobileHCI'],
    [/ubiquitous multimedia/i, 'MUM'], [/eye tracking research/i, 'ETRA'],
    [/intelligent user interfaces/i, 'IUI'], [/ifip/i, 'INTERACT'],
    [/telexistence/i, 'ICAT-EGVE'],
    [/バーチャルリアリティ学会大会/, 'VRSJ Annual Conference'],
    [/conference on ergonomics/i, 'ICE and ICIE', :unknown],
    [/computational mathematics/i, 'ICCSCM']
  ]
  C = {
    'Denver, USA' => [39.74, -104.99], 'Honolulu, USA' => [21.31, -157.86],
    'Yokohama, Japan' => [35.44, 139.64], 'New Orleans, USA' => [29.95, -90.07],
    'Hamburg, Germany' => [53.55, 9.99], 'Tokyo, Japan' => [35.68, 139.76],
    'Bend, USA' => [44.06, -121.31], 'Anaheim, USA' => [33.84, -117.91],
    'Los Angeles, USA' => [34.05, -118.24], 'Vancouver, Canada' => [49.28, -123.12],
    'Brisbane, Australia' => [-27.47, 153.03], 'Daegu, South Korea' => [35.87, 128.60],
    'Sydney, Australia' => [-33.87, 151.21], 'Shanghai, China' => [31.23, 121.47],
    'Orlando, USA' => [28.54, -81.38], 'Singapore' => [1.35, 103.82],
    'Seattle area, USA' => [47.61, -122.20], 'Daejeon, South Korea' => [36.35, 127.38],
    'Barcelona, Spain' => [41.39, 2.17], 'Taipei, Taiwan' => [25.03, 121.57],
    'Toulouse, France' => [43.60, 1.44], 'Stuttgart, Germany' => [48.78, 9.18],
    'Warsaw, Poland' => [52.23, 21.01], 'Maui, USA' => [20.80, -156.33],
    'Bari, Italy' => [41.12, 16.87], 'Lille, France' => [50.63, 3.06],
    'Abu Dhabi, UAE' => [24.45, 54.38],
    # Only the country is known for these two.
    'Japan' => [36.6, 138.0], 'Malaysia' => [4.2, 102.0]
  }
  EDITIONS = {
    'CHI' => { 2017 => 'Denver, USA', 2020 => 'online:Honolulu', 2021 => 'online:Yokohama', 2022 => 'New Orleans, USA',
               2023 => 'Hamburg, Germany', 2024 => 'Honolulu, USA', 2025 => 'Yokohama, Japan' },
    'UIST' => { 2016 => 'Tokyo, Japan', 2022 => 'Bend, USA' }, 'SUI' => { 2016 => 'Tokyo, Japan' },
    'SIGGRAPH' => { 2016 => 'Anaheim, USA', 2017 => 'Los Angeles, USA', 2018 => 'Vancouver, Canada',
                    2019 => 'Los Angeles, USA', 2023 => 'Los Angeles, USA', 2025 => 'Vancouver, Canada' },
    'SIGGRAPH Asia' => { 2019 => 'Brisbane, Australia', 2020 => 'online:Daegu', 2021 => 'Tokyo, Japan', 2022 => 'Daegu, South Korea',
                         2023 => 'Sydney, Australia', 2024 => 'Tokyo, Japan' },
    'IEEE VR' => { 2020 => 'online:Atlanta', 2023 => 'Shanghai, China', 2024 => 'Orlando, USA' },
    'ISMAR' => { 2020 => 'online:Brazil', 2022 => 'Singapore', 2023 => 'Sydney, Australia', 2024 => 'Seattle area, USA', 2025 => 'Daejeon, South Korea' },
    'VRST' => { 2018 => 'Tokyo, Japan', 2019 => 'Sydney, Australia', 2020 => 'online:Ottawa' },
    'Augmented Humans' => { 2020 => 'online:Kaiserslautern', 2025 => 'Abu Dhabi, UAE' },
    'EuroHaptics' => { 2022 => 'Hamburg, Germany', 2024 => 'Lille, France' }, 'World Haptics' => { 2021 => 'online:Montreal' },
    'MobileHCI' => { 2018 => 'Barcelona, Spain', 2019 => 'Taipei, Taiwan', 2021 => 'Toulouse, France' },
    'MUM' => { 2017 => 'Stuttgart, Germany', 2020 => 'online:Essen' }, 'ETRA' => { 2018 => 'Warsaw, Poland' },
    'UbiComp' => { 2017 => 'Maui, USA', 2018 => 'Singapore' }, 'IUI' => { 2022 => 'online:Helsinki' },
    'INTERACT' => { 2021 => 'Bari, Italy' }, 'ICAT-EGVE' => { 2022 => 'Yokohama, Japan' },
    'VRSJ Annual Conference' => { 2018 => 'Japan' }, 'ICCSCM' => { 2014 => 'Malaysia' }
  }
  # Journal paper presented at a conference, per the ISMAR 2025 award in cv.yml.
  PRESENTED = { 'skiers2025portable' => ['ISMAR', 2025] }

  def place(key, venue, year, journal, type)
    return { kind: 'thesis', series: 'Thesis' } if venue.to_s.empty?
    return { kind: 'city', series: "ISMAR", city: EDITIONS['ISMAR'][2025] } if PRESENTED[key]
    _, series, mode = SERIES.find { |rx, *_| venue =~ rx }
    return { kind: 'journal', series: series || venue } if mode == :journal || (series.nil? && journal)
    return { kind: 'unknown', series: series || venue } if mode == :unknown || series.nil?
    where = EDITIONS.dig(series, year) or return { kind: 'unknown', series: series }
    return { kind: 'online', series: series, planned: where.split(':')[1] } if where.start_with?('online:')
    { kind: 'city', series: series, city: where }
  end

  def fields_of(body)
    key = body[/\A\s*([^,]+),/, 1].to_s.strip
    f = {}
    i = 0
    while (m = body.match(/(\w+)\s*=\s*/, i))
      if body[m.end(0)] == '{'
        depth = 1
        k = m.end(0) + 1
        while k < body.length && depth > 0
          depth += 1 if body[k] == '{'
          depth -= 1 if body[k] == '}'
          k += 1
        end
        f[m[1].downcase] = body[(m.end(0) + 1)...(k - 1)]
        i = k
      else
        k = body.index(',', m.end(0)) || body.length
        f[m[1].downcase] = body[m.end(0)...k]
        i = k
      end
    end
    [key, f]
  end

  def build(root)
    # ------------------------------------------------------------ projects
    projects = Dir[File.join(root, '_projects', '*.md')].sort.map do |path|
      fm, body = front_matter(path)
      next unless fm['category'] == 'work' # 34 to 38 are theme placeholders
      pdf  = body[%r{assets/pdf/([^'"]+)}, 1]
      text = body.gsub(/\{%.*?%\}/m, '').sub(/Paper link.*\z/m, '')
      paras = text.split(/\n\s*\n/).map { |x| no_dash(x.gsub(/\s+/, ' ').strip) }.reject(&:empty?)
      { slug: File.basename(path, '.md'), title: no_dash(fm['title'].to_s), desc: no_dash(fm['description'].to_s), img: thumb(root, fm['img']),
        order: fm['importance'].to_f, video: fm['youtubeId'].to_s, pdf: pdf, body: paras }
    end.compact.sort_by { |p| p[:order] }
    project_by_pdf = projects.each_with_index.map { |p, i| [p[:pdf], i] }.reverse.to_h

    # ------------------------------------------------------------ bibliography
    bib = File.read(File.join(root, '_bibliography', 'papers.bib'), encoding: 'UTF-8').sub(/\A---\s*---\s*/m, '')
    entries = []
    pos = 0
    while (m = bib.match(/^\s*@(\w+)\s*\{/, pos))
      depth = 1
      j = m.end(0)
      while j < bib.length && depth > 0
        depth += 1 if bib[j] == '{'
        depth -= 1 if bib[j] == '}'
        j += 1
      end
      entries << [m[1].downcase, bib[m.end(0)...(j - 1)], bib[m.begin(0)...j].strip]
      pos = j
    end

    pubs = entries.map do |type, body, raw|
      key, f = fields_of(body)
      venue   = tidy(f['booktitle'] || f['journal'])
      venue   = tidy(f['school']) if venue.nil? && f['school']
      year    = f['year'].to_i
      authors = parse_authors(f['author'])
      people  = authors.map { |a| ALIASES[a] || a }.reject { |a| a == 'others' || a == 'Yun Suen Pai' }.uniq
      title   = tidy(f['title'])
      pdf     = f['pdf'].to_s.strip
      proj    = project_by_pdf[pdf]
      pr      = proj ? projects[proj] : nil
      strong  = [title, f['keywords'], pr && pr[:title], pr && pr[:desc]].compact.join(' ')
      weak    = [f['abstract'], venue, pr && pr[:body].join(' ')].compact.join(' ')
      loc     = place(key, f['school'] ? nil : venue, year, f.key?('journal'), type)
      {
        key: key, title: title, year: year, venue: venue,
        authors: authors.map { |a| a == 'others' ? 'et al.' : a.match?(/[^\x00-\u024f]/) ? a : (a == 'Kinga Skierś' ? a : (ALIASES[a] || a)) },
        people: people, topics: topics_for(strong, weak),
        vol: [f['volume'] && "vol. #{f['volume']}", f['number'] && "no. #{tidy(f['number'])}", f['pages'] && "pp. #{tidy(f['pages'])}"].compact.join(', '),
        html: f['html'] || f['url'], pdf: pdf.empty? ? nil : pdf, img: thumb(root, f['preview']),
        abstract: tidy(f['abstract']), selected: f['selected'].to_s =~ /true/i ? true : false,
        project: proj, bib: no_dash(raw.gsub(/^\s*(preview|pdf|selected)\s*=\s*\{[^}]*\},?\s*\n/, ''))
      }.merge(loc)
    end
    pubs.each_with_index { |p, i| p[:i] = i }
    pubs = pubs.sort_by { |p| [-p[:year], p[:i]] }
    pubs.each_with_index { |p, i| p[:id] = i; p.delete(:i) }

    # ------------------------------------------------------------ news, cv, about
    news = Dir[File.join(root, '_news', '*.md')].sort.map do |path|
      fm, body = front_matter(path)
      html = no_dash(body.strip.gsub(/\s+/, ' ').gsub(':smile:', '😄').gsub('hhttps://', 'https://'))
      d = fm['date'].to_s[/\d{4}-\d{1,2}-\d{1,2}/].split('-').map(&:to_i)
      { date: format('%04d-%02d-%02d', *d), html: html }
    end.sort_by { |n| n[:date] }.reverse

    deep = lambda do |x|
      case x
      when String then no_dash(x.strip)
      when Array  then x.map(&deep)
      when Hash   then x.transform_values(&deep)
      else x end
    end
    cv = deep.call(YAML.load_file(File.join(root, '_data', 'cv.yml')))

    _, about = front_matter(File.join(root, '_pages', 'about.md'))
    paras = about.split(/\n\s*\n/).map(&:strip).reject(&:empty?)
    bio   = paras.reject { |x| x.include?("\n- ") || x.start_with?('- ') }.map { |x| no_dash(x.gsub(/\s+/, ' ')) }

    vision = paras.find { |x| x.include?("\n- ") }.to_s.split("\n- ").map { |x| no_dash(x.gsub(/\s+/, ' ').strip) }
    resume = front_matter(File.join(root, '_pages', 'cv.md')).first['cv_pdf']

    { vision: vision.first, verbs: vision.drop(1), resume: resume, cities: C, topics: TOPICS.keys, publications: pubs, projects: projects, news: news, cv: cv, bio: bio }
  end

  class Generator < Jekyll::Generator
    priority :highest

    def generate(site)
      data = JSON.parse(JSON.generate(HomeData.build(site.source)))
      site.data['home'] = data

      # The old project and news pages now live inside the homepage.
      real = data['projects'].map { |p| p['slug'] }
      redirect(site, 'projects') { |slug| real.include?(slug) ? "/#project-#{slug}" : '/#projects' }
      redirect(site, 'news')     { |_| '/#news' }
    end

    def redirect(site, name)
      site.collections[name].docs.each do |doc|
        doc.content = ''
        doc.data.merge!('layout' => 'redirect', 'sitemap' => false, 'redirect_to' => yield(doc.basename_without_ext))
      end
    end
  end

  # Written directly, so Liquid never tries to read the braces in the BibTeX.
  Jekyll::Hooks.register :site, :post_write do |site|
    out = site.in_dest_dir('assets', 'home', 'data.js')
    FileUtils.mkdir_p(File.dirname(out))
    File.write(out, "window.SITE_DATA = #{JSON.generate(site.data['home']).gsub('</', '<\\/')};\n")
  end
end
