const TERMS = [
  {
    id: "chunjie", section: "culture", category: "festivals",
    zh: "春节", pinyin: "Chūnjié", en: "Spring Festival", ar: "عيد الربيع",
    desc: {
      en: "The Spring Festival is the most important traditional festival in China, marking the start of the lunar new year.",
      zh: "春节是中国最重要的传统节日，标志着农历新年的开始。",
      ar: "عيد الربيع هو أهم عيد تقليدي في الصين، ويُعلن بداية السنة القمرية الجديدة."
    },
    related: ["hongbao", "nianyefan", "yuanxiaojie"]
  },
  {
    id: "zhongqiujie", section: "culture", category: "festivals",
    zh: "中秋节", pinyin: "Zhōngqiūjié", en: "Mid-Autumn Festival", ar: "عيد منتصف الخريف",
    desc: {
      en: "Families gather under the full moon to share mooncakes and celebrate reunion.",
      zh: "人们在满月下团聚，一起吃月饼，庆祝团圆。",
      ar: "تجتمع العائلات تحت البدر لتناول كعك القمر والاحتفال بلمّ الشمل."
    },
    related: ["chunjie", "chawenhua"]
  },
  {
    id: "duanwujie", section: "culture", category: "festivals",
    zh: "端午节", pinyin: "Duānwǔjié", en: "Dragon Boat Festival", ar: "عيد قوارب التنين",
    desc: {
      en: "Celebrated with dragon boat races and zongzi, sticky rice wrapped in bamboo leaves.",
      zh: "人们赛龙舟、吃粽子来庆祝这个节日。",
      ar: "يُحتفل به بسباقات قوارب التنين وأكل الزونغ زي، وهو أرز لزج ملفوف في أوراق الخيزران."
    },
    related: ["chunjie", "zhongqiujie"]
  },
  {
    id: "yuanxiaojie", section: "culture", category: "festivals",
    zh: "元宵节", pinyin: "Yuánxiāojié", en: "Lantern Festival", ar: "عيد الفوانيس",
    desc: {
      en: "The fifteenth day of the new year, when streets fill with lanterns and riddles.",
      zh: "正月十五，街上挂满灯笼，人们猜灯谜、吃元宵。",
      ar: "اليوم الخامس عشر من السنة الجديدة، حين تمتلئ الشوارع بالفوانيس والألغاز."
    },
    related: ["chunjie", "hongbao"]
  },
  {
    id: "hongbao", section: "culture", category: "traditions",
    zh: "红包", pinyin: "Hóngbāo", en: "Red Envelope", ar: "الظرف الأحمر",
    desc: {
      en: "A red envelope with money, given at holidays and weddings as a wish for good luck.",
      zh: "装着钱的红色信封，在节日和婚礼上送出，表示祝福和好运。",
      ar: "ظرف أحمر فيه نقود يُهدى في الأعياد والأفراح تمنيًا للحظ السعيد."
    },
    related: ["chunjie", "nianyefan"]
  },
  {
    id: "nianyefan", section: "culture", category: "traditions",
    zh: "年夜饭", pinyin: "Niányèfàn", en: "New Year's Eve Dinner", ar: "عشاء ليلة رأس السنة",
    desc: {
      en: "The family reunion dinner on the eve of the Spring Festival, often with dumplings and fish.",
      zh: "春节前夜的家庭团圆饭，常有饺子和鱼。",
      ar: "عشاء لمّ شمل العائلة ليلة عيد الربيع، وغالبًا ما يضم الزلابية والسمك."
    },
    related: ["chunjie", "hongbao"]
  },
  {
    id: "chawenhua", section: "culture", category: "traditions",
    zh: "茶文化", pinyin: "Chá wénhuà", en: "Tea Culture", ar: "ثقافة الشاي",
    desc: {
      en: "Tea has been grown and enjoyed in China for thousands of years, with its own etiquette and ceremonies.",
      zh: "中国人种茶、喝茶已有几千年历史，形成了独特的礼仪。",
      ar: "يُزرع الشاي ويُشرب في الصين منذ آلاف السنين، وله آداب وطقوس خاصة."
    },
    related: ["shufa", "dao"]
  },
  {
    id: "shufa", section: "culture", category: "art",
    zh: "书法", pinyin: "Shūfǎ", en: "Calligraphy", ar: "فن الخط",
    desc: {
      en: "The art of writing Chinese characters with brush and ink, valued as highly as painting.",
      zh: "用毛笔和墨书写汉字的艺术，与绘画同样受到重视。",
      ar: "فن كتابة الحروف الصينية بالفرشاة والحبر، ويحظى بتقدير يوازي الرسم."
    },
    related: ["jingju", "chawenhua"]
  },
  {
    id: "jingju", section: "culture", category: "art",
    zh: "京剧", pinyin: "Jīngjù", en: "Peking Opera", ar: "أوبرا بكين",
    desc: {
      en: "A stage art that mixes singing, acting, martial arts and painted faces.",
      zh: "集唱、念、做、打于一体的戏曲艺术，演员画着脸谱。",
      ar: "فن مسرحي يجمع الغناء والتمثيل والفنون القتالية والوجوه الملونة."
    },
    related: ["shufa"]
  },
  {
    id: "yinyang", section: "culture", category: "philosophy",
    zh: "阴阳", pinyin: "Yīnyáng", en: "Yin and Yang", ar: "الين واليانغ",
    desc: {
      en: "The idea that opposite forces, like dark and light, complete and balance each other.",
      zh: "对立的力量，如黑暗与光明，相互补充、相互平衡。",
      ar: "فكرة أن القوى المتضادة، كالظلام والنور، تُكمل بعضها وتحقق التوازن."
    },
    related: ["dao", "kongzi"]
  },
  {
    id: "dao", section: "culture", category: "philosophy",
    zh: "道", pinyin: "Dào", en: "The Way (Tao)", ar: "الطاو (الطريق)",
    desc: {
      en: "A core idea in Chinese thought: the natural way of the universe that people should follow.",
      zh: "中国思想的核心概念，指宇宙的自然规律。",
      ar: "فكرة محورية في الفكر الصيني: الطريق الطبيعي للكون الذي ينبغي أن يسير عليه الإنسان."
    },
    related: ["yinyang", "kongzi"]
  },
  {
    id: "kongzi", section: "culture", category: "philosophy",
    zh: "孔子", pinyin: "Kǒngzǐ", en: "Confucius", ar: "كونفوشيوس",
    desc: {
      en: "An ancient teacher whose ideas on family, respect and learning shaped Chinese society.",
      zh: "古代思想家和教育家，他关于家庭、礼仪和学习的思想影响了中国社会。",
      ar: "معلّم قديم شكّلت أفكاره عن الأسرة والاحترام والتعلّم المجتمعَ الصيني."
    },
    related: ["dao", "yinyang"]
  },
  {
    id: "changcheng", section: "culture", category: "history",
    zh: "长城", pinyin: "Chángchéng", en: "The Great Wall", ar: "سور الصين العظيم",
    desc: {
      en: "A chain of walls built over many centuries to protect China's northern borders.",
      zh: "历经许多世纪修建的城墙，用来保护中国北方边境。",
      ar: "سلسلة من الأسوار بُنيت على مدى قرون لحماية حدود الصين الشمالية."
    },
    related: ["sichouzhilu"]
  },
  {
    id: "sichouzhilu", section: "culture", category: "history",
    zh: "丝绸之路", pinyin: "Sīchóu zhī lù", en: "Silk Road", ar: "طريق الحرير",
    desc: {
      en: "Ancient trade routes that linked China with Central Asia, the Middle East and Europe.",
      zh: "连接中国与中亚、中东和欧洲的古代贸易路线。",
      ar: "طرق تجارية قديمة ربطت الصين بآسيا الوسطى والشرق الأوسط وأوروبا."
    },
    related: ["changcheng", "chawenhua"]
  },

  {
    id: "hezuo", section: "business", category: "business",
    zh: "合作", pinyin: "Hézuò", en: "Cooperation", ar: "التعاون",
    desc: {
      en: "Working together with another person or company toward a shared goal.",
      zh: "和别人或别的公司一起为共同目标努力。",
      ar: "العمل مع شخص أو شركة أخرى لتحقيق هدف مشترك."
    },
    example: { zh: "我们希望和贵公司合作。", pinyin: "Wǒmen xīwàng hé guì gōngsī hézuò.", en: "We hope to cooperate with your company.", ar: "نأمل أن نتعاون مع شركتكم." },
    related: ["gongsi", "hetong", "kehu"]
  },
  {
    id: "gongsi", section: "business", category: "business",
    zh: "公司", pinyin: "Gōngsī", en: "Company", ar: "شركة",
    desc: {
      en: "A business organization that sells products or services.",
      zh: "提供产品或服务的商业组织。",
      ar: "مؤسسة تجارية تبيع منتجات أو خدمات."
    },
    example: { zh: "我在一家科技公司工作。", pinyin: "Wǒ zài yì jiā kējì gōngsī gōngzuò.", en: "I work at a tech company.", ar: "أعمل في شركة تقنية." },
    related: ["hezuo", "zhichang", "tongshi"]
  },
  {
    id: "hetong", section: "business", category: "business",
    zh: "合同", pinyin: "Hétong", en: "Contract", ar: "عقد",
    desc: {
      en: "A written agreement between two sides that both must follow.",
      zh: "双方签订、必须遵守的书面协议。",
      ar: "اتفاق مكتوب بين طرفين يلتزم به كلاهما."
    },
    example: { zh: "请在合同上签字。", pinyin: "Qǐng zài hétong shàng qiānzì.", en: "Please sign the contract.", ar: "من فضلك وقّع على العقد." },
    related: ["hezuo", "kehu"]
  },
  {
    id: "kehu", section: "business", category: "business",
    zh: "客户", pinyin: "Kèhù", en: "Client", ar: "عميل",
    desc: {
      en: "A person or company that buys your products or services.",
      zh: "购买你产品或服务的人或公司。",
      ar: "شخص أو شركة تشتري منتجاتك أو خدماتك."
    },
    example: { zh: "今天下午我要见客户。", pinyin: "Jīntiān xiàwǔ wǒ yào jiàn kèhù.", en: "I'm meeting a client this afternoon.", ar: "سأقابل عميلًا بعد ظهر اليوم." },
    related: ["hetong", "pinpai"]
  },
  {
    id: "zhichang", section: "business", category: "office",
    zh: "职场", pinyin: "Zhíchǎng", en: "Workplace", ar: "مكان العمل",
    desc: {
      en: "The world of work and professional life.",
      zh: "工作的地方和职业生活。",
      ar: "عالم العمل والحياة المهنية."
    },
    example: { zh: "职场新人要多学习。", pinyin: "Zhíchǎng xīnrén yào duō xuéxí.", en: "Newcomers in the workplace should learn a lot.", ar: "على الموظفين الجدد أن يتعلموا كثيرًا." },
    related: ["tongshi", "huiyi"]
  },
  {
    id: "huiyi", section: "business", category: "office",
    zh: "会议", pinyin: "Huìyì", en: "Meeting", ar: "اجتماع",
    desc: {
      en: "A planned gathering of people to discuss work.",
      zh: "人们聚在一起讨论工作的活动。",
      ar: "لقاء مُخطط له لمناقشة العمل."
    },
    example: { zh: "会议九点开始。", pinyin: "Huìyì jiǔ diǎn kāishǐ.", en: "The meeting starts at nine.", ar: "يبدأ الاجتماع في التاسعة." },
    related: ["tongshi", "zhichang"]
  },
  {
    id: "tongshi", section: "business", category: "office",
    zh: "同事", pinyin: "Tóngshì", en: "Colleague", ar: "زميل",
    desc: {
      en: "A person who works with you in the same company.",
      zh: "和你在同一家公司工作的人。",
      ar: "شخص يعمل معك في نفس الشركة."
    },
    example: { zh: "他是我的同事。", pinyin: "Tā shì wǒ de tóngshì.", en: "He is my colleague.", ar: "هو زميلي في العمل." },
    related: ["zhichang", "huiyi"]
  },
  {
    id: "ruanjian", section: "business", category: "technology",
    zh: "软件", pinyin: "Ruǎnjiàn", en: "Software", ar: "برمجيات",
    desc: {
      en: "Programs and apps that run on computers and phones.",
      zh: "在电脑和手机上运行的程序和应用。",
      ar: "البرامج والتطبيقات التي تعمل على الحواسيب والهواتف."
    },
    example: { zh: "我们公司开发财务软件。", pinyin: "Wǒmen gōngsī kāifā cáiwù ruǎnjiàn.", en: "Our company develops accounting software.", ar: "شركتنا تطوّر برامج محاسبة." },
    related: ["shuju", "rengongzhineng"]
  },
  {
    id: "shuju", section: "business", category: "technology",
    zh: "数据", pinyin: "Shùjù", en: "Data", ar: "بيانات",
    desc: {
      en: "Facts and numbers collected to be stored and analyzed.",
      zh: "收集起来用于保存和分析的事实和数字。",
      ar: "حقائق وأرقام تُجمع لتُخزّن وتُحلَّل."
    },
    example: { zh: "请把数据发给我。", pinyin: "Qǐng bǎ shùjù fā gěi wǒ.", en: "Please send me the data.", ar: "من فضلك أرسل لي البيانات." },
    related: ["ruanjian", "rengongzhineng"]
  },
  {
    id: "rengongzhineng", section: "business", category: "technology",
    zh: "人工智能", pinyin: "Réngōng zhìnéng", en: "Artificial Intelligence", ar: "الذكاء الاصطناعي",
    desc: {
      en: "Computer systems that can learn, understand language and make decisions.",
      zh: "能够学习、理解语言和做决定的计算机系统。",
      ar: "أنظمة حاسوبية تستطيع التعلّم وفهم اللغة واتخاذ القرارات."
    },
    example: { zh: "人工智能正在改变职场。", pinyin: "Réngōng zhìnéng zhèngzài gǎibiàn zhíchǎng.", en: "AI is changing the workplace.", ar: "الذكاء الاصطناعي يغيّر بيئة العمل." },
    related: ["shuju", "ruanjian"]
  },
  {
    id: "touzi", section: "business", category: "finance",
    zh: "投资", pinyin: "Tóuzī", en: "Investment", ar: "استثمار",
    desc: {
      en: "Putting money into something in the hope of earning more later.",
      zh: "投入资金，希望以后获得更多回报。",
      ar: "وضع المال في مشروع أملًا في ربح أكبر لاحقًا."
    },
    example: { zh: "这个项目需要更多投资。", pinyin: "Zhège xiàngmù xūyào gèng duō tóuzī.", en: "This project needs more investment.", ar: "هذا المشروع يحتاج إلى استثمار أكبر." },
    related: ["lirun", "fapiao"]
  },
  {
    id: "lirun", section: "business", category: "finance",
    zh: "利润", pinyin: "Lìrùn", en: "Profit", ar: "ربح",
    desc: {
      en: "The money left after subtracting costs from income.",
      zh: "收入减去成本后剩下的钱。",
      ar: "المال المتبقي بعد طرح التكاليف من الإيرادات."
    },
    example: { zh: "今年的利润增加了。", pinyin: "Jīnnián de lìrùn zēngjiā le.", en: "This year's profit increased.", ar: "زادت أرباح هذا العام." },
    related: ["touzi", "fapiao"]
  },
  {
    id: "fapiao", section: "business", category: "finance",
    zh: "发票", pinyin: "Fāpiào", en: "Invoice", ar: "فاتورة",
    desc: {
      en: "An official document that shows what was sold and how much must be paid.",
      zh: "记录所售商品和应付金额的正式单据。",
      ar: "مستند رسمي يوضح ما تم بيعه والمبلغ المستحق."
    },
    example: { zh: "请给我开一张发票。", pinyin: "Qǐng gěi wǒ kāi yì zhāng fāpiào.", en: "Please issue me an invoice.", ar: "من فضلك أصدر لي فاتورة." },
    related: ["lirun", "hetong"]
  },
  {
    id: "shichangyingxiao", section: "business", category: "marketing",
    zh: "市场营销", pinyin: "Shìchǎng yíngxiāo", en: "Marketing", ar: "التسويق",
    desc: {
      en: "Promoting and selling products by understanding what customers need.",
      zh: "通过了解顾客需求来推广和销售产品。",
      ar: "الترويج للمنتجات وبيعها من خلال فهم احتياجات العملاء."
    },
    example: { zh: "她在市场营销部工作。", pinyin: "Tā zài shìchǎng yíngxiāo bù gōngzuò.", en: "She works in the marketing department.", ar: "هي تعمل في قسم التسويق." },
    related: ["pinpai", "kehu"]
  },
  {
    id: "pinpai", section: "business", category: "marketing",
    zh: "品牌", pinyin: "Pǐnpái", en: "Brand", ar: "علامة تجارية",
    desc: {
      en: "The name, look and reputation that make a product recognizable.",
      zh: "让产品被认出的名字、形象和声誉。",
      ar: "الاسم والشكل والسمعة التي تجعل المنتج معروفًا."
    },
    example: { zh: "这是一个很有名的品牌。", pinyin: "Zhè shì yí gè hěn yǒumíng de pǐnpái.", en: "This is a very famous brand.", ar: "هذه علامة تجارية مشهورة جدًا." },
    related: ["shichangyingxiao", "kehu"]
  }
];

const CATEGORIES = {
  culture: ["traditions", "festivals", "philosophy", "art", "history"],
  business: ["business", "technology", "office", "finance", "marketing"]
};
