"use strict";

/* 橙子工具箱（图片工具 + 工具箱规划 + 站长中心）- 纯前端
   图片处理核心逻辑保持不变；站长清单与设置仅存本机 localStorage。
   图片只在本机浏览器内存中处理，不上传任何服务器。 */

(function () {
  var MAX_FILE_BYTES = 30 * 1024 * 1024; // 单张建议上限 30 MB

  var els = {
    dropZone: document.getElementById("dropZone"),
    fileInput: document.getElementById("fileInput"),
    fileSummary: document.getElementById("fileSummary"),
    presetGrid: document.getElementById("presetGrid"),
    customSize: document.getElementById("customSize"),
    customW: document.getElementById("customW"),
    customH: document.getElementById("customH"),
    formatSelect: document.getElementById("formatSelect"),
    formatHint: document.getElementById("formatHint"),
    qualityRange: document.getElementById("qualityRange"),
    qualityOut: document.getElementById("qualityOut"),
    watermarkText: document.getElementById("watermarkText"),
    watermarkPos: document.getElementById("watermarkPos"),
    watermarkOpacity: document.getElementById("watermarkOpacity"),
    opacityOut: document.getElementById("opacityOut"),
    processAllBtn: document.getElementById("processAllBtn"),
    downloadAllBtn: document.getElementById("downloadAllBtn"),
    clearBtn: document.getElementById("clearBtn"),
    statusMsg: document.getElementById("statusMsg"),
    emptyState: document.getElementById("emptyState"),
    fileList: document.getElementById("fileList"),
    langSelect: document.getElementById("langSelect"),
    scenarioGrid: document.getElementById("scenarioGrid"),
    scenarioHint: document.getElementById("scenarioHint"),
    stepDot1: document.getElementById("stepDot1"),
    stepDot2: document.getElementById("stepDot2"),
    stepDot3: document.getElementById("stepDot3"),
    addPanel: document.getElementById("addPanel"),
    settingsPanel: document.getElementById("settingsPanel"),
    processPanel: document.getElementById("processPanel"),
    revealSettingsBtn: document.getElementById("revealSettingsBtn"),
    advancedOptions: document.getElementById("advancedOptions"),
    qualityDesc: document.getElementById("qualityDesc"),
    undoBar: document.getElementById("undoBar"),
    undoRemoveBtn: document.getElementById("undoRemoveBtn"),
    mobileActionBar: document.getElementById("mobileActionBar"),
    mobileProcessBtn: document.getElementById("mobileProcessBtn"),
    mobileDownloadBtn: document.getElementById("mobileDownloadBtn"),
    successSupport: document.getElementById("successSupport"),
    successSponsorLink: document.getElementById("successSponsorLink"),
    pricingProBtn: document.getElementById("pricingProBtn"),
    sponsorBtn: document.getElementById("sponsorBtn"),
    proBtn: document.getElementById("proBtn"),
    footerSupport: document.getElementById("footerSupport"),
    footerSponsorLink: document.getElementById("footerSponsorLink"),
    footerProWrap: document.getElementById("footerProWrap"),
    footerProLink: document.getElementById("footerProLink"),
    fitFieldset: document.getElementById("fitFieldset"),
    fitGrid: document.getElementById("fitGrid"),
    bgColorRow: document.getElementById("bgColorRow"),
    bgColor: document.getElementById("bgColor"),
    rotateAllBtn: document.getElementById("rotateAllBtn"),
    flipAllBtn: document.getElementById("flipAllBtn"),
    targetKB: document.getElementById("targetKB"),
    downloadPdfBtn: document.getElementById("downloadPdfBtn")
  };

  /*I18N_START*/
  var I18N = {
  "zh-CN": {
    metaTitle:"橙子工具箱 - 图片压缩、裁剪、格式转换（不上传）", metaDesc:"橙子工具箱：纯前端中文小工具集合，第一个工具是图片工具，支持图片压缩、JPG/PNG/WebP 格式转换、小红书3:4与抖音9:16尺寸适配、文字水印。图片仅在本机浏览器处理，不上传服务器，免费使用。",
    langLabel:"语言", brandAria:"橙子工具箱首页", brandSub:"Orange Toolbox · 图片工具", sponsor:"☕ 支持作者", pro:"升级 Pro",
    tabImage:"🖼️ 图片工具", tabRoadmap:"🧭 工具箱规划", tabOwner:"🍊 站长中心",
    heroTitle:"你想做什么？", heroSub:"这是橙子工具箱的第一个工具——图片工具。先点下面最接近你需求的卡片，尺寸和清晰度我帮你选好，你只要选图片、点处理、下载。<strong>图片不会上传</strong>，全部在你自己的浏览器里处理。",
    pointPrivate:"🔒 不上传服务器", pointMobile:"📱 手机也能用", pointFree:"🆓 免费、无需注册",
    scenarioTitle:"先选一个用途（不用懂参数）",
    scXhsT:"发小红书", scXhsD:"自动裁成 3:4 竖图，封面不缺边",
    scDouyinT:"发抖音", scDouyinD:"自动裁成 9:16 竖屏，适合封面",
    scCompressT:"图片太大，压缩一下", scCompressD:"尺寸不变，把文件变小方便上传",
    scAvatarT:"换头像", scAvatarD:"自动裁成正方形 1:1",
    scWatermarkT:"加水印防搬运", scWatermarkD:"给图片加上你的账号名",
    scCustomT:"自己调整", scCustomD:"我懂一点，想自己选尺寸和格式",
    scenarioDefault:"还没选也没关系：直接在下面添加图片，用默认设置也能处理。",
    scenarioHintXhs:"✅ 已帮你选好：小红书 3:4 竖图（1242×1656）、JPG、均衡清晰度。", scenarioHintDouyin:"✅ 已帮你选好：抖音 9:16 竖屏（1080×1920）、JPG、均衡清晰度。",
    scenarioHintCompress:"✅ 已帮你选好：尺寸不变、JPG、体积优先的清晰度，文件会明显变小。", scenarioHintAvatar:"✅ 已帮你选好：正方形头像 1:1（800×800）、JPG、清晰优先。",
    scenarioHintWatermark:"✅ 已帮你选好：原图尺寸。下一步在高级选项里填上你的账号名，位置和透明度也能改。", scenarioHintCustom:"🎛️ 好，设置都展开了，尺寸、格式、清晰度、水印随你调。",
    nextAdd:"下一步：点下面选图片。", nextProcess:"下一步：点大按钮「开始处理」。",
    step1Dot:"<span>1</span>选图片", step2Dot:"<span>2</span>选用途 / 调整", step3Dot:"<span>3</span>处理并下载",
    step1Title:"<span class='step'>1</span> 添加图片", dropAria:"点击选择图片，或把图片拖到这里",
    dropMain:"把图片拖到这里，或 <span class='drop-link'>点击选择</span>", dropHint:"支持多张 · JPG / PNG / WebP / GIF 等浏览器可打开的图片 · 单张建议不超过 30 MB",
    fileNone:"还没有添加图片。", fileSummary:"共 {n} 张图片，原始总大小 {size}。", revealSettings:"想先看看设置（可选）",
    step2Title:"<span class='step'>2</span> 选用途 / 调整（已帮你选好，可改）", presetLegend:"尺寸适配（居中裁剪填满，不拉伸变形）",
    presetOriginalT:"原图尺寸", presetOriginalD:"只压缩 / 转格式", presetXhsT:"小红书 3:4", presetDouyinT:"抖音 / 竖屏 9:16",
    presetLandscapeT:"横屏 16:9", presetAvatarT:"头像 1:1", presetCustomT:"自定义", presetCustomD:"自己填宽高",
    presetHint:"提示：选了固定尺寸时，图片会按比例居中裁剪后填满画布；重要内容请尽量放在画面中央。",
    customW:"宽度（像素）", customH:"高度（像素）",
    advancedSummary:"高级选项：格式、清晰度、水印（一般不用改）", formatLabel:"输出格式（选哪种？看说明）",
    formatJpg:"JPG —— 适合照片，文件小（推荐）", formatPng:"PNG —— 适合截图、文字图、透明背景图", formatWebp:"WebP —— 体积最小，有些软件打不开",
    formatHintJpg:"JPG 适合照片，文件小、哪里都能打开，拿不准选它就对了。",
    formatHintPng:"PNG 最清楚、能保留透明背景，但文件比较大；清晰度滑杆对它不起作用。截图和文字图选它。",
    formatHintWebp:"WebP 文件最小，适合发到网上；但有些旧软件打不开，拿不准就选 JPG。",
    formatHintWebpUnsupported:"⚠️ 你现在的浏览器做不了 WebP，处理时会自动改成 JPG，不用担心；想用 WebP 就换新版浏览器再试。",
    qualityLabel:"清晰度", tierClear:"清晰优先", tierBalanced:"均衡（推荐）", tierSmall:"体积最小",
    qualityDescClear:"清晰优先：画质最好，文件会大一些。", qualityDescBalanced:"均衡：画质和文件大小都兼顾，大多数情况选这个。", qualityDescSmall:"体积最小：文件最小，但放大看可能有点模糊。",
    watermarkLegend:"文字水印（可选，留空则不加）", watermarkLabel:"水印文字", watermarkPlaceholder:"例如：@你的账号名",
    watermarkPosLabel:"水印位置", posBR:"右下角", posBL:"左下角", posTR:"右上角", posTL:"左上角", posCenter:"正中间", opacityLabel:"水印透明度",
    step3Title:"<span class='step'>3</span> 处理并下载", processBtn:"▶ 开始处理", processBtnN:"▶ 开始处理（{n} 张）",
    downloadBtn:"⬇ 下载全部", downloadBtnN:"⬇ 下载全部（{n} 张）", rebatch:"再来一批（清空重选）",
    downloadHint:"说明：多张处理好后点「下载全部」，第一次会免费体验 ZIP 打包、把多张装进一个 ZIP 文件下载；之后 ZIP 打包是 Pro 功能（即将推出），会改回逐张免费下载，如被浏览器拦截请允许本站下载多个文件，或逐张下载。打包在本机浏览器完成，不上传。只处理好 1 张时直接下载这张，不消耗体验。",
    emptyState:"👆 还没有图片。先回到第 1 步，点一下选几张图片，这里就会显示处理前后的大小对比。",
    undoText:"已移除一张图片。", undoBtn:"恢复这张",
    faqTitle:"常见问题",
    faq1Q:"我的图片会被上传吗？", faq1A:"不会。本工具是纯前端网页，图片只在你自己的浏览器内存中处理，关掉页面即消失。断网后已打开的页面也能继续处理。",
    faq2Q:"小红书、抖音图片应该选什么尺寸？", faq2A:"小红书图文常用 3:4 竖图（1242×1656）；抖音封面/竖屏常用 9:16（1080×1920）；横屏视频封面常用 16:9（1920×1080）；头像常用 1:1（800×800）。平台规则可能调整，请以平台最新提示为准。",
    faq3Q:"为什么处理后文件反而变大了？", faq3A:"常见原因：原图已经压缩得很好、把 JPG 转成了 PNG、或把小图放大到了大尺寸。遇到这种情况，降低清晰度或改用 JPG/WebP 再试。",
    faq4Q:"为什么选了 WebP 却提示不支持？", faq4A:"少数旧版浏览器不支持导出 WebP。工具会提示并自动改用 JPG 导出，换用新版 Chrome / Edge / Safari 通常即可。",
    roadmapTitle:"工具箱规划", roadmapSub:"橙子工具箱专找大家用电脑时的小痛点，一个一个做成灵活的小工具。已能用的标「已上线」，优先做的标「下一批」，其余标「规划中」；先验证痛点再开发，不拿假按钮糊弄人。",
    toolImageT:"图片工具 <span class='badge badge-live'>已上线</span>", toolImageD:"压缩、裁剪适配小红书 3:4 / 抖音 9:16、JPG/PNG/WebP 转换、文字水印、批量处理。图片不上传。", toolImageBtn:"去使用图片工具",
    toolPdfT:"图片转 PDF / PDF 合并拆分 <span class='badge badge-next'>下一批</span>", toolPdfD:"报名、报销、交作业要把照片和文件拼成一个 PDF，现有网站要上传还收费。",
    toolQrT:"二维码生成与识别 <span class='badge badge-next'>下一批</span>", toolQrD:"做海报、加好友、美化收款码时，找不到顺手的工具。",
    toolMoneyT:"金额大写 + 发票税额计算 <span class='badge badge-next'>下一批</span>", toolMoneyD:"写合同、报销时，金额大写总容易写错。",
    toolTextT:"文字小工具 <span class='badge badge-next'>下一批</span>", toolTextD:"名单去重、字数统计、简繁转换、大小写和格式清理，天天都会遇到。",
    toolIdT:"证件照尺寸与底色 <span class='badge'>规划中</span>", toolIdD:"报名考试时照片尺寸或底色不对，总是被退回。",
    toolCsvT:"表格 CSV 去重合并 <span class='badge'>规划中</span>", toolCsvD:"运营和电商整理名单、订单时，重复数据删不干净。", toolRenameT:"批量文件改名 <span class='badge'>规划中</span>", toolRenameD:"照片和素材命名混乱，找起来费劲（受浏览器下载方式限制，会如实说明）。", toolPasswordT:"强密码生成 + 强度检查 <span class='badge'>规划中</span>", toolPasswordD:"注册账号总想不出安全密码；本地生成、不上传才放心。", toolConvertT:"单位 / 时区 / 时间戳换算 <span class='badge'>规划中</span>", toolConvertD:"跨国沟通和开发时，换算总要到处查。", toolStitchT:"截图美化 / 长图拼接 <span class='badge'>规划中</span>", toolStitchD:"发教程、拼聊天记录分享时，一张张发太麻烦。",
    roadmapNote:"想先用上哪个工具？发布后可以在 GitHub 仓库的 Issues 里留言，需求多、呼声高的先做。",
    footerMain:"<strong>橙子工具箱</strong> · 图片仅在本机浏览器处理，不上传服务器，不收集你的图片。",
    footerSub:"免费使用。处理结果请自行检查后再发布；平台尺寸规则以各平台最新说明为准。",
    footerBefore:"如果这个工具帮到了你，欢迎", footerSponsor:"支持作者", footerOr:"或", footerPro:"了解 Pro 版",
    successSupportText:"🎉 处理好了！这个工具免费且不上传图片。如果帮到了你，欢迎请作者喝杯奶茶，支持工具箱继续做下去。", successSupportLink:"☕ 支持作者", pricingTitle:"免费版 vs Pro 版", pricingSub:"核心功能免费全开，先用得顺手；Pro 是给高频用户的便利升级，正在路上。", freeTitle:"免费版", freePrice:"¥0 · 永久免费", free1:"✅ 图片压缩、裁剪适配（小红书/抖音/头像）", free2:"✅ JPG / PNG / WebP 格式转换", free3:"✅ 文字水印", free4:"✅ 批量处理、逐张下载", free5:"✅ 不上传、无需注册、五种语言", proTitle:"Pro 版", proPrice:"测试价 ¥9.9/月 · ¥69/年", pro1:"⭐ ZIP 打包下载（可免费体验一次，Pro 即将推出）", pro2:"⭐ 更多平台模板（即将推出）", pro3:"⭐ Logo / 图片水印（即将推出）", pro4:"⭐ 批量目标大小压缩，多张一起压到指定 KB（即将推出）", pro5:"⭐ 常用预设保存（即将推出）", proComing:"Pro 即将推出，敬请期待", proBtnGo:"开通 Pro（测试价 ¥9.9/月）", pricingNote:"ZIP 打包现在可免费体验一次，体验后仍可逐张免费下载。Pro 还在开发验证中，现在点不会收费。想第一时间用上，可先支持作者或在 GitHub 留言告诉我们你最想要哪个功能。",
    statusSkipped:"已跳过：{list}", notImage:"{name}（不是图片）",
    statusAdded:"✅ 已添加 {n} 张图片。下一步：确认下面的用途没选错，然后点大按钮「开始处理」。",
    statusClear:"已清空。下一步：选下一批图片，设置还保留着上次的。",
    statusCustomInvalid:"宽高填得不对：请填 1 到 10000 之间的数字，再点处理。",
    statusWebpFallback:"你的浏览器做不了 WebP，已自动改成 JPG，图片照常能用。",
    statusActualFormat:"浏览器实际导出了 {ext} 格式（与所选不同），文件名已按实际格式命名。",
    statusProcessingAll:"正在处理 {n} 张图片，稍等一下…",
    statusAllDone:"🎉 全部处理好了（{n} 张）！下一步：点「下载全部」，或逐张点下载。",
    statusPartial:"处理完了：成功 {ok} / {n} 张。没成功的那几张下面写了怎么办，改完再点重新处理。",
    statusDownloading:"正在一张张下载 {n} 张图片…如果浏览器拦住了，请点「允许下载多个文件」，或逐张点下载。",
    statusZipDownloading:"🎁 正在把 {n} 张打包成一个 ZIP 下载（免费体验这一次）…打包在本机完成，不上传。",
    statusZipTrialUsed:"⭐ ZIP 打包是 Pro 功能（即将推出），你的免费体验已经用过了。这次先逐张免费下载 {n} 张；如果浏览器拦住了，请点「允许下载多个文件」，或逐张点下载。",
    statusZipFailed:"ZIP 打包没成功（这次不消耗免费体验），已改成逐张免费下载 {n} 张。如果浏览器拦住了，请允许本站下载多个文件，或逐张点下载。",
    errUnreadable:"这张图片打不开，可能是格式太特殊。下一步：换一张 JPG 或 PNG 再试。",
    errTooBig:"这张图太大了（超过 30 MB），处理会很慢。下一步：先选小一点的图，或耐心等它处理完。",
    errExport:"这张没处理成功。下一步：换一种格式（比如 JPG）再点「重新处理」。",
    errProcess:"这张没处理成功。下一步：选小一点的尺寸，或换一张图再试。",
    fileOriginal:"原图：{dim} · {size}", fileReading:"读取中…",
    resultCompare:"处理前 {before} → 处理后 {after}（{w} × {h}）· ",
    savePct:"节省 {pct}%", growPct:"反而大了 {pct}%（把清晰度调低一点，或换 JPG 再试）", sameSize:"大小基本不变",
    btnProcessOne:"处理这张", btnReprocess:"重新处理", btnProcessing:"处理中，稍等…", btnDownload:"⬇ 下载", btnRemove:"移除",
    previewAlt:"{name} 预览",
    pasteHint:"也可以直接粘贴：截图后按 Ctrl+V（Mac 按 ⌘V）就能添加；手机上长按输入框选「粘贴」也可以试试。",
    exifNote:"🔒 隐私：处理时会重新绘制图片，照片里的拍摄地点、设备等 EXIF 信息不会带到新图里。",
    fitLegend:"放不下时怎么办？（适配方式）",
    fitCropT:"裁剪填满",
    fitCropD:"画面铺满，边缘可能被裁掉",
    fitPadT:"留白填充",
    fitPadD:"整张图保留，空处填纯色",
    fitBlurT:"模糊背景",
    fitBlurD:"整张图保留，空处用模糊的原图填",
    bgColorLabel:"留白颜色",
    fitHint:"怕裁掉人头和文字就选「留白填充」或「模糊背景」；想要画面铺满选「裁剪填满」。",
    transformLegend:"方向不对？旋转 / 翻转",
    rotateAll:"↻ 全部旋转 90°",
    flipAll:"⇋ 全部水平翻转",
    transformHint:"也可以在下面每张图片旁单独旋转/翻转，处理时生效；改完记得重新点「开始处理」。",
    btnRotate:"↻ 旋转",
    btnFlip:"⇋ 翻转",
    stateRotated:"已旋转 {deg}°",
    stateFlipped:"已水平翻转",
    targetLegend:"压到指定大小（报名、传附件常用）",
    targetLabel:"目标大小（KB，填 0 或留空 = 不限制）",
    targetPlaceholder:"例如 200",
    targetOff:"不限制",
    targetHint:"填了目标后，单张处理会自动调整清晰度，尽量压到目标以内；实在压不到会如实告诉你最小能到多少。建议配合 JPG 使用。",
    targetProNote:"多张一起按目标大小批量处理是 Pro 规划功能（即将推出）；现在逐张点「处理这张」同样能用，免费。",
    targetMet:"✅ 已压到 {size}，在目标 {kb} KB 以内。",
    targetMiss:"⚠️ 最小只能压到 {size}，达不到 {kb} KB。可以选小一点的尺寸、改用 JPG，再处理一次。",
    targetBatchNote:"ℹ️ 这次是批量处理，目标大小没有生效（批量目标大小是 Pro 规划功能）。逐张点「处理这张」即可免费按目标大小压缩。",
    compareBefore:"处理前",
    compareAfter:"处理后",
    compareHint:"拖动滑杆对比处理前后",
    free6:"✅ 粘贴添加、旋转翻转、留白/模糊填充、单张压到指定 KB、处理前后对比",
    faq5Q:"报名要求照片 200KB 以内，怎么办？",
    faq5A:"在第 2 步「压到指定大小」填 200，格式选 JPG，点「处理这张」，工具会自动调整清晰度压到 200KB 以内；如果原图太大压不到，会告诉你最小能压到多少，这时可以再选一个小一点的尺寸重试。"
  },
  "zh-TW": {
    metaTitle:"橙子工具箱 - 圖片壓縮、裁剪、格式轉換（不上傳）", metaDesc:"橙子工具箱：純前端小工具集合，第一個工具是圖片工具，支援圖片壓縮、JPG/PNG/WebP 格式轉換、小紅書 3:4 與抖音 9:16 尺寸適配、文字浮水印。圖片只在你的瀏覽器處理，不上傳伺服器，免費使用。",
    langLabel:"語言", brandAria:"橙子工具箱首頁", brandSub:"Orange Toolbox · 圖片工具", sponsor:"☕ 支持作者", pro:"升級 Pro",
    tabImage:"🖼️ 圖片工具", tabRoadmap:"🧭 工具箱規劃", tabOwner:"🍊 站長中心",
    heroTitle:"你想做什麼？", heroSub:"這是橙子工具箱的第一個工具——圖片工具。先點下面最接近你需求的卡片，尺寸和清晰度我幫你選好，你只要選圖片、點處理、下載。<strong>圖片不會上傳</strong>，全部在你自己的瀏覽器裡處理。",
    pointPrivate:"🔒 不上傳伺服器", pointMobile:"📱 手機也能用", pointFree:"🆓 免費、免註冊",
    scenarioTitle:"先選一個用途（不用懂參數）",
    scXhsT:"發小紅書", scXhsD:"自動裁成 3:4 直圖，封面不缺邊",
    scDouyinT:"發抖音", scDouyinD:"自動裁成 9:16 直式，適合封面",
    scCompressT:"圖片太大，壓縮一下", scCompressD:"尺寸不變，把檔案變小方便上傳",
    scAvatarT:"換頭像", scAvatarD:"自動裁成正方形 1:1",
    scWatermarkT:"加浮水印防搬運", scWatermarkD:"給圖片加上你的帳號名",
    scCustomT:"自己調整", scCustomD:"我懂一點，想自己選尺寸和格式",
    scenarioDefault:"還沒選也沒關係：直接在下面加入圖片，用預設設定也能處理。",
    scenarioHintXhs:"✅ 已幫你選好：小紅書 3:4 直圖（1242×1656）、JPG、均衡清晰度。", scenarioHintDouyin:"✅ 已幫你選好：抖音 9:16 直式（1080×1920）、JPG、均衡清晰度。",
    scenarioHintCompress:"✅ 已幫你選好：尺寸不變、JPG、體積優先的清晰度，檔案會明顯變小。", scenarioHintAvatar:"✅ 已幫你選好：正方形頭像 1:1（800×800）、JPG、清晰優先。",
    scenarioHintWatermark:"✅ 已幫你選好：原圖尺寸。下一步在進階選項裡填上你的帳號名，位置和透明度也能改。", scenarioHintCustom:"🎛️ 好，設定都展開了，尺寸、格式、清晰度、浮水印隨你調。",
    nextAdd:"下一步：點下面選圖片。", nextProcess:"下一步：點大按鈕「開始處理」。",
    step1Dot:"<span>1</span>選圖片", step2Dot:"<span>2</span>選用途 / 調整", step3Dot:"<span>3</span>處理並下載",
    step1Title:"<span class='step'>1</span> 加入圖片", dropAria:"點擊選擇圖片，或把圖片拖到這裡",
    dropMain:"把圖片拖到這裡，或 <span class='drop-link'>點擊選擇</span>", dropHint:"支援多張 · JPG / PNG / WebP / GIF 等瀏覽器可開啟的圖片 · 單張建議不超過 30 MB",
    fileNone:"還沒有加入圖片。", fileSummary:"共 {n} 張圖片，原始總大小 {size}。", revealSettings:"想先看看設定（可選）",
    step2Title:"<span class='step'>2</span> 選用途 / 調整（已幫你選好，可改）", presetLegend:"尺寸適配（置中裁剪填滿，不拉伸變形）",
    presetOriginalT:"原圖尺寸", presetOriginalD:"只壓縮 / 轉格式", presetXhsT:"小紅書 3:4", presetDouyinT:"抖音 / 直式 9:16",
    presetLandscapeT:"橫式 16:9", presetAvatarT:"頭像 1:1", presetCustomT:"自訂", presetCustomD:"自己填寬高",
    presetHint:"提示：選了固定尺寸時，圖片會按比例置中裁剪後填滿畫布；重要內容請盡量放在畫面中央。",
    customW:"寬度（像素）", customH:"高度（像素）",
    advancedSummary:"進階選項：格式、清晰度、浮水印（一般不用改）", formatLabel:"輸出格式（選哪種？看說明）",
    formatJpg:"JPG —— 適合照片，檔案小（推薦）", formatPng:"PNG —— 適合截圖、文字圖、透明背景圖", formatWebp:"WebP —— 體積最小，有些軟體打不開",
    formatHintJpg:"JPG 適合照片，檔案小、哪裡都能開啟，拿不準選它就對了。",
    formatHintPng:"PNG 最清楚、能保留透明背景，但檔案比較大；清晰度滑桿對它不起作用。截圖和文字圖選它。",
    formatHintWebp:"WebP 檔案最小，適合發到網上；但有些舊軟體打不開，拿不準就選 JPG。",
    formatHintWebpUnsupported:"⚠️ 你現在的瀏覽器做不了 WebP，處理時會自動改成 JPG，不用擔心；想用 WebP 就換新版瀏覽器再試。",
    qualityLabel:"清晰度", tierClear:"清晰優先", tierBalanced:"均衡（推薦）", tierSmall:"體積最小",
    qualityDescClear:"清晰優先：畫質最好，檔案會大一些。", qualityDescBalanced:"均衡：畫質和檔案大小都兼顧，大多數情況選這個。", qualityDescSmall:"體積最小：檔案最小，但放大看可能有點模糊。",
    watermarkLegend:"文字浮水印（可選，留空則不加）", watermarkLabel:"浮水印文字", watermarkPlaceholder:"例如：@你的帳號名",
    watermarkPosLabel:"浮水印位置", posBR:"右下角", posBL:"左下角", posTR:"右上角", posTL:"左上角", posCenter:"正中間", opacityLabel:"浮水印透明度",
    step3Title:"<span class='step'>3</span> 處理並下載", processBtn:"▶ 開始處理", processBtnN:"▶ 開始處理（{n} 張）",
    downloadBtn:"⬇ 下載全部", downloadBtnN:"⬇ 下載全部（{n} 張）", rebatch:"再來一批（清空重選）",
    downloadHint:"說明：多張處理好後點「下載全部」，第一次會免費體驗 ZIP 打包、把多張裝進一個 ZIP 檔案下載；之後 ZIP 打包是 Pro 功能（即將推出），會改回逐張免費下載，如被瀏覽器攔截請允許本站下載多個檔案，或逐張下載。打包在本機瀏覽器完成，不上傳。只處理好 1 張時直接下載這張，不消耗體驗。",
    emptyState:"👆 還沒有圖片。先回到第 1 步，點一下選幾張圖片，這裡就會顯示處理前後的大小對比。",
    undoText:"已移除一張圖片。", undoBtn:"恢復這張",
    faqTitle:"常見問題",
    faq1Q:"我的圖片會被上傳嗎？", faq1A:"不會。本工具是純前端網頁，圖片只在你自己的瀏覽器記憶體中處理，關掉頁面即消失。斷網後已開啟的頁面也能繼續處理。",
    faq2Q:"小紅書、抖音圖片應該選什麼尺寸？", faq2A:"小紅書圖文常用 3:4 直圖（1242×1656）；抖音封面/直式常用 9:16（1080×1920）；橫式影片封面常用 16:9（1920×1080）；頭像常用 1:1（800×800）。平台規則可能調整，請以平台最新提示為準。",
    faq3Q:"為什麼處理後檔案反而變大了？", faq3A:"常見原因：原圖已經壓縮得很好、把 JPG 轉成了 PNG、或把小圖放大到了大尺寸。遇到這種情況，降低清晰度或改用 JPG/WebP 再試。",
    faq4Q:"為什麼選了 WebP 卻提示不支援？", faq4A:"少數舊版瀏覽器不支援匯出 WebP。工具會提示並自動改用 JPG 匯出，換用新版 Chrome / Edge / Safari 通常即可。",
    roadmapTitle:"工具箱規劃", roadmapSub:"橙子工具箱專找大家用電腦時的小痛點，一個一個做成靈活的小工具。已能用的標「已上線」，優先做的標「下一批」，其餘標「規劃中」；先驗證痛點再開發，不拿假按鈕糊弄人。",
    toolImageT:"圖片工具 <span class='badge badge-live'>已上線</span>", toolImageD:"壓縮、裁剪適配小紅書 3:4 / 抖音 9:16、JPG/PNG/WebP 轉換、文字浮水印、批次處理。圖片不上傳。", toolImageBtn:"去使用圖片工具",
    toolPdfT:"圖片轉 PDF / PDF 合併拆分 <span class='badge badge-next'>下一批</span>", toolPdfD:"報名、報銷、交作業要把照片和檔案拼成一個 PDF，現有網站要上傳還收費。",
    toolQrT:"QR Code 生成與辨識 <span class='badge badge-next'>下一批</span>", toolQrD:"做海報、加好友、美化收款碼時，找不到順手的工具。",
    toolMoneyT:"金額大寫 + 發票稅額計算 <span class='badge badge-next'>下一批</span>", toolMoneyD:"寫合約、報銷時，金額大寫總容易寫錯。",
    toolTextT:"文字小工具 <span class='badge badge-next'>下一批</span>", toolTextD:"名單去重、字數統計、簡繁轉換、大小寫和格式清理，天天都會遇到。",
    toolIdT:"證件照尺寸與底色 <span class='badge'>規劃中</span>", toolIdD:"報名考試時照片尺寸或底色不對，總是被退回。",
    toolCsvT:"表格 CSV 去重合併 <span class='badge'>規劃中</span>", toolCsvD:"營運和電商整理名單、訂單時，重複資料刪不乾淨。", toolRenameT:"批次檔案改名 <span class='badge'>規劃中</span>", toolRenameD:"照片和素材命名混亂，找起來費勁（受瀏覽器下載方式限制，會如實說明）。", toolPasswordT:"強密碼生成 + 強度檢查 <span class='badge'>規劃中</span>", toolPasswordD:"註冊帳號總想不出安全密碼；本地生成、不上傳才放心。", toolConvertT:"單位 / 時區 / 時間戳換算 <span class='badge'>規劃中</span>", toolConvertD:"跨國溝通和開發時，換算總要到處查。", toolStitchT:"截圖美化 / 長圖拼接 <span class='badge'>規劃中</span>", toolStitchD:"發教程、拼聊天記錄分享時，一張張發太麻煩。",
    roadmapNote:"想先用上哪個工具？發布後可以在 GitHub 倉庫的 Issues 裡留言，需求多、呼聲高的先做。",
    footerMain:"<strong>橙子工具箱</strong> · 圖片僅在本機瀏覽器處理，不上傳伺服器，不收集你的圖片。",
    footerSub:"免費使用。處理結果請自行檢查後再發布；平台尺寸規則以各平台最新說明為準。",
    footerBefore:"如果這個工具幫到了你，歡迎", footerSponsor:"支持作者", footerOr:"或", footerPro:"了解 Pro 版",
    successSupportText:"🎉 處理好了！這個工具免費且不上傳圖片。如果幫到了你，歡迎請作者喝杯奶茶，支持工具箱繼續做下去。", successSupportLink:"☕ 支持作者", pricingTitle:"免費版 vs Pro 版", pricingSub:"核心功能免費全開，先用得順手；Pro 是給高頻用戶的便利升級，正在路上。", freeTitle:"免費版", freePrice:"¥0 · 永久免費", free1:"✅ 圖片壓縮、裁剪適配（小紅書/抖音/頭像）", free2:"✅ JPG / PNG / WebP 格式轉換", free3:"✅ 文字浮水印", free4:"✅ 批次處理、逐張下載", free5:"✅ 不上傳、免註冊、五種語言", proTitle:"Pro 版", proPrice:"測試價 ¥9.9/月 · ¥69/年", pro1:"⭐ ZIP 打包下載（可免費體驗一次，Pro 即將推出）", pro2:"⭐ 更多平台模板（即將推出）", pro3:"⭐ Logo / 圖片浮水印（即將推出）", pro4:"⭐ 批次目標大小壓縮，多張一起壓到指定 KB（即將推出）", pro5:"⭐ 常用預設保存（即將推出）", proComing:"Pro 即將推出，敬請期待", proBtnGo:"開通 Pro（測試價 ¥9.9/月）", pricingNote:"ZIP 打包現在可免費體驗一次，體驗後仍可逐張免費下載。Pro 還在開發驗證中，現在點不會收費。想第一時間用上，可先支持作者或在 GitHub 留言告訴我們你最想要哪個功能。",
    statusSkipped:"已跳過：{list}", notImage:"{name}（不是圖片）",
    statusAdded:"✅ 已加入 {n} 張圖片。下一步：確認下面的用途沒選錯，然後點大按鈕「開始處理」。",
    statusClear:"已清空。下一步：選下一批圖片，設定還保留著上次的。",
    statusCustomInvalid:"寬高填得不對：請填 1 到 10000 之間的數字，再點處理。",
    statusWebpFallback:"你的瀏覽器做不了 WebP，已自動改成 JPG，圖片照常能用。",
    statusActualFormat:"瀏覽器實際匯出了 {ext} 格式（與所選不同），檔名已按實際格式命名。",
    statusProcessingAll:"正在處理 {n} 張圖片，稍等一下…",
    statusAllDone:"🎉 全部處理好了（{n} 張）！下一步：點「下載全部」，或逐張點下載。",
    statusPartial:"處理完了：成功 {ok} / {n} 張。沒成功的那幾張下面寫了怎麼辦，改完再點重新處理。",
    statusDownloading:"正在一張張下載 {n} 張圖片…如果瀏覽器攔住了，請點「允許下載多個檔案」，或逐張點下載。",
    statusZipDownloading:"🎁 正在把 {n} 張打包成一個 ZIP 下載（免費體驗這一次）…打包在本機完成，不上傳。",
    statusZipTrialUsed:"⭐ ZIP 打包是 Pro 功能（即將推出），你的免費體驗已經用過了。這次先逐張免費下載 {n} 張；如果瀏覽器攔住了，請點「允許下載多個檔案」，或逐張點下載。",
    statusZipFailed:"ZIP 打包沒成功（這次不消耗免費體驗），已改成逐張免費下載 {n} 張。如果瀏覽器攔住了，請允許本站下載多個檔案，或逐張點下載。",
    errUnreadable:"這張圖片打不開，可能是格式太特殊。下一步：換一張 JPG 或 PNG 再試。",
    errTooBig:"這張圖太大了（超過 30 MB），處理會很慢。下一步：先選小一點的圖，或耐心等它處理完。",
    errExport:"這張沒處理成功。下一步：換一種格式（比如 JPG）再點「重新處理」。",
    errProcess:"這張沒處理成功。下一步：選小一點的尺寸，或換一張圖再試。",
    fileOriginal:"原圖：{dim} · {size}", fileReading:"讀取中…",
    resultCompare:"處理前 {before} → 處理後 {after}（{w} × {h}）· ",
    savePct:"節省 {pct}%", growPct:"反而大了 {pct}%（把清晰度調低一點，或換 JPG 再試）", sameSize:"大小基本不變",
    btnProcessOne:"處理這張", btnReprocess:"重新處理", btnProcessing:"處理中，稍等…", btnDownload:"⬇ 下載", btnRemove:"移除",
    previewAlt:"{name} 預覽",
    pasteHint:"也可以直接貼上：截圖後按 Ctrl+V（Mac 按 ⌘V）就能加入；手機上長按輸入框選「貼上」也可以試試。",
    exifNote:"🔒 隱私：處理時會重新繪製圖片，照片裡的拍攝地點、裝置等 EXIF 資訊不會帶到新圖裡。",
    fitLegend:"放不下時怎麼辦？（適配方式）",
    fitCropT:"裁剪填滿",
    fitCropD:"畫面鋪滿，邊緣可能被裁掉",
    fitPadT:"留白填充",
    fitPadD:"整張圖保留，空處填純色",
    fitBlurT:"模糊背景",
    fitBlurD:"整張圖保留，空處用模糊的原圖填",
    bgColorLabel:"留白顏色",
    fitHint:"怕裁掉人頭和文字就選「留白填充」或「模糊背景」；想要畫面鋪滿選「裁剪填滿」。",
    transformLegend:"方向不對？旋轉 / 翻轉",
    rotateAll:"↻ 全部旋轉 90°",
    flipAll:"⇋ 全部水平翻轉",
    transformHint:"也可以在下面每張圖片旁單獨旋轉/翻轉，處理時生效；改完記得重新點「開始處理」。",
    btnRotate:"↻ 旋轉",
    btnFlip:"⇋ 翻轉",
    stateRotated:"已旋轉 {deg}°",
    stateFlipped:"已水平翻轉",
    targetLegend:"壓到指定大小（報名、傳附件常用）",
    targetLabel:"目標大小（KB，填 0 或留空 = 不限制）",
    targetPlaceholder:"例如 200",
    targetOff:"不限制",
    targetHint:"填了目標後，單張處理會自動調整清晰度，盡量壓到目標以內；實在壓不到會如實告訴你最小能到多少。建議配合 JPG 使用。",
    targetProNote:"多張一起按目標大小批次處理是 Pro 規劃功能（即將推出）；現在逐張點「處理這張」同樣能用，免費。",
    targetMet:"✅ 已壓到 {size}，在目標 {kb} KB 以內。",
    targetMiss:"⚠️ 最小只能壓到 {size}，達不到 {kb} KB。可以選小一點的尺寸、改用 JPG，再處理一次。",
    targetBatchNote:"ℹ️ 這次是批次處理，目標大小沒有生效（批次目標大小是 Pro 規劃功能）。逐張點「處理這張」即可免費按目標大小壓縮。",
    compareBefore:"處理前",
    compareAfter:"處理後",
    compareHint:"拖動滑桿對比處理前後",
    free6:"✅ 貼上加入、旋轉翻轉、留白/模糊填充、單張壓到指定 KB、處理前後對比",
    faq5Q:"報名要求照片 200KB 以內，怎麼辦？",
    faq5A:"在第 2 步「壓到指定大小」填 200，格式選 JPG，點「處理這張」，工具會自動調整清晰度壓到 200KB 以內；如果原圖太大壓不到，會告訴你最小能壓到多少，這時可以再選一個小一點的尺寸重試。"
  },
  "en": {
    metaTitle:"Orange Toolbox - Compress, crop & convert images (no upload)", metaDesc:"Orange Toolbox is a free in-browser toolset. Its first tool compresses images, converts JPG/PNG/WebP, fits Xiaohongshu 3:4 and Douyin 9:16 sizes, and adds text watermarks. Images never leave your device.",
    langLabel:"Language", brandAria:"Orange Toolbox home", brandSub:"Orange Toolbox · Image tool", sponsor:"☕ Support the author", pro:"Go Pro",
    tabImage:"🖼️ Image tool", tabRoadmap:"🧭 Toolbox roadmap", tabOwner:"🍊 Owner center",
    heroTitle:"What do you want to do?", heroSub:"This is the first tool in Orange Toolbox: the image tool. Tap the card that matches your goal and we will pick the size and quality for you. Then just choose images, process, and download. <strong>Images are never uploaded</strong> — everything happens in your browser.",
    pointPrivate:"🔒 Nothing is uploaded", pointMobile:"📱 Works on phones", pointFree:"🆓 Free, no sign-up",
    scenarioTitle:"Pick a goal first (no settings to learn)",
    scXhsT:"Post to Xiaohongshu", scXhsD:"Auto-crops to 3:4 portrait for Xiaohongshu (RED) covers",
    scDouyinT:"Post to Douyin", scDouyinD:"Auto-crops to 9:16 vertical for Douyin (TikTok China) covers",
    scCompressT:"Image too big — shrink it", scCompressD:"Same dimensions, smaller file for uploading",
    scAvatarT:"Make an avatar", scAvatarD:"Auto-crops to a square 1:1",
    scWatermarkT:"Add a watermark", scWatermarkD:"Put your account name on the image",
    scCustomT:"Adjust it myself", scCustomD:"I know my way around sizes and formats",
    scenarioDefault:"Not sure? Just add images below — the default settings work fine.",
    scenarioHintXhs:"✅ All set: Xiaohongshu (RED) 3:4 portrait (1242×1656), JPG, balanced quality.", scenarioHintDouyin:"✅ All set: Douyin 9:16 vertical (1080×1920), JPG, balanced quality.",
    scenarioHintCompress:"✅ All set: original size, JPG, size-first quality — the file should get much smaller.", scenarioHintAvatar:"✅ All set: square avatar 1:1 (800×800), JPG, quality first.",
    scenarioHintWatermark:"✅ All set: original size. Next, type your account name in the advanced options; position and opacity are adjustable too.", scenarioHintCustom:"🎛️ OK — all settings are open. Size, format, quality and watermark are yours to tweak.",
    nextAdd:"Next: tap below to choose images.", nextProcess:"Next: tap the big “Start processing” button.",
    step1Dot:"<span>1</span>Choose images", step2Dot:"<span>2</span>Goal / adjust", step3Dot:"<span>3</span>Process & download",
    step1Title:"<span class='step'>1</span> Add images", dropAria:"Tap to choose images, or drop images here",
    dropMain:"Drop images here, or <span class='drop-link'>tap to choose</span>", dropHint:"Multiple images OK · JPG / PNG / WebP / GIF and other browser-friendly formats · under 30 MB each is best",
    fileNone:"No images yet.", fileSummary:"{n} image(s), {size} in total.", revealSettings:"Peek at the settings first (optional)",
    step2Title:"<span class='step'>2</span> Goal / adjust (pre-filled for you)", presetLegend:"Size fit (center-cropped to fill, never stretched)",
    presetOriginalT:"Original size", presetOriginalD:"Compress / convert only", presetXhsT:"Xiaohongshu 3:4", presetDouyinT:"Douyin / vertical 9:16",
    presetLandscapeT:"Landscape 16:9", presetAvatarT:"Avatar 1:1", presetCustomT:"Custom", presetCustomD:"Type your own size",
    presetHint:"Tip: with a fixed size, the image is center-cropped to fill the frame — keep the important part near the middle.",
    customW:"Width (px)", customH:"Height (px)",
    advancedSummary:"Advanced: format, quality, watermark (usually no need to change)", formatLabel:"Output format (which one? see the notes)",
    formatJpg:"JPG — best for photos, small files (recommended)", formatPng:"PNG — best for screenshots, text and transparency", formatWebp:"WebP — smallest files, some apps can't open it",
    formatHintJpg:"JPG suits photos: small files that open everywhere. When in doubt, pick JPG.",
    formatHintPng:"PNG is the sharpest and keeps transparency, but files are bigger and the quality slider doesn't affect it. Great for screenshots and text.",
    formatHintWebp:"WebP makes the smallest files, great for the web — but some older apps can't open it. When in doubt, pick JPG.",
    formatHintWebpUnsupported:"⚠️ Your browser can't create WebP, so we'll automatically use JPG instead. For WebP, try a newer browser.",
    qualityLabel:"Quality", tierClear:"Quality first", tierBalanced:"Balanced (recommended)", tierSmall:"Smallest file",
    qualityDescClear:"Quality first: best-looking result, larger file.", qualityDescBalanced:"Balanced: a good mix of looks and size — right for most cases.", qualityDescSmall:"Smallest file: tiny size, but may look a bit blurry up close.",
    watermarkLegend:"Text watermark (optional — leave empty for none)", watermarkLabel:"Watermark text", watermarkPlaceholder:"e.g. @yourname",
    watermarkPosLabel:"Watermark position", posBR:"Bottom right", posBL:"Bottom left", posTR:"Top right", posTL:"Top left", posCenter:"Center", opacityLabel:"Watermark opacity",
    step3Title:"<span class='step'>3</span> Process & download", processBtn:"▶ Start processing", processBtnN:"▶ Start processing ({n})",
    downloadBtn:"⬇ Download all", downloadBtnN:"⬇ Download all ({n})", rebatch:"New batch (clear & restart)",
    downloadHint:"Note: with several processed images, “Download all” packs them into one ZIP file as a one-time free trial the first time. After that, ZIP packing is a Pro feature (coming soon) and downloads fall back to one by one for free — if your browser blocks that, allow multiple downloads for this site, or download them individually. Packing happens in your browser; nothing is uploaded. A single processed image downloads directly and does not use the trial.",
    emptyState:"👆 No images yet. Go back to step 1 and choose a few images — you'll see before/after sizes here.",
    undoText:"Removed one image.", undoBtn:"Undo",
    faqTitle:"FAQ",
    faq1Q:"Are my images uploaded?", faq1A:"No. This is a purely front-end page: images live only in your browser's memory and vanish when you close the tab. An already-open page keeps working offline.",
    faq2Q:"Which size for Xiaohongshu or Douyin?", faq2A:"Xiaohongshu (RED) posts usually use 3:4 portrait (1242×1656); Douyin covers use 9:16 (1080×1920); landscape covers use 16:9 (1920×1080); avatars use 1:1 (800×800). Platform rules change, so check their latest guidance.",
    faq3Q:"Why did the file get bigger?", faq3A:"Common causes: the original was already well compressed, you converted JPG to PNG, or you upscaled a small image. Try lowering the quality or switching to JPG/WebP.",
    faq4Q:"Why does WebP say “not supported”?", faq4A:"A few older browsers can't export WebP. The tool warns you and falls back to JPG automatically; a recent Chrome, Edge or Safari usually fixes it.",
    roadmapTitle:"Toolbox roadmap", roadmapSub:"Orange Toolbox hunts down small everyday computer annoyances and turns each into a handy little tool. Ready tools say “Live”, the next priorities say “Next up”, the rest say “Planned”. We validate the pain point before building — no fake buttons.",
    toolImageT:"Image tool <span class='badge badge-live'>Live</span>", toolImageD:"Compress, fit Xiaohongshu 3:4 / Douyin 9:16, convert JPG/PNG/WebP, add watermarks, batch process. No uploads.", toolImageBtn:"Open the image tool",
    toolPdfT:"Images to PDF / merge & split PDF <span class='badge badge-next'>Next up</span>", toolPdfD:"Sign-ups, expense claims and homework need photos and files combined into one PDF — existing sites make you upload and pay.",
    toolQrT:"QR code maker & scanner <span class='badge badge-next'>Next up</span>", toolQrD:"Making posters, adding friends or styling a payment QR code — and no handy tool in sight.",
    toolMoneyT:"Amount in words + invoice tax <span class='badge badge-next'>Next up</span>", toolMoneyD:"Writing amounts in words for contracts and expense claims is easy to get wrong.",
    toolTextT:"Text tools <span class='badge badge-next'>Next up</span>", toolTextD:"Deduping lists, counting words, Simplified/Traditional Chinese conversion, case and format cleanup — everyday stuff.",
    toolIdT:"ID photo size & background <span class='badge'>Planned</span>", toolIdD:"Exam and sign-up photos keep getting rejected for the wrong size or background color.",
    toolCsvT:"CSV dedupe & merge <span class='badge'>Planned</span>", toolCsvD:"Ops and e-commerce teams can't clean duplicate rows from lists and orders.", toolRenameT:"Batch file renaming <span class='badge'>Planned</span>", toolRenameD:"Messy photo and asset names are hard to search (browser download limits apply — we'll say so honestly).", toolPasswordT:"Strong password generator + checker <span class='badge'>Planned</span>", toolPasswordD:"Can't think of a safe password when signing up? Generated locally, never uploaded.", toolConvertT:"Units / time zones / timestamps <span class='badge'>Planned</span>", toolConvertD:"Cross-border chats and dev work mean constant conversion lookups.", toolStitchT:"Screenshot polish / long-image stitching <span class='badge'>Planned</span>", toolStitchD:"Sharing tutorials or chat logs one screenshot at a time is a pain.",
    roadmapNote:"Which tool should come first? Once published, leave a note in the GitHub repo Issues — the most requested ones go first.",
    footerMain:"<strong>Orange Toolbox</strong> · Images are processed only in your browser. Nothing is uploaded or collected.",
    footerSub:"Free to use. Please check results before posting; platform size rules follow each platform's latest guidance.",
    footerBefore:"If this tool helped you, feel free to", footerSponsor:"support the author", footerOr:"or", footerPro:"see the Pro version",
    successSupportText:"🎉 Done! This tool is free and never uploads your images. If it helped, consider buying the author a milk tea to keep the toolbox growing.", successSupportLink:"☕ Support the author", pricingTitle:"Free vs Pro", pricingSub:"Core features are fully free. Pro is a convenience upgrade for frequent users, on its way.", freeTitle:"Free", freePrice:"¥0 · free forever", free1:"✅ Compress & crop (Xiaohongshu/Douyin/avatar)", free2:"✅ JPG / PNG / WebP conversion", free3:"✅ Text watermark", free4:"✅ Batch processing, download one by one", free5:"✅ No uploads, no sign-up, five languages", proTitle:"Pro", proPrice:"Test price ¥9.9/mo (~US$1.4) · ¥69/yr (~US$9.7)", pro1:"⭐ ZIP batch download (one free trial; Pro coming soon)", pro2:"⭐ More platform templates (coming soon)", pro3:"⭐ Logo / image watermark (coming soon)", pro4:"⭐ Batch target-size compression for many images (coming soon)", pro5:"⭐ Saved presets (coming soon)", proComing:"Pro is coming soon", proBtnGo:"Get Pro (test price ¥9.9/mo)", pricingNote:"ZIP packing can be tried once for free now; after the trial you can still download images one by one for free. Pro is still being built and validated — nothing is charged now. Final price is shown at checkout. Support the author or tell us on GitHub which feature you want most.",
    statusSkipped:"Skipped: {list}", notImage:"{name} (not an image)",
    statusAdded:"✅ Added {n} image(s). Next: check the goal below, then tap the big “Start processing” button.",
    statusClear:"Cleared. Next: choose the next batch — your settings are kept.",
    statusCustomInvalid:"That size doesn't look right: enter numbers between 1 and 10000, then process again.",
    statusWebpFallback:"Your browser can't create WebP, so we used JPG instead — the image is fine.",
    statusActualFormat:"Your browser actually exported {ext} (different from your choice); the file name matches the real format.",
    statusProcessingAll:"Processing {n} image(s), one moment…",
    statusAllDone:"🎉 All done ({n} image(s))! Next: tap “Download all”, or download them one by one.",
    statusPartial:"Finished: {ok} of {n} succeeded. The ones that failed explain what to do next below — fix and reprocess.",
    statusDownloading:"Downloading {n} image(s) one by one… If the browser blocks it, allow multiple downloads, or download individually.",
    statusZipDownloading:"🎁 Packing {n} image(s) into one ZIP download (your one free trial)… Packing happens on this device; nothing is uploaded.",
    statusZipTrialUsed:"⭐ ZIP packing is a Pro feature (coming soon) and your free trial has been used. Downloading {n} image(s) one by one for free this time; if the browser blocks it, allow multiple downloads, or download individually.",
    statusZipFailed:"ZIP packing did not work (your free trial was not used), so the {n} image(s) are downloading one by one for free. If the browser blocks it, allow multiple downloads for this site, or download individually.",
    errUnreadable:"This image won't open — the format may be unusual. Next: try a JPG or PNG instead.",
    errTooBig:"This image is huge (over 30 MB) and will be slow. Next: pick a smaller one, or wait patiently.",
    errExport:"This one didn't process. Next: switch format (try JPG) and tap “Reprocess”.",
    errProcess:"This one didn't process. Next: choose a smaller size, or try another image.",
    fileOriginal:"Original: {dim} · {size}", fileReading:"reading…",
    resultCompare:"Before {before} → After {after} ({w} × {h}) · ",
    savePct:"{pct}% smaller", growPct:"{pct}% bigger (lower the quality, or try JPG)", sameSize:"about the same size",
    btnProcessOne:"Process this one", btnReprocess:"Reprocess", btnProcessing:"Processing…", btnDownload:"⬇ Download", btnRemove:"Remove",
    previewAlt:"Preview of {name}",
    pasteHint:"You can also paste: after taking a screenshot press Ctrl+V (⌘V on Mac) to add it. On phones, long-press a text field and choose Paste.",
    exifNote:"🔒 Privacy: images are redrawn when processed, so EXIF details like photo location and device are not carried into the new file.",
    fitLegend:"What if it doesn't fit? (Fit mode)",
    fitCropT:"Crop to fill",
    fitCropD:"Fills the frame; edges may be cut off",
    fitPadT:"Pad with color",
    fitPadD:"Keeps the whole image; empty space gets a solid color",
    fitBlurT:"Blurred background",
    fitBlurD:"Keeps the whole image; empty space gets a blurred copy",
    bgColorLabel:"Padding color",
    fitHint:"Choose padding or blurred background to avoid cutting off heads and text; choose crop to fill the frame.",
    transformLegend:"Wrong direction? Rotate / flip",
    rotateAll:"↻ Rotate all 90°",
    flipAll:"⇋ Flip all horizontally",
    transformHint:"You can also rotate/flip each image below; it applies when processing. Remember to process again after changing.",
    btnRotate:"↻ Rotate",
    btnFlip:"⇋ Flip",
    stateRotated:"Rotated {deg}°",
    stateFlipped:"Flipped horizontally",
    targetLegend:"Compress to a target size (forms & attachments)",
    targetLabel:"Target size (KB; 0 or empty = no limit)",
    targetPlaceholder:"e.g. 200",
    targetOff:"No limit",
    targetHint:"With a target set, single-image processing adjusts quality automatically to fit. If it can't, we'll honestly tell you the smallest possible. JPG works best.",
    targetProNote:"Batch target-size for many images at once is a planned Pro feature (coming soon). For now, process images one by one — it's free.",
    targetMet:"✅ Compressed to {size}, within your {kb} KB target.",
    targetMiss:"⚠️ The smallest we can reach is {size}, above your {kb} KB target. Try a smaller size or JPG and process again.",
    targetBatchNote:"ℹ️ This was a batch run, so the target size was not applied (batch target-size is a planned Pro feature). Process each image individually to use it free.",
    compareBefore:"Before",
    compareAfter:"After",
    compareHint:"Drag the slider to compare before and after",
    free6:"✅ Paste to add, rotate/flip, pad/blur fit, single-image target KB, before/after compare",
    faq5Q:"A form requires my photo under 200KB. What do I do?",
    faq5A:"In step 2, enter 200 under target size, choose JPG, and process that image. Quality adjusts automatically to fit 200KB; if the original is too large, we'll tell you the smallest possible so you can retry with smaller dimensions."
  },
  "ja": {
    metaTitle:"オレンジツールボックス - 画像圧縮・切り抜き・形式変換（アップロードなし）", metaDesc:"オレンジツールボックスは無料のブラウザ内ツール集です。最初のツールは画像圧縮、JPG/PNG/WebP変換、小紅書（RED）3:4・抖音（Douyin）9:16サイズ調整、文字透かしに対応。画像は端末から出ません。",
    langLabel:"言語", brandAria:"オレンジツールボックス ホーム", brandSub:"Orange Toolbox · 画像ツール", sponsor:"☕ 作者を応援", pro:"Proにアップグレード",
    tabImage:"🖼️ 画像ツール", tabRoadmap:"🧭 ツールボックス計画", tabOwner:"🍊 管理者センター",
    heroTitle:"何をしますか？", heroSub:"オレンジツールボックス最初のツール「画像ツール」です。目的に近いカードをタップすれば、サイズと画質はこちらで選んでおきます。あとは画像を選んで処理し、ダウンロードするだけ。<strong>画像はアップロードされません</strong>。すべてブラウザ内で処理します。",
    pointPrivate:"🔒 アップロードなし", pointMobile:"📱 スマホでもOK", pointFree:"🆓 無料・登録不要",
    scenarioTitle:"まず目的を選んでください（設定の知識は不要）",
    scXhsT:"小紅書（RED）に投稿", scXhsD:"3:4の縦画像に自動で切り抜き、カバーが欠けません",
    scDouyinT:"抖音（Douyin）に投稿", scDouyinD:"9:16の縦画面に自動で切り抜き、カバーに最適",
    scCompressT:"画像が大きいので圧縮", scCompressD:"サイズはそのまま、ファイルを小さくして送りやすく",
    scAvatarT:"アイコンを作る", scAvatarD:"正方形1:1に自動で切り抜き",
    scWatermarkT:"透かしを入れる", scWatermarkD:"画像にあなたのアカウント名を入れます",
    scCustomT:"自分で調整", scCustomD:"サイズや形式を自分で選びたい",
    scenarioDefault:"選ばなくても大丈夫。下で画像を追加すれば、標準設定で処理できます。",
    scenarioHintXhs:"✅ 設定済み：小紅書（RED）3:4縦画像（1242×1656）、JPG、バランス画質。", scenarioHintDouyin:"✅ 設定済み：抖音9:16縦画面（1080×1920）、JPG、バランス画質。",
    scenarioHintCompress:"✅ 設定済み：元のサイズのまま、JPG、容量優先の画質でかなり小さくなります。", scenarioHintAvatar:"✅ 設定済み：正方形アイコン1:1（800×800）、JPG、画質優先。",
    scenarioHintWatermark:"✅ 設定済み：元のサイズ。次に詳細設定でアカウント名を入力してください。位置と透明度も変えられます。", scenarioHintCustom:"🎛️ 了解です。設定をすべて開きました。サイズ・形式・画質・透かしを自由に調整できます。",
    nextAdd:"次に、下で画像を選んでください。", nextProcess:"次に、大きな「処理を開始」ボタンをタップしてください。",
    step1Dot:"<span>1</span>画像を選ぶ", step2Dot:"<span>2</span>目的 / 調整", step3Dot:"<span>3</span>処理して保存",
    step1Title:"<span class='step'>1</span> 画像を追加", dropAria:"タップして画像を選ぶ、またはここにドラッグ",
    dropMain:"ここに画像をドラッグ、または<span class='drop-link'>タップして選択</span>", dropHint:"複数OK · JPG / PNG / WebP / GIFなどブラウザで開ける画像 · 1枚30MB以下がおすすめ",
    fileNone:"まだ画像がありません。", fileSummary:"{n}枚、合計{size}。", revealSettings:"先に設定を見る（任意）",
    step2Title:"<span class='step'>2</span> 目的 / 調整（設定済み・変更可）", presetLegend:"サイズ合わせ（中央で切り抜いて埋める、引き伸ばしなし）",
    presetOriginalT:"元のサイズ", presetOriginalD:"圧縮 / 形式変換のみ", presetXhsT:"小紅書 3:4", presetDouyinT:"抖音 / 縦 9:16",
    presetLandscapeT:"横 16:9", presetAvatarT:"アイコン 1:1", presetCustomT:"カスタム", presetCustomD:"幅と高さを入力",
    presetHint:"ヒント：固定サイズでは中央で切り抜いて画面いっぱいにします。大事な部分は中央に寄せてください。",
    customW:"幅（ピクセル）", customH:"高さ（ピクセル）",
    advancedSummary:"詳細設定：形式・画質・透かし（通常は変更不要）", formatLabel:"出力形式（どれを選ぶ？説明を見てね）",
    formatJpg:"JPG —— 写真向き、ファイルが小さい（おすすめ）", formatPng:"PNG —— スクショ・文字・透明背景向き", formatWebp:"WebP —— 最も小さいが開けないアプリも",
    formatHintJpg:"JPGは写真向きでファイルが小さく、どこでも開けます。迷ったらJPGです。",
    formatHintPng:"PNGは最もきれいで透明背景も保てますが、ファイルは大きめで画質スライダーは効きません。スクショや文字画像にどうぞ。",
    formatHintWebp:"WebPはファイルが最も小さくWeb向きですが、古いアプリで開けないことがあります。迷ったらJPGです。",
    formatHintWebpUnsupported:"⚠️ このブラウザはWebPを作れないので、自動でJPGにします。WebPを使いたい場合は新しいブラウザでお試しください。",
    qualityLabel:"画質", tierClear:"画質優先", tierBalanced:"バランス（おすすめ）", tierSmall:"容量最小",
    qualityDescClear:"画質優先：見た目は最高、ファイルは大きめです。", qualityDescBalanced:"バランス：見た目と容量の両立。ほとんどの場合はこれです。", qualityDescSmall:"容量最小：ファイルは最小ですが、拡大すると少しぼやけることがあります。",
    watermarkLegend:"文字透かし（任意・空欄ならなし）", watermarkLabel:"透かしの文字", watermarkPlaceholder:"例：@yourname",
    watermarkPosLabel:"透かしの位置", posBR:"右下", posBL:"左下", posTR:"右上", posTL:"左上", posCenter:"中央", opacityLabel:"透かしの透明度",
    step3Title:"<span class='step'>3</span> 処理して保存", processBtn:"▶ 処理を開始", processBtnN:"▶ 処理を開始（{n}枚）",
    downloadBtn:"⬇ すべて保存", downloadBtnN:"⬇ すべて保存（{n}枚）", rebatch:"次の分へ（クリアして選び直す）",
    downloadHint:"注意：複数枚処理できたら「すべて保存」を押すと、初回は無料体験としてZIPにまとめて1ファイルで保存します。その後はZIP保存はPro機能（近日公開）となり、無料で1枚ずつ保存に戻ります。ブラウザに止められたら複数保存を許可するか、1枚ずつ保存してください。ZIP化はこの端末のブラウザ内で行い、アップロードしません。1枚だけの場合はそのまま保存し、体験は消費されません。",
    emptyState:"👆 まだ画像がありません。ステップ1に戻って画像を選ぶと、ここに処理前後のサイズが出ます。",
    undoText:"画像を1枚外しました。", undoBtn:"元に戻す",
    faqTitle:"よくある質問",
    faq1Q:"画像はアップロードされますか？", faq1A:"されません。このページはブラウザ内だけで動きます。画像はブラウザのメモリ内だけにあり、タブを閉じれば消えます。開いたままならオフラインでも使えます。",
    faq2Q:"小紅書・抖音の画像サイズは？", faq2A:"小紅書（RED）の投稿は3:4縦（1242×1656）、抖音のカバーは9:16（1080×1920）、横カバーは16:9（1920×1080）、アイコンは1:1（800×800）が一般的です。ルールは変わるので各サービスの最新案内も確認してください。",
    faq3Q:"処理後にファイルが大きくなったのはなぜ？", faq3A:"よくある理由：元画像がすでに圧縮済み、JPGをPNGに変換した、小さい画像を大きくした、などです。画質を下げるかJPG/WebPでお試しください。",
    faq4Q:"WebPが「対応していない」と出るのはなぜ？", faq4A:"一部の古いブラウザはWebPを書き出せません。その場合は知らせて自動でJPGにします。新しいChrome / Edge / Safariなら大抵大丈夫です。",
    roadmapTitle:"ツールボックス計画", roadmapSub:"オレンジツールボックスは、パソコンを使うときの小さな困りごとを見つけて、便利な小さなツールにしていきます。使えるものは「公開中」、優先するものは「次回」、その他は「計画中」。困りごとを確かめてから作ります。偽ボタンはありません。",
    toolImageT:"画像ツール <span class='badge badge-live'>公開中</span>", toolImageD:"圧縮、小紅書3:4 / 抖音9:16合わせ、JPG/PNG/WebP変換、透かし、一括処理。アップロードなし。", toolImageBtn:"画像ツールを使う",
    toolPdfT:"画像をPDFに / PDF結合・分割 <span class='badge badge-next'>次回</span>", toolPdfD:"申込み・経費精算・宿題提出で写真やファイルを1つのPDFにしたいのに、既存サイトはアップロード必須で有料。",
    toolQrT:"QRコード作成・読み取り <span class='badge badge-next'>次回</span>", toolQrD:"ポスター作り、友だち追加、決済QRのおしゃれ化に、使いやすい道具が見つからない。",
    toolMoneyT:"金額の漢字表記 + 請求書税額計算 <span class='badge badge-next'>次回</span>", toolMoneyD:"契約書や経費精算で、金額の漢字表記を間違えやすい。",
    toolTextT:"テキストツール <span class='badge badge-next'>次回</span>", toolTextD:"名簿の重複削除、文字数カウント、簡体字・繁体字変換、大文字小文字や書式の整理は日常茶飯事。",
    toolIdT:"証明写真サイズ・背景色 <span class='badge'>計画中</span>", toolIdD:"試験申込みの写真がサイズや背景色の違いで何度も差し戻される。",
    toolCsvT:"CSV重複削除・結合 <span class='badge'>計画中</span>", toolCsvD:"運営やECで名簿・注文を整理するとき、重複データが消しきれない。", toolRenameT:"ファイル一括リネーム <span class='badge'>計画中</span>", toolRenameD:"写真や素材の名前がバラバラで探しにくい（ブラウザのダウンロード制限あり。正直に明記します）。", toolPasswordT:"強いパスワード生成 + 強度チェック <span class='badge'>計画中</span>", toolPasswordD:"アカウント登録で安全なパスワードが思いつかない。ローカル生成・アップロードなしで安心。", toolConvertT:"単位 / タイムゾーン / タイムスタンプ変換 <span class='badge'>計画中</span>", toolConvertD:"国際的なやり取りや開発で、変換をいつも調べ回る。", toolStitchT:"スクショ整形 / 長画像つなぎ <span class='badge'>計画中</span>", toolStitchD:"チュートリアルやチャット記録を1枚ずつ送るのは面倒。",
    roadmapNote:"次に欲しいツールは？公開後はGitHubのIssuesに書いてください。希望が多いものから作ります。",
    footerMain:"<strong>オレンジツールボックス</strong> · 画像はブラウザ内でのみ処理します。アップロードも収集もありません。",
    footerSub:"無料で使えます。投稿前に結果を確認してください。サイズのルールは各サービスの最新案内に従ってください。",
    footerBefore:"役に立ったら、よければ", footerSponsor:"作者を応援", footerOr:"または", footerPro:"Pro版を見る",
    successSupportText:"🎉 できました！このツールは無料で、画像もアップロードしません。役に立ったら、作者にミルクティーをごちそうして応援してください。", successSupportLink:"☕ 作者を応援", pricingTitle:"無料版 vs Pro版", pricingSub:"核となる機能はすべて無料。Proは頻繁に使う人向けの便利アップグレードで、準備中です。", freeTitle:"無料版", freePrice:"¥0 · ずっと無料", free1:"✅ 圧縮・切り抜き（小紅書/抖音/アイコン）", free2:"✅ JPG / PNG / WebP 形式変換", free3:"✅ 文字透かし", free4:"✅ 一括処理、1枚ずつ保存", free5:"✅ アップロードなし、登録不要、5言語対応", proTitle:"Pro版", proPrice:"テスト価格 ¥9.9/月（約US$1.4）· ¥69/年（約US$9.7）", pro1:"⭐ ZIP一括保存（1回無料体験可、Proは近日公開）", pro2:"⭐ プラットフォーム用テンプレート追加（近日公開）", pro3:"⭐ ロゴ / 画像透かし（近日公開）", pro4:"⭐ 一括の目標サイズ圧縮（近日公開）", pro5:"⭐ よく使う設定の保存（近日公開）", proComing:"Proは近日公開、お楽しみに", proBtnGo:"Proを始める（テスト価格 ¥9.9/月）", pricingNote:"ZIP保存は今1回だけ無料で体験でき、体験後も1枚ずつ無料で保存できます。Proは開発・検証中です。今クリックしても料金はかかりません。最終価格は支払いページで確認してください。作者を応援するか、GitHubで欲しい機能を教えてください。",
    statusSkipped:"スキップしました：{list}", notImage:"{name}（画像ではありません）",
    statusAdded:"✅ {n}枚追加しました。次に、下の目的を確認して大きな「処理を開始」をタップしてください。",
    statusClear:"クリアしました。次に、次の分の画像を選んでください。設定は保持されています。",
    statusCustomInvalid:"サイズが正しくありません。1〜10000の数字を入れて、もう一度処理してください。",
    statusWebpFallback:"このブラウザはWebPを作れないのでJPGにしました。画像は問題なく使えます。",
    statusActualFormat:"ブラウザは実際に{ext}で書き出しました（選択と異なります）。ファイル名は実際の形式に合わせています。",
    statusProcessingAll:"{n}枚を処理中です。少しお待ちください…",
    statusAllDone:"🎉 全部できました（{n}枚）！次に「すべて保存」をタップするか、1枚ずつ保存してください。",
    statusPartial:"終わりました：{n}枚中{ok}枚成功。失敗したものは下に次の手順を書いてあります。直して再処理してください。",
    statusDownloading:"{n}枚を1枚ずつ保存しています…ブラウザに止められたら複数保存を許可するか、1枚ずつ保存してください。",
    statusZipDownloading:"🎁 {n}枚を1つのZIPにまとめて保存しています（無料体験はこの1回）…ZIP化はこの端末で行い、アップロードしません。",
    statusZipTrialUsed:"⭐ ZIP保存はPro機能（近日公開）で、無料体験は使用済みです。今回は{n}枚を無料で1枚ずつ保存します。ブラウザに止められたら複数保存を許可するか、1枚ずつ保存してください。",
    statusZipFailed:"ZIP化に失敗しました（無料体験は消費されていません）。{n}枚を無料で1枚ずつ保存します。ブラウザに止められたら複数保存を許可するか、1枚ずつ保存してください。",
    errUnreadable:"この画像は開けません。形式が特殊かもしれません。次に、JPGかPNGでお試しください。",
    errTooBig:"この画像は大きすぎます（30MB超）で時間がかかります。次に、小さい画像を選ぶか、気長にお待ちください。",
    errExport:"この1枚は処理できませんでした。次に、形式を変えて（JPGなど）「再処理」をタップしてください。",
    errProcess:"この1枚は処理できませんでした。次に、小さいサイズを選ぶか、別の画像でお試しください。",
    fileOriginal:"元画像：{dim} · {size}", fileReading:"読み込み中…",
    resultCompare:"処理前 {before} → 処理後 {after}（{w} × {h}）· ",
    savePct:"{pct}%小さく", growPct:"{pct}%大きく（画質を下げるかJPGでお試しください）", sameSize:"ほぼ同じ大きさ",
    btnProcessOne:"この1枚を処理", btnReprocess:"再処理", btnProcessing:"処理中…", btnDownload:"⬇ 保存", btnRemove:"外す",
    previewAlt:"{name}のプレビュー",
    pasteHint:"貼り付けもできます：スクリーンショットの後 Ctrl+V（Mac は ⌘V）で追加。スマホでは入力欄を長押しして「ペースト」も試せます。",
    exifNote:"🔒 プライバシー：処理時に画像を描き直すため、撮影場所や機種などの EXIF 情報は新しい画像に含まれません。",
    fitLegend:"収まらない時は？（合わせ方）",
    fitCropT:"切り抜いて埋める",
    fitCropD:"画面いっぱい、端が切れる場合あり",
    fitPadT:"余白で埋める",
    fitPadD:"画像全体を残し、空きを単色で埋める",
    fitBlurT:"ぼかし背景",
    fitBlurD:"画像全体を残し、空きをぼかした原画で埋める",
    bgColorLabel:"余白の色",
    fitHint:"頭や文字が切れるのが心配なら「余白」か「ぼかし背景」、画面いっぱいにしたいなら「切り抜き」を選んでください。",
    transformLegend:"向きが違う？回転 / 反転",
    rotateAll:"↻ すべて90°回転",
    flipAll:"⇋ すべて左右反転",
    transformHint:"下の各画像でも個別に回転/反転できます。処理時に反映されます。変更後はもう一度処理してください。",
    btnRotate:"↻ 回転",
    btnFlip:"⇋ 反転",
    stateRotated:"{deg}°回転済み",
    stateFlipped:"左右反転済み",
    targetLegend:"指定サイズまで圧縮（申込・添付に便利）",
    targetLabel:"目標サイズ（KB、0または空欄＝制限なし）",
    targetPlaceholder:"例：200",
    targetOff:"制限なし",
    targetHint:"目標を設定すると、1枚ずつの処理で画質を自動調整して収めます。届かない場合は最小サイズを正直にお知らせします。JPGがおすすめです。",
    targetProNote:"複数枚まとめて目標サイズにする機能はPro予定（近日公開）です。今は1枚ずつ処理すれば無料で使えます。",
    targetMet:"✅ {size} まで圧縮でき、目標 {kb} KB 以内です。",
    targetMiss:"⚠️ 最小でも {size} で、目標 {kb} KB に届きません。小さいサイズやJPGで再処理してください。",
    targetBatchNote:"ℹ️ 今回は一括処理のため目標サイズは適用されませんでした（一括の目標サイズはPro予定）。1枚ずつ処理すれば無料で使えます。",
    compareBefore:"処理前",
    compareAfter:"処理後",
    compareHint:"スライダーをドラッグして前後を比較",
    free6:"✅ 貼り付け追加、回転・反転、余白/ぼかし、1枚の目標KB圧縮、前後比較",
    faq5Q:"申込で写真200KB以内と言われたら？",
    faq5A:"ステップ2の「指定サイズ」に200と入力し、JPGを選んでその画像を処理してください。画質を自動調整して200KB以内に収めます。元画像が大きすぎる場合は最小サイズをお知らせするので、小さい寸法で再試行してください。"
  },
  "es": {
    metaTitle:"Orange Toolbox - Comprime, recorta y convierte imágenes (sin subirlas)", metaDesc:"Orange Toolbox es un conjunto gratuito de herramientas en el navegador. Su primera herramienta comprime imágenes, convierte JPG/PNG/WebP, adapta tamaños de Xiaohongshu 3:4 y Douyin 9:16 y añade marcas de agua. Las imágenes nunca salen de tu dispositivo.",
    langLabel:"Idioma", brandAria:"Inicio de Orange Toolbox", brandSub:"Orange Toolbox · Herramienta de imágenes", sponsor:"☕ Apoyar al autor", pro:"Pasar a Pro",
    tabImage:"🖼️ Imágenes", tabRoadmap:"🧭 Plan de herramientas", tabOwner:"🍊 Panel del dueño",
    heroTitle:"¿Qué quieres hacer?", heroSub:"Esta es la primera herramienta de Orange Toolbox: la de imágenes. Toca la tarjeta que más se acerque a tu objetivo y elegiremos el tamaño y la calidad por ti. Luego solo elige imágenes, procesa y descarga. <strong>Las imágenes nunca se suben</strong>: todo ocurre en tu navegador.",
    pointPrivate:"🔒 Nada se sube", pointMobile:"📱 Funciona en el móvil", pointFree:"🆓 Gratis, sin registro",
    scenarioTitle:"Primero elige un objetivo (sin aprender ajustes)",
    scXhsT:"Publicar en Xiaohongshu", scXhsD:"Recorta a 3:4 vertical para portadas de Xiaohongshu (RED)",
    scDouyinT:"Publicar en Douyin", scDouyinD:"Recorta a 9:16 vertical para portadas de Douyin",
    scCompressT:"La imagen pesa mucho", scCompressD:"Mismo tamaño, archivo más ligero para subirlo",
    scAvatarT:"Hacer un avatar", scAvatarD:"Recorta a cuadrado 1:1 automáticamente",
    scWatermarkT:"Añadir marca de agua", scWatermarkD:"Pon tu nombre de cuenta en la imagen",
    scCustomT:"Ajustarlo yo", scCustomD:"Sé moverme con tamaños y formatos",
    scenarioDefault:"¿No lo tienes claro? Añade imágenes abajo: los ajustes por defecto funcionan bien.",
    scenarioHintXhs:"✅ Listo: Xiaohongshu (RED) 3:4 vertical (1242×1656), JPG, calidad equilibrada.", scenarioHintDouyin:"✅ Listo: Douyin 9:16 vertical (1080×1920), JPG, calidad equilibrada.",
    scenarioHintCompress:"✅ Listo: tamaño original, JPG y calidad pensada para pesar poco; el archivo debería reducirse mucho.", scenarioHintAvatar:"✅ Listo: avatar cuadrado 1:1 (800×800), JPG, calidad primero.",
    scenarioHintWatermark:"✅ Listo: tamaño original. Ahora escribe tu nombre de cuenta en las opciones avanzadas; también puedes cambiar posición y opacidad.", scenarioHintCustom:"🎛️ Vale: todos los ajustes están abiertos. Tamaño, formato, calidad y marca de agua a tu gusto.",
    nextAdd:"Siguiente: toca abajo para elegir imágenes.", nextProcess:"Siguiente: toca el botón grande «Empezar a procesar».",
    step1Dot:"<span>1</span>Elegir imágenes", step2Dot:"<span>2</span>Objetivo / ajustar", step3Dot:"<span>3</span>Procesar y descargar",
    step1Title:"<span class='step'>1</span> Añadir imágenes", dropAria:"Toca para elegir imágenes o suéltalas aquí",
    dropMain:"Suelta las imágenes aquí o <span class='drop-link'>toca para elegir</span>", dropHint:"Varias a la vez · JPG / PNG / WebP / GIF y otros formatos del navegador · mejor menos de 30 MB cada una",
    fileNone:"Aún no hay imágenes.", fileSummary:"{n} imagen(es), {size} en total.", revealSettings:"Ver primero los ajustes (opcional)",
    step2Title:"<span class='step'>2</span> Objetivo / ajustar (ya elegido para ti)", presetLegend:"Ajuste de tamaño (recorte centrado, sin estirar)",
    presetOriginalT:"Tamaño original", presetOriginalD:"Solo comprimir / convertir", presetXhsT:"Xiaohongshu 3:4", presetDouyinT:"Douyin / vertical 9:16",
    presetLandscapeT:"Horizontal 16:9", presetAvatarT:"Avatar 1:1", presetCustomT:"Personalizado", presetCustomD:"Escribe tu tamaño",
    presetHint:"Consejo: con un tamaño fijo, la imagen se recorta desde el centro para llenar el marco; deja lo importante cerca del centro.",
    customW:"Ancho (px)", customH:"Alto (px)",
    advancedSummary:"Avanzado: formato, calidad, marca de agua (normalmente no hace falta tocarlo)", formatLabel:"Formato de salida (¿cuál? mira las notas)",
    formatJpg:"JPG — ideal para fotos, archivos pequeños (recomendado)", formatPng:"PNG — ideal para capturas, texto y transparencia", formatWebp:"WebP — archivos mínimos, algunas apps no lo abren",
    formatHintJpg:"JPG va bien para fotos: archivos pequeños que se abren en todas partes. Si dudas, elige JPG.",
    formatHintPng:"PNG es lo más nítido y conserva la transparencia, pero pesa más y el control de calidad no le afecta. Perfecto para capturas y texto.",
    formatHintWebp:"WebP da los archivos más pequeños, genial para la web, pero algunas apps antiguas no lo abren. Si dudas, elige JPG.",
    formatHintWebpUnsupported:"⚠️ Tu navegador no puede crear WebP, así que usaremos JPG automáticamente. Para WebP, prueba un navegador más nuevo.",
    qualityLabel:"Calidad", tierClear:"Calidad primero", tierBalanced:"Equilibrada (recomendada)", tierSmall:"Archivo mínimo",
    qualityDescClear:"Calidad primero: se ve mejor, el archivo pesa más.", qualityDescBalanced:"Equilibrada: buen equilibrio entre aspecto y tamaño; sirve para casi todo.", qualityDescSmall:"Archivo mínimo: pesa poquísimo, pero de cerca puede verse algo borroso.",
    watermarkLegend:"Marca de agua de texto (opcional; déjala vacía para ninguna)", watermarkLabel:"Texto de la marca", watermarkPlaceholder:"ej.: @tunombre",
    watermarkPosLabel:"Posición de la marca", posBR:"Abajo a la derecha", posBL:"Abajo a la izquierda", posTR:"Arriba a la derecha", posTL:"Arriba a la izquierda", posCenter:"Centro", opacityLabel:"Opacidad de la marca",
    step3Title:"<span class='step'>3</span> Procesar y descargar", processBtn:"▶ Empezar a procesar", processBtnN:"▶ Empezar a procesar ({n})",
    downloadBtn:"⬇ Descargar todo", downloadBtnN:"⬇ Descargar todo ({n})", rebatch:"Otro lote (limpiar y empezar)",
    downloadHint:"Nota: con varias imágenes procesadas, «Descargar todo» las empaqueta en un solo ZIP como prueba gratuita única la primera vez. Después, el empaquetado ZIP es una función Pro (próximamente) y la descarga vuelve a ser una a una gratis: si el navegador lo bloquea, permite varias descargas en este sitio o descárgalas por separado. El empaquetado ocurre en tu navegador; no se sube nada. Una sola imagen procesada se descarga directamente y no consume la prueba.",
    emptyState:"👆 Aún no hay imágenes. Vuelve al paso 1 y elige algunas: aquí verás el antes y el después.",
    undoText:"Se quitó una imagen.", undoBtn:"Deshacer",
    faqTitle:"Preguntas frecuentes",
    faq1Q:"¿Se suben mis imágenes?", faq1A:"No. Es una página que funciona solo en tu navegador: las imágenes viven en su memoria y desaparecen al cerrar la pestaña. Una página ya abierta sigue funcionando sin conexión.",
    faq2Q:"¿Qué tamaño uso para Xiaohongshu o Douyin?", faq2A:"Xiaohongshu (RED) suele usar 3:4 vertical (1242×1656); las portadas de Douyin, 9:16 (1080×1920); las horizontales, 16:9 (1920×1080); los avatares, 1:1 (800×800). Las reglas cambian: revisa también la guía oficial.",
    faq3Q:"¿Por qué el archivo se hizo más grande?", faq3A:"Causas típicas: el original ya estaba bien comprimido, convertiste JPG a PNG o ampliaste una imagen pequeña. Prueba bajando la calidad o usando JPG/WebP.",
    faq4Q:"¿Por qué WebP dice «no compatible»?", faq4A:"Algunos navegadores antiguos no pueden exportar WebP. La herramienta avisa y usa JPG automáticamente; un Chrome, Edge o Safari reciente suele resolverlo.",
    roadmapTitle:"Plan de herramientas", roadmapSub:"Orange Toolbox busca pequeñas molestias cotidianas al usar el ordenador y las convierte en herramientas ágiles. Las listas dicen «Disponible», las prioritarias «Siguiente tanda» y el resto «En planes». Validamos el problema antes de construir: sin botones falsos.",
    toolImageT:"Herramienta de imágenes <span class='badge badge-live'>Disponible</span>", toolImageD:"Comprime, adapta Xiaohongshu 3:4 / Douyin 9:16, convierte JPG/PNG/WebP, añade marcas de agua y procesa por lotes. Sin subidas.", toolImageBtn:"Usar la herramienta de imágenes",
    toolPdfT:"Imágenes a PDF / unir y dividir PDF <span class='badge badge-next'>Siguiente tanda</span>", toolPdfD:"Inscripciones, gastos y tareas exigen unir fotos y archivos en un PDF; los sitios actuales piden subirlos y pagar.",
    toolQrT:"Crear y leer códigos QR <span class='badge badge-next'>Siguiente tanda</span>", toolQrD:"Al hacer carteles, añadir amigos o embellecer un QR de pago, no hay una herramienta cómoda a mano.",
    toolMoneyT:"Importe en letras + impuestos de factura <span class='badge badge-next'>Siguiente tanda</span>", toolMoneyD:"Escribir importes en letras en contratos y gastos es fácil de equivocar.",
    toolTextT:"Herramientas de texto <span class='badge badge-next'>Siguiente tanda</span>", toolTextD:"Quitar duplicados de listas, contar palabras, convertir chino simplificado/tradicional, limpiar mayúsculas y formato: el pan de cada día.",
    toolIdT:"Tamaño y fondo de foto de carné <span class='badge'>En planes</span>", toolIdD:"Las fotos de exámenes e inscripciones se rechazan por tamaño o fondo incorrectos.",
    toolCsvT:"CSV: quitar duplicados y unir <span class='badge'>En planes</span>", toolCsvD:"En operaciones y comercio electrónico cuesta limpiar duplicados de listas y pedidos.", toolRenameT:"Renombrar archivos en lote <span class='badge'>En planes</span>", toolRenameD:"Nombres caóticos de fotos y materiales que cuesta encontrar (con límites de descarga del navegador, lo diremos claramente).", toolPasswordT:"Contraseñas fuertes + comprobador <span class='badge'>En planes</span>", toolPasswordD:"¿No se te ocurre una contraseña segura al registrarte? Se genera en tu dispositivo, sin subidas.", toolConvertT:"Unidades / husos horarios / marcas de tiempo <span class='badge'>En planes</span>", toolConvertD:"En comunicación internacional y desarrollo, siempre hay que buscar conversiones.", toolStitchT:"Embellecer capturas / unir imágenes largas <span class='badge'>En planes</span>", toolStitchD:"Compartir tutoriales o chats captura a captura es un fastidio.",
    roadmapNote:"¿Qué herramienta debería venir primero? Cuando se publique, deja un comentario en los Issues de GitHub: las más pedidas van primero.",
    footerMain:"<strong>Orange Toolbox</strong> · Las imágenes se procesan solo en tu navegador. Nada se sube ni se recopila.",
    footerSub:"Gratis. Revisa el resultado antes de publicar; las reglas de tamaño siguen la guía oficial de cada plataforma.",
    footerBefore:"Si esta herramienta te ayudó, puedes", footerSponsor:"apoyar al autor", footerOr:"o", footerPro:"ver la versión Pro",
    successSupportText:"🎉 ¡Listo! Esta herramienta es gratis y nunca sube tus imágenes. Si te ayudó, invita al autor a un té con leche para que el proyecto siga.", successSupportLink:"☕ Apoyar al autor", pricingTitle:"Gratis vs Pro", pricingSub:"Las funciones principales son totalmente gratis. Pro es una mejora de comodidad para usuarios frecuentes, en camino.", freeTitle:"Gratis", freePrice:"¥0 · gratis para siempre", free1:"✅ Comprimir y recortar (Xiaohongshu/Douyin/avatar)", free2:"✅ Conversión JPG / PNG / WebP", free3:"✅ Marca de agua de texto", free4:"✅ Procesamiento por lotes, descarga individual", free5:"✅ Sin subidas, sin registro, cinco idiomas", proTitle:"Pro", proPrice:"Precio de prueba ¥9.9/mes (~US$1.4) · ¥69/año (~US$9.7)", pro1:"⭐ Descarga en ZIP (una prueba gratis; Pro próximamente)", pro2:"⭐ Más plantillas de plataformas (próximamente)", pro3:"⭐ Marca de agua con logo/imagen (próximamente)", pro4:"⭐ Tamaño objetivo por lotes para muchas imágenes (próximamente)", pro5:"⭐ Ajustes guardados (próximamente)", proComing:"Pro llegará pronto", proBtnGo:"Obtener Pro (precio de prueba ¥9.9/mes)", pricingNote:"El empaquetado ZIP se puede probar una vez gratis ahora; tras la prueba seguirás pudiendo descargar las imágenes una a una gratis. Pro aún se está construyendo y validando: ahora no se cobra nada. El precio final se muestra al pagar. Apoya al autor o cuéntanos en GitHub qué función quieres más.",
    statusSkipped:"Omitido: {list}", notImage:"{name} (no es una imagen)",
    statusAdded:"✅ Se añadieron {n} imagen(es). Siguiente: revisa el objetivo de abajo y toca el botón grande «Empezar a procesar».",
    statusClear:"Limpio. Siguiente: elige el próximo lote; tus ajustes se conservan.",
    statusCustomInvalid:"Ese tamaño no parece correcto: escribe números entre 1 y 10000 y procesa de nuevo.",
    statusWebpFallback:"Tu navegador no puede crear WebP, así que usamos JPG: la imagen está bien.",
    statusActualFormat:"Tu navegador exportó en realidad {ext} (distinto de tu elección); el nombre del archivo coincide con el formato real.",
    statusProcessingAll:"Procesando {n} imagen(es), un momento…",
    statusAllDone:"🎉 ¡Todo listo ({n} imagen(es))! Siguiente: toca «Descargar todo» o descárgalas una a una.",
    statusPartial:"Terminado: {ok} de {n} salieron bien. Las que fallaron explican abajo qué hacer; corrige y vuelve a procesar.",
    statusDownloading:"Descargando {n} imagen(es) una a una… Si el navegador lo bloquea, permite varias descargas o baja cada una por separado.",
    statusZipDownloading:"🎁 Empaquetando {n} imagen(es) en un solo ZIP (tu prueba gratuita única)… Se hace en este dispositivo; no se sube nada.",
    statusZipTrialUsed:"⭐ El empaquetado ZIP es una función Pro (próximamente) y ya usaste tu prueba gratuita. Esta vez las {n} imagen(es) se descargan una a una gratis; si el navegador lo bloquea, permite varias descargas o baja cada una por separado.",
    statusZipFailed:"El empaquetado ZIP no funcionó (tu prueba gratuita no se consumió), así que las {n} imagen(es) se descargan una a una gratis. Si el navegador lo bloquea, permite varias descargas en este sitio o baja cada una por separado.",
    errUnreadable:"Esta imagen no se abre; el formato puede ser raro. Siguiente: prueba con un JPG o PNG.",
    errTooBig:"Esta imagen es enorme (más de 30 MB) y tardará. Siguiente: elige una más pequeña o espera con paciencia.",
    errExport:"Esta no se pudo procesar. Siguiente: cambia el formato (prueba JPG) y toca «Reprocesar».",
    errProcess:"Esta no se pudo procesar. Siguiente: elige un tamaño menor o prueba otra imagen.",
    fileOriginal:"Original: {dim} · {size}", fileReading:"leyendo…",
    resultCompare:"Antes {before} → Después {after} ({w} × {h}) · ",
    savePct:"{pct}% más pequeña", growPct:"{pct}% más grande (baja la calidad o prueba JPG)", sameSize:"prácticamente igual",
    btnProcessOne:"Procesar esta", btnReprocess:"Reprocesar", btnProcessing:"Procesando…", btnDownload:"⬇ Descargar", btnRemove:"Quitar",
    previewAlt:"Vista previa de {name}",
    pasteHint:"También puedes pegar: tras una captura pulsa Ctrl+V (⌘V en Mac) para añadirla. En el móvil, mantén pulsado un campo y elige Pegar.",
    exifNote:"🔒 Privacidad: al procesar, la imagen se redibuja, así que datos EXIF como ubicación y dispositivo no pasan al archivo nuevo.",
    fitLegend:"¿Y si no encaja? (Modo de ajuste)",
    fitCropT:"Recortar para llenar",
    fitCropD:"Llena el marco; los bordes pueden cortarse",
    fitPadT:"Rellenar con color",
    fitPadD:"Conserva toda la imagen; el espacio vacío lleva un color sólido",
    fitBlurT:"Fondo difuminado",
    fitBlurD:"Conserva toda la imagen; el espacio vacío lleva una copia difuminada",
    bgColorLabel:"Color de relleno",
    fitHint:"Elige relleno o fondo difuminado para no cortar cabezas ni texto; elige recortar para llenar el marco.",
    transformLegend:"¿Dirección incorrecta? Girar / voltear",
    rotateAll:"↻ Girar todo 90°",
    flipAll:"⇋ Voltear todo",
    transformHint:"También puedes girar/voltear cada imagen abajo; se aplica al procesar. Recuerda procesar de nuevo tras cambiar.",
    btnRotate:"↻ Girar",
    btnFlip:"⇋ Voltear",
    stateRotated:"Girada {deg}°",
    stateFlipped:"Volteada horizontalmente",
    targetLegend:"Comprimir a un tamaño objetivo (formularios y adjuntos)",
    targetLabel:"Tamaño objetivo (KB; 0 o vacío = sin límite)",
    targetPlaceholder:"ej. 200",
    targetOff:"Sin límite",
    targetHint:"Con un objetivo, el procesamiento individual ajusta la calidad automáticamente. Si no se puede, te diremos el mínimo posible. JPG funciona mejor.",
    targetProNote:"El tamaño objetivo por lotes es una función Pro planificada (próximamente). Por ahora procesa una a una: es gratis.",
    targetMet:"✅ Comprimida a {size}, dentro de tu objetivo de {kb} KB.",
    targetMiss:"⚠️ Lo mínimo posible es {size}, por encima de tu objetivo de {kb} KB. Prueba un tamaño menor o JPG y procesa de nuevo.",
    targetBatchNote:"ℹ️ Fue un procesamiento por lotes, así que el tamaño objetivo no se aplicó (es función Pro planificada). Procesa cada imagen por separado para usarlo gratis.",
    compareBefore:"Antes",
    compareAfter:"Después",
    compareHint:"Arrastra el control para comparar antes y después",
    free6:"✅ Pegar para añadir, girar/voltear, relleno/difuminado, KB objetivo individual, comparación antes/después",
    faq5Q:"Un formulario pide mi foto en menos de 200KB, ¿qué hago?",
    faq5A:"En el paso 2 escribe 200 en tamaño objetivo, elige JPG y procesa esa imagen. La calidad se ajusta sola para caber en 200KB; si el original es demasiado grande, te diremos el mínimo posible para reintentar con dimensiones menores."
  }
  };

  /* 2027-01-02 新增功能文案（图片转PDF / 文字金额），借鉴 Stirling-PDF、OmniTools、IT-Tools 的功能思路自研实现 */
  var I18N_EXTRA = {
    "zh-CN": { tabText:"🧾 文字/金额", pdfBtn:"📄 合成 PDF 下载", pdfBtnN:"📄 合成 PDF（{n} 页）",
      statusPdfMaking:"📄 正在把 {n} 张图片合成一个 PDF（本机生成，不上传）…", statusPdfDone:"✅ PDF 已生成并开始下载，共 {n} 页。", statusPdfFailed:"⚠️ PDF 生成失败，请先点「开始处理」再重试，或逐张下载。",
      textTitle:"文字 / 金额小工具", textSub:"金额大写、名单去重、字数统计，全在本机浏览器里算，不上传。",
      moneyTitle:"🧾 金额大写（写合同、报销用）", moneyLabel:"输入金额（元，可带小数）", copyBtn:"📋 复制大写金额", copyBtn2:"📋 复制结果",
      moneyEmpty:"输入金额后这里显示大写。", moneyInvalid:"金额不对：请输入 0 到 999999999999.99 之间的数字。",
      dedupeTitle:"✍️ 名单去重 + 字数统计", textLabel:"把名单或文字粘贴进来（一行一个）", textPlaceholder:"张三\n李四\n张三",
      dedupeBtn:"去重（保留首次出现）", textOutLabel:"处理结果",
      textStats:"共 {chars} 字 · {lines} 行 · 不重复 {uniq} 行", copied:"✅ 已复制。" },
    "zh-TW": { tabText:"🧾 文字/金額", pdfBtn:"📄 合成 PDF 下載", pdfBtnN:"📄 合成 PDF（{n} 頁）",
      statusPdfMaking:"📄 正在把 {n} 張圖片合成一個 PDF（本機生成，不上傳）…", statusPdfDone:"✅ PDF 已生成並開始下載，共 {n} 頁。", statusPdfFailed:"⚠️ PDF 生成失敗，請先點「開始處理」再重試，或逐張下載。",
      textTitle:"文字 / 金額小工具", textSub:"金額大寫、名單去重、字數統計，全在本機瀏覽器裡算，不上傳。",
      moneyTitle:"🧾 金額大寫（寫合約、報銷用）", moneyLabel:"輸入金額（元，可帶小數）", copyBtn:"📋 複製大寫金額", copyBtn2:"📋 複製結果",
      moneyEmpty:"輸入金額後這裡顯示大寫。", moneyInvalid:"金額不對：請輸入 0 到 999999999999.99 之間的數字。",
      dedupeTitle:"✍️ 名單去重 + 字數統計", textLabel:"把名單或文字貼上進來（一行一個）", textPlaceholder:"張三\n李四\n張三",
      dedupeBtn:"去重（保留首次出現）", textOutLabel:"處理結果",
      textStats:"共 {chars} 字 · {lines} 行 · 不重複 {uniq} 行", copied:"✅ 已複製。" },
    "en": { tabText:"🧾 Text/Money", pdfBtn:"📄 Download as PDF", pdfBtnN:"📄 PDF ({n} pages)",
      statusPdfMaking:"📄 Building a PDF from {n} image(s) on this device…", statusPdfDone:"✅ PDF ready, downloading ({n} pages).", statusPdfFailed:"⚠️ PDF failed. Process the images first, or download them one by one.",
      textTitle:"Text / Money tools", textSub:"Chinese amount in words, list dedupe and character count — all on this device, nothing uploaded.",
      moneyTitle:"🧾 Amount in Chinese words (contracts, expenses)", moneyLabel:"Amount (yuan, decimals ok)", copyBtn:"📋 Copy result", copyBtn2:"📋 Copy result",
      moneyEmpty:"Type an amount to see it in Chinese words.", moneyInvalid:"Enter a number between 0 and 999999999999.99.",
      dedupeTitle:"✍️ List dedupe + character count", textLabel:"Paste your list or text (one per line)", textPlaceholder:"Alice\nBob\nAlice",
      dedupeBtn:"Remove duplicates (keep first)", textOutLabel:"Result",
      textStats:"{chars} chars · {lines} lines · {uniq} unique", copied:"✅ Copied." },
    "ja": { tabText:"🧾 テキスト/金額", pdfBtn:"📄 PDFで保存", pdfBtnN:"📄 PDF（{n}ページ）",
      statusPdfMaking:"📄 {n}枚をPDFにまとめています（端末内で生成）…", statusPdfDone:"✅ PDFを作成しました（{n}ページ）。", statusPdfFailed:"⚠️ PDF作成に失敗しました。先に処理するか、1枚ずつ保存してください。",
      textTitle:"テキスト / 金額ツール", textSub:"金額の大写（中国語）、リスト重複削除、文字数カウント。すべて端末内で処理します。",
      moneyTitle:"🧾 金額大写（契約・経費精算用）", moneyLabel:"金額（元、小数可）", copyBtn:"📋 コピー", copyBtn2:"📋 コピー",
      moneyEmpty:"金額を入力すると大写が表示されます。", moneyInvalid:"0〜999999999999.99の数字を入力してください。",
      dedupeTitle:"✍️ リスト重複削除 + 文字数", textLabel:"リストやテキストを貼り付け（1行に1つ）", textPlaceholder:"田中\n佐藤\n田中",
      dedupeBtn:"重複を削除（最初を残す）", textOutLabel:"結果",
      textStats:"{chars}文字 · {lines}行 · 重複なし{uniq}行", copied:"✅ コピーしました。" },
    "es": { tabText:"🧾 Texto/Dinero", pdfBtn:"📄 Descargar PDF", pdfBtnN:"📄 PDF ({n} págs.)",
      statusPdfMaking:"📄 Creando un PDF con {n} imagen(es) en este dispositivo…", statusPdfDone:"✅ PDF listo ({n} páginas).", statusPdfFailed:"⚠️ No se pudo crear el PDF. Procesa primero o descarga una a una.",
      textTitle:"Herramientas de texto / dinero", textSub:"Importe en letras chinas, quitar duplicados y contar caracteres, todo en tu dispositivo.",
      moneyTitle:"🧾 Importe en letras chinas (contratos, gastos)", moneyLabel:"Importe (yuanes, decimales ok)", copyBtn:"📋 Copiar", copyBtn2:"📋 Copiar",
      moneyEmpty:"Escribe un importe para verlo en letras.", moneyInvalid:"Escribe un número entre 0 y 999999999999.99.",
      dedupeTitle:"✍️ Quitar duplicados + contar caracteres", textLabel:"Pega tu lista o texto (uno por línea)", textPlaceholder:"Ana\nLuis\nAna",
      dedupeBtn:"Quitar duplicados (conservar el primero)", textOutLabel:"Resultado",
      textStats:"{chars} caracteres · {lines} líneas · {uniq} únicas", copied:"✅ Copiado." }
  };
  Object.keys(I18N_EXTRA).forEach(function (lang) {
    if (!I18N[lang]) I18N[lang] = {};
    Object.keys(I18N_EXTRA[lang]).forEach(function (k) { I18N[lang][k] = I18N_EXTRA[lang][k]; });
  });
  var currentLang = "zh-CN";
  function t(key, params) {
    var dict = I18N[currentLang] || I18N["zh-CN"];
    var str = dict[key] || I18N["zh-CN"][key] || key;
    if (params) {
      Object.keys(params).forEach(function (k) {
        str = str.split("{" + k + "}").join(String(params[k]));
      });
    }
    return str;
  }
  /*I18N_END*/

  var items = []; // {id,file,url,width,height,error,processed:{blob,url,size,width,height,ext}|null,busy}
  var nextId = 1;
  var selectedPreset = { name: "original", w: 0, h: 0 };
  var fitMode = "crop"; // crop 裁剪填满 / pad 留白 / blur 模糊背景

  /* ---------- 变现链接（config.js 为空时不显示） ---------- */
  var currentSponsorUrl = "";
  var currentProUrl = "";
  function updatePricingButton() {
    if (!els.pricingProBtn) return;
    if (currentProUrl) {
      els.pricingProBtn.href = currentProUrl;
      els.pricingProBtn.target = "_blank";
      els.pricingProBtn.rel = "noopener noreferrer";
      els.pricingProBtn.removeAttribute("aria-disabled");
      els.pricingProBtn.className = "btn btn-primary btn-main pricing-pro-btn";
      els.pricingProBtn.textContent = t("proBtnGo");
    } else {
      els.pricingProBtn.href = "#";
      els.pricingProBtn.removeAttribute("target");
      els.pricingProBtn.setAttribute("aria-disabled", "true");
      els.pricingProBtn.className = "btn btn-outline btn-main pricing-pro-btn";
      els.pricingProBtn.textContent = t("proComing");
    }
  }
  function applySupportLinks(sponsorUrl, proUrl) {
    sponsorUrl = (sponsorUrl || "").trim();
    proUrl = (proUrl || "").trim();
    currentSponsorUrl = sponsorUrl;
    currentProUrl = proUrl;
    if (els.successSponsorLink && sponsorUrl) els.successSponsorLink.href = sponsorUrl;
    updatePricingButton();
    els.sponsorBtn.hidden = !sponsorUrl;
    if (sponsorUrl) els.sponsorBtn.href = sponsorUrl;
    els.proBtn.hidden = !proUrl;
    if (proUrl) els.proBtn.href = proUrl;
    els.footerSupport.hidden = !sponsorUrl;
    if (sponsorUrl) els.footerSponsorLink.href = sponsorUrl;
    els.footerProWrap.hidden = !(sponsorUrl && proUrl);
    if (proUrl) els.footerProLink.href = proUrl;
  }
  function initSupportLinks() {
    var cfg = window.APP_CONFIG || {};
    applySupportLinks(
      typeof cfg.sponsorUrl === "string" ? cfg.sponsorUrl : "",
      typeof cfg.proUrl === "string" ? cfg.proUrl : ""
    );
  }

  /* ---------- 工具函数 ---------- */
  function formatBytes(bytes) {
    if (!isFinite(bytes) || bytes < 0) return "-";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  var lastStatus = null;
  function setStatus(msg, kind) {
    lastStatus = msg ? { msg: msg, kind: kind } : null;
    els.statusMsg.textContent = msg || "";
    els.statusMsg.className = "status" + (kind ? " is-" + kind : "");
  }
  function setStatusKey(key, params, kind) {
    lastStatus = { key: key, params: params || {}, kind: kind };
    els.statusMsg.textContent = t(key, params);
    els.statusMsg.className = "status" + (kind ? " is-" + kind : "");
  }
  function refreshStatus() {
    if (lastStatus && lastStatus.key) setStatusKey(lastStatus.key, lastStatus.params, lastStatus.kind);
  }

  function extForMime(mime) {
    if (mime === "image/png") return "png";
    if (mime === "image/webp") return "webp";
    return "jpg";
  }

  function baseName(name) {
    var i = name.lastIndexOf(".");
    return (i > 0 ? name.slice(0, i) : name) || "image";
  }

  /* ---------- 纯逻辑（可单测） ---------- */
  function orientedSize(w, h, rotation) {
    return (rotation % 180 === 90) ? { w: h, h: w } : { w: w, h: h };
  }
  // 适配计算：crop 返回源裁剪区+铺满目标；pad/blur 返回整图+目标内含区
  function fitRects(srcW, srcH, dstW, dstH, mode) {
    var srcRatio = srcW / srcH, dstRatio = dstW / dstH;
    if (mode === "crop") {
      var sw = srcW, sh = srcH, sx = 0, sy = 0;
      if (srcRatio > dstRatio) { sw = Math.round(srcH * dstRatio); sx = Math.round((srcW - sw) / 2); }
      else if (srcRatio < dstRatio) { sh = Math.round(srcW / dstRatio); sy = Math.round((srcH - sh) / 2); }
      return { sx: sx, sy: sy, sw: sw, sh: sh, dx: 0, dy: 0, dw: dstW, dh: dstH };
    }
    var scale = Math.min(dstW / srcW, dstH / srcH);
    var dw = Math.max(1, Math.round(srcW * scale)), dh = Math.max(1, Math.round(srcH * scale));
    return { sx: 0, sy: 0, sw: srcW, sh: srcH, dx: Math.round((dstW - dw) / 2), dy: Math.round((dstH - dh) / 2), dw: dw, dh: dh };
  }
  function buildDownloadName(fileName, presetName, w, h, ext, targetKB) {
    var base = baseName(fileName || "image").replace(/[\s\\/:*?"<>|]+/g, "-").replace(/^-+|-+$/g, "") || "image";
    var tag = (presetName || "original").replace(/[^a-z0-9-]/gi, "");
    var name = base + "_" + tag + "_" + w + "x" + h;
    if (targetKB > 0) name += "_" + targetKB + "kb";
    return name + "." + ext;
  }
  // 二分质量逼近目标字节数：encode(q)->Promise<{size,...}>，返回达标的最高质量结果或最小结果
  function findQualityForTarget(encode, targetBytes) {
    var lo = 0.05, hi = 0.95, best = null, smallest = null, tries = 0;
    function step() {
      if (tries >= 9 || hi - lo < 0.02) {
        var pick = best || smallest;
        return Promise.resolve({ blob: pick.blob, quality: pick.quality, met: !!best, minSize: smallest.blob.size });
      }
      var q = tries === 0 ? hi : (lo + hi) / 2;
      tries++;
      return encode(q).then(function (blob) {
        if (!blob) return step();
        if (!smallest || blob.size < smallest.blob.size) smallest = { blob: blob, quality: q };
        if (blob.size <= targetBytes) {
          if (!best || q > best.quality) best = { blob: blob, quality: q };
          if (tries === 1) { // 最高质量已达标，直接用
            return { blob: blob, quality: q, met: true, minSize: blob.size };
          }
          lo = q;
        } else {
          hi = q;
        }
        return step();
      });
    }
    return step();
  }


  /* ---------- 2027-01-02 新增：金额大写 / 名单去重 / 图片合成PDF（自研实现，借鉴开源工具站功能思路） ---------- */
  function amountToChinese(input) {
    var n = Number(input);
    if (!isFinite(n) || n < 0 || n > 999999999999.99) return "";
    var digits = "零壹贰叁肆伍陆柒捌玖";
    var units = ["", "拾", "佰", "仟"];
    var bigUnits = ["", "万", "亿"];
    var cents = Math.round(n * 100);
    var intPart = Math.floor(cents / 100), jiao = Math.floor((cents % 100) / 10), fen = cents % 10;
    function section(num) {
      var s = "", zero = false;
      for (var i = 3; i >= 0; i--) {
        var d = Math.floor(num / Math.pow(10, i)) % 10;
        if (d === 0) { zero = true; }
        else {
          if (zero && s) s += "零";
          zero = false;
          s += digits[d] + units[i];
        }
      }
      return s;
    }
    var intStr = "";
    if (intPart === 0) intStr = "零";
    else {
      var parts = [];
      var tmp = intPart;
      while (tmp > 0) { parts.push(tmp % 10000); tmp = Math.floor(tmp / 10000); }
      for (var i = parts.length - 1; i >= 0; i--) {
        var sec = section(parts[i]);
        if (sec) {
          if (intStr && parts[i] < 1000) intStr += "零";
          intStr += sec + bigUnits[i];
        } else if (intStr && i > 0) {
          intStr += "零";
        }
      }
      intStr = intStr.replace(/零+$/, "");
    }
    var out = intStr + "元";
    if (jiao === 0 && fen === 0) out += "整";
    else {
      if (jiao > 0) out += digits[jiao] + "角";
      else if (intPart > 0) out += "零";
      if (fen > 0) out += digits[fen] + "分";
    }
    return out;
  }
  function dedupeLines(text) {
    var seen = {}, out = [];
    String(text || "").split(/\r?\n/).forEach(function (line) {
      var key = line.trim();
      if (!key || seen[key]) return;
      seen[key] = true;
      out.push(key);
    });
    return out;
  }
  /* pages: [{data:Uint8Array(JPEG), w, h}] -> PDF bytes（A4，一图一页，居中适配，横图用横版A4） */
  function buildPdfFromJpegs(pages) {
    if (!pages || !pages.length) throw new Error("pdf-empty");
    var enc = new TextEncoder();
    var chunks = [], offsets = [], pos = 0;
    function push(bytes) { chunks.push(bytes); pos += bytes.length; }
    function pushStr(s) { push(enc.encode(s)); }
    function objStart(id) { offsets[id] = pos; pushStr(id + " 0 obj\n"); }
    pushStr("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    var pageIds = [], contentIds = [], imageIds = [];
    var nextId = 3;
    pages.forEach(function () { pageIds.push(nextId++); contentIds.push(nextId++); imageIds.push(nextId++); });
    objStart(1); pushStr("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");
    objStart(2); pushStr("<< /Type /Pages /Kids [" + pageIds.map(function (i) { return i + " 0 R"; }).join(" ") + "] /Count " + pages.length + " >>\nendobj\n");
    pages.forEach(function (p, idx) {
      var landscape = p.w > p.h;
      var pw = landscape ? 842 : 595, ph = landscape ? 595 : 842, margin = 36;
      var scale = Math.min((pw - margin * 2) / p.w, (ph - margin * 2) / p.h);
      var dw = Math.round(p.w * scale * 100) / 100, dh = Math.round(p.h * scale * 100) / 100;
      var dx = Math.round((pw - dw) / 2 * 100) / 100, dy = Math.round((ph - dh) / 2 * 100) / 100;
      objStart(pageIds[idx]);
      pushStr("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + pw + " " + ph + "] /Resources << /XObject << /Im" + idx + " " + imageIds[idx] + " 0 R >> >> /Contents " + contentIds[idx] + " 0 R >>\nendobj\n");
      var content = "q\n" + dw + " 0 0 " + dh + " " + dx + " " + dy + " cm\n/Im" + idx + " Do\nQ\n";
      objStart(contentIds[idx]);
      pushStr("<< /Length " + content.length + " >>\nstream\n" + content + "endstream\nendobj\n");
      objStart(imageIds[idx]);
      pushStr("<< /Type /XObject /Subtype /Image /Width " + p.w + " /Height " + p.h + " /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length " + p.data.length + " >>\nstream\n");
      push(p.data);
      pushStr("\nendstream\nendobj\n");
    });
    var xrefPos = pos, total = nextId;
    var xref = "xref\n0 " + total + "\n0000000000 65535 f \n";
    for (var i = 1; i < total; i++) {
      var off = String(offsets[i] || 0);
      while (off.length < 10) off = "0" + off;
      xref += off + " 00000 n \n";
    }
    pushStr(xref + "trailer\n<< /Size " + total + " /Root 1 0 R >>\nstartxref\n" + xrefPos + "\n%%EOF\n");
    var out = new Uint8Array(pos), at = 0;
    chunks.forEach(function (c) { out.set(c, at); at += c.length; });
    return out;
  }

  /* ZIP_STORE_START：纯前端 ZIP 生成（store 不压缩、无外部库、不上传），可被脚本抽取单测。
     entries: [{name, data:Uint8Array}] -> Uint8Array（完整 .zip 字节） */
  var CRC32_TABLE = null;
  function crc32(bytes) {
    if (!CRC32_TABLE) {
      CRC32_TABLE = [];
      for (var n = 0; n < 256; n++) {
        var c = n;
        for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
        CRC32_TABLE[n] = c >>> 0;
      }
    }
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8Encode(str) {
    if (typeof TextEncoder !== "undefined") return new TextEncoder().encode(str);
    var utf8 = unescape(encodeURIComponent(str));
    var out = new Uint8Array(utf8.length);
    for (var i = 0; i < utf8.length; i++) out[i] = utf8.charCodeAt(i) & 0xFF;
    return out;
  }
  function dosDateTime(date) {
    var year = Math.min(2107, Math.max(1980, date.getFullYear()));
    return {
      time: ((date.getHours() & 0x1F) << 11) | ((date.getMinutes() & 0x3F) << 5) | ((Math.floor(date.getSeconds() / 2)) & 0x1F),
      date: (((year - 1980) & 0x7F) << 9) | (((date.getMonth() + 1) & 0x0F) << 5) | (date.getDate() & 0x1F)
    };
  }
  // ZIP 内重名时自动加 -2、-3…，避免解压时互相覆盖；只保留文件名部分，防路径穿越
  function dedupeZipEntryNames(names) {
    var seen = {};
    return names.map(function (name) {
      var clean = String(name || "image").replace(/\\/g, "/").split("/").pop() || "image";
      if (!seen[clean]) { seen[clean] = true; return clean; }
      var dot = clean.lastIndexOf(".");
      var stem = dot > 0 ? clean.slice(0, dot) : clean;
      var ext = dot > 0 ? clean.slice(dot) : "";
      var i = 2, candidate = stem + "-" + i + ext;
      while (seen[candidate]) { i++; candidate = stem + "-" + i + ext; }
      seen[candidate] = true;
      return candidate;
    });
  }
  function buildZipStore(entries, date) {
    if (!entries || !entries.length) throw new Error("zip-empty");
    if (entries.length > 65535) throw new Error("zip-too-many");
    var dt = dosDateTime(date || new Date());
    var names = dedupeZipEntryNames(entries.map(function (e) { return e.name; }));
    var prepared = entries.map(function (entry, i) {
      var data = entry.data instanceof Uint8Array ? entry.data : new Uint8Array(entry.data);
      if (data.length > 0xFFFFFFFF) throw new Error("zip-too-large");
      var nameBytes = utf8Encode(names[i]);
      if (nameBytes.length > 0xFFFF) throw new Error("zip-name-too-long");
      return { nameBytes: nameBytes, data: data, crc: crc32(data), offset: 0 };
    });
    var total = 22; // 结尾记录 EOCD
    prepared.forEach(function (e) { total += 30 + e.nameBytes.length + e.data.length + 46 + e.nameBytes.length; });
    if (total > 0xFFFFFFFF) throw new Error("zip-too-large");
    var out = new Uint8Array(total);
    var view = new DataView(out.buffer);
    var offset = 0;
    prepared.forEach(function (e) {
      e.offset = offset;
      view.setUint32(offset, 0x04034B50, true);      // 本地文件头签名 PK\x03\x04
      view.setUint16(offset + 4, 20, true);          // 解压所需版本
      view.setUint16(offset + 6, 0x0800, true);      // 标志：文件名 UTF-8
      view.setUint16(offset + 8, 0, true);           // 压缩方式 0 = store 不压缩
      view.setUint16(offset + 10, dt.time, true);
      view.setUint16(offset + 12, dt.date, true);
      view.setUint32(offset + 14, e.crc, true);
      view.setUint32(offset + 18, e.data.length, true); // 压缩后大小（store 与原大小相同）
      view.setUint32(offset + 22, e.data.length, true); // 原始大小
      view.setUint16(offset + 26, e.nameBytes.length, true);
      view.setUint16(offset + 28, 0, true);          // 扩展字段长度
      out.set(e.nameBytes, offset + 30);
      out.set(e.data, offset + 30 + e.nameBytes.length);
      offset += 30 + e.nameBytes.length + e.data.length;
    });
    var centralStart = offset;
    prepared.forEach(function (e) {
      view.setUint32(offset, 0x02014B50, true);      // 中央目录签名 PK\x01\x02
      view.setUint16(offset + 4, 20, true);          // 制作版本
      view.setUint16(offset + 6, 20, true);          // 解压所需版本
      view.setUint16(offset + 8, 0x0800, true);      // 标志：文件名 UTF-8
      view.setUint16(offset + 10, 0, true);          // store
      view.setUint16(offset + 12, dt.time, true);
      view.setUint16(offset + 14, dt.date, true);
      view.setUint32(offset + 16, e.crc, true);
      view.setUint32(offset + 20, e.data.length, true);
      view.setUint32(offset + 24, e.data.length, true);
      view.setUint16(offset + 28, e.nameBytes.length, true);
      view.setUint16(offset + 30, 0, true);          // 扩展字段
      view.setUint16(offset + 32, 0, true);          // 注释
      view.setUint16(offset + 34, 0, true);          // 起始磁盘
      view.setUint16(offset + 36, 0, true);          // 内部属性
      view.setUint32(offset + 38, 0, true);          // 外部属性
      view.setUint32(offset + 42, e.offset, true);   // 本地文件头偏移
      out.set(e.nameBytes, offset + 46);
      offset += 46 + e.nameBytes.length;
    });
    view.setUint32(offset, 0x06054B50, true);        // 结尾记录签名 PK\x05\x06
    view.setUint16(offset + 4, 0, true);
    view.setUint16(offset + 6, 0, true);
    view.setUint16(offset + 8, prepared.length, true);
    view.setUint16(offset + 10, prepared.length, true);
    view.setUint32(offset + 12, offset - centralStart, true); // 中央目录大小
    view.setUint32(offset + 16, centralStart, true);          // 中央目录偏移
    view.setUint16(offset + 20, 0, true);                     // 注释长度
    return out;
  }
  /* ZIP_STORE_END */

  if (typeof window !== "undefined") {
    window.__orangeToolboxTest = { orientedSize: orientedSize, fitRects: fitRects, buildDownloadName: buildDownloadName, findQualityForTarget: findQualityForTarget, crc32: crc32, dedupeZipEntryNames: dedupeZipEntryNames, buildZipStore: buildZipStore, amountToChinese: amountToChinese, dedupeLines: dedupeLines, buildPdfFromJpegs: buildPdfFromJpegs };
  }

  // 检测浏览器是否支持导出 WebP
  var webpSupported = null;
  function supportsWebP() {
    if (webpSupported !== null) return webpSupported;
    try {
      var c = document.createElement("canvas");
      c.width = 1; c.height = 1;
      webpSupported = c.toDataURL("image/webp").indexOf("data:image/webp") === 0;
    } catch (e) {
      webpSupported = false;
    }
    return webpSupported;
  }

  function updateFormatHint() {
    var mime = els.formatSelect.value;
    if (mime === "image/webp" && !supportsWebP()) {
      els.formatHint.textContent = t("formatHintWebpUnsupported");
    } else if (mime === "image/png") {
      els.formatHint.textContent = t("formatHintPng");
    } else if (mime === "image/webp") {
      els.formatHint.textContent = t("formatHintWebp");
    } else {
      els.formatHint.textContent = t("formatHintJpg");
    }
  }

  /* ---------- 添加图片 ---------- */
  function loadImageSize(url) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve({ width: img.naturalWidth, height: img.naturalHeight }); };
      img.onerror = function () { reject(new Error("errUnreadable")); };
      img.src = url;
    });
  }

  function addFiles(fileList) {
    var files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    var added = 0, skipped = [];
    files.forEach(function (file) {
      if (!file.type || file.type.indexOf("image/") !== 0) {
        skipped.push(t("notImage", { name: file.name }));
        return;
      }
      var item = {
        id: nextId++, file: file, url: URL.createObjectURL(file),
        width: 0, height: 0, errorKey: "", processed: null, busy: false, rotation: 0, flip: false
      };
      if (file.size > MAX_FILE_BYTES) {
        item.errorKey = "errTooBig";
      }
      items.push(item);
      added++;
      loadImageSize(item.url).then(function (size) {
        item.width = size.width; item.height = size.height;
        render();
      }).catch(function (err) {
        item.errorKey = err.message;
        render();
      });
    });
    render();
    if (skipped.length) {
      setStatusKey("statusSkipped", { list: skipped.join("、") }, "warn");
    } else if (added) {
      setStatusKey("statusAdded", { n: added }, "ok");
    }
  }

  /* ---------- 渲染列表 ---------- */
  function render() {
    var has = items.length > 0;
    var doneCount = items.filter(function (it) { return !!it.processed; }).length;
    var allDone = has && doneCount === items.length;
    els.emptyState.hidden = has;
    els.processAllBtn.disabled = !has;
    els.clearBtn.disabled = !has;
    els.downloadAllBtn.disabled = !doneCount;
    if (els.downloadPdfBtn) { els.downloadPdfBtn.disabled = !has; els.downloadPdfBtn.textContent = has ? t("pdfBtnN", { n: items.length }) : t("pdfBtn"); }
    // 渐进展示：没选图片前不堆设置；选了图才展开第 2、3 步
    els.settingsPanel.hidden = !(has || settingsRevealed);
    els.processPanel.hidden = !has;
    els.revealSettingsBtn.hidden = has || settingsRevealed;
    // 主按钮随进度切换：先突出「开始处理」，处理完突出「下载全部」
    els.processAllBtn.textContent = has ? t("processBtnN", { n: items.length }) : t("processBtn");
    els.downloadAllBtn.textContent = doneCount ? t("downloadBtnN", { n: doneCount }) : t("downloadBtn");
    els.processAllBtn.className = "btn btn-main " + (allDone ? "btn-outline" : "btn-primary");
    els.downloadAllBtn.className = "btn btn-main " + (allDone ? "btn-primary" : "btn-outline");
    els.mobileProcessBtn.textContent = els.processAllBtn.textContent;
    els.mobileDownloadBtn.textContent = els.downloadAllBtn.textContent;
    els.mobileProcessBtn.disabled = !has;
    els.mobileDownloadBtn.disabled = !doneCount;
    els.mobileProcessBtn.className = "btn btn-main " + (allDone ? "btn-outline" : "btn-primary");
    els.mobileDownloadBtn.className = "btn btn-main " + (allDone ? "btn-primary" : "btn-outline");
    els.successSupport.hidden = !(allDone && currentSponsorUrl);
    var showBar = has && currentView === "image";
    els.mobileActionBar.hidden = !showBar;
    if (document.body && document.body.classList) document.body.classList.toggle("has-mobile-bar", showBar);
    updateStepDots(has, doneCount, allDone);
    if (!has) {
      els.fileSummary.textContent = t("fileNone");
    } else {
      var total = items.reduce(function (s, it) { return s + it.file.size; }, 0);
      els.fileSummary.textContent = t("fileSummary", { n: items.length, size: formatBytes(total) });
    }

    els.fileList.innerHTML = "";
    items.forEach(function (item) {
      var li = document.createElement("li");
      li.className = "file-item";

      var img = document.createElement("img");
      img.className = "file-thumb";
      img.src = item.processed ? item.processed.url : item.url;
      img.alt = t("previewAlt", { name: item.file.name });
      li.appendChild(img);

      var main = document.createElement("div");
      main.className = "file-main";

      var name = document.createElement("p");
      name.className = "file-name";
      name.textContent = item.file.name;
      main.appendChild(name);

      var meta = document.createElement("p");
      meta.className = "file-meta";
      var stateBits = [];
      if (item.rotation) stateBits.push(t("stateRotated", { deg: item.rotation }));
      if (item.flip) stateBits.push(t("stateFlipped"));
      meta.textContent = t("fileOriginal", {
        dim: item.width ? item.width + " × " + item.height : t("fileReading"),
        size: formatBytes(item.file.size)
      }) + (stateBits.length ? " · " + stateBits.join(" · ") : "");
      main.appendChild(meta);

      if (item.errorKey) {
        var err = document.createElement("p");
        err.className = "file-error";
        err.textContent = t(item.errorKey);
        main.appendChild(err);
      }

      if (item.processed) {
        var p = item.processed;
        var diff = item.file.size - p.size;
        var pct = item.file.size ? Math.abs(diff / item.file.size * 100) : 0;
        var result = document.createElement("p");
        result.className = "file-result";
        var span = document.createElement("span");
        if (diff > 0) {
          span.className = "save";
          span.textContent = t("savePct", { pct: pct.toFixed(1) });
        } else if (diff < 0) {
          span.className = "grow";
          span.textContent = t("growPct", { pct: pct.toFixed(1) });
        } else {
          span.textContent = t("sameSize");
        }
        result.textContent = t("resultCompare", { before: formatBytes(item.file.size), after: formatBytes(p.size), w: p.width, h: p.height });
        result.appendChild(span);
        main.appendChild(result);
        if (p.targetKB > 0) {
          var tn = document.createElement("p");
          tn.className = "target-note " + (p.targetMet ? "is-met" : "is-miss");
          tn.textContent = p.targetMet
            ? t("targetMet", { size: formatBytes(p.size), kb: p.targetKB })
            : t("targetMiss", { size: formatBytes(p.minSize || p.size), kb: p.targetKB });
          main.appendChild(tn);
        }
        // 处理前后对比滑杆
        var cmp = document.createElement("div");
        cmp.className = "compare";
        cmp.style.aspectRatio = p.width + " / " + p.height;
        var afterImg = document.createElement("img");
        afterImg.className = "compare-after";
        afterImg.src = p.url;
        afterImg.alt = t("compareAfter");
        var beforeImg = document.createElement("img");
        beforeImg.className = "compare-before";
        beforeImg.src = item.url;
        beforeImg.alt = t("compareBefore");
        var labB = document.createElement("span");
        labB.className = "compare-label is-before";
        labB.textContent = t("compareBefore");
        var labA = document.createElement("span");
        labA.className = "compare-label is-after";
        labA.textContent = t("compareAfter");
        var line = document.createElement("div");
        line.className = "compare-line";
        var range = document.createElement("input");
        range.type = "range";
        range.min = "0"; range.max = "100"; range.value = "50";
        range.className = "compare-range";
        range.setAttribute("aria-label", t("compareHint"));
        range.addEventListener("input", function () {
          var v = parseInt(range.value, 10);
          beforeImg.style.clipPath = "inset(0 " + (100 - v) + "% 0 0)";
          line.style.left = v + "%";
        });
        cmp.appendChild(afterImg);
        cmp.appendChild(beforeImg);
        cmp.appendChild(labB);
        cmp.appendChild(labA);
        cmp.appendChild(line);
        cmp.appendChild(range);
        main.appendChild(cmp);
      }

      var actions = document.createElement("div");
      actions.className = "file-actions";

      var processBtn = document.createElement("button");
      processBtn.type = "button";
      processBtn.className = "btn btn-outline btn-small";
      processBtn.textContent = item.busy ? t("btnProcessing") : (item.processed ? t("btnReprocess") : t("btnProcessOne"));
      processBtn.disabled = item.busy || !item.width;
      processBtn.addEventListener("click", function () { processItem(item); });
      actions.appendChild(processBtn);

      var rotateBtn = document.createElement("button");
      rotateBtn.type = "button";
      rotateBtn.className = "btn btn-outline btn-small";
      rotateBtn.textContent = t("btnRotate");
      rotateBtn.disabled = item.busy || !item.width;
      rotateBtn.addEventListener("click", function () { rotateItem(item); });
      actions.appendChild(rotateBtn);

      var flipBtn = document.createElement("button");
      flipBtn.type = "button";
      flipBtn.className = "btn btn-outline btn-small";
      flipBtn.textContent = t("btnFlip");
      flipBtn.disabled = item.busy || !item.width;
      flipBtn.addEventListener("click", function () { flipItem(item); });
      actions.appendChild(flipBtn);

      if (item.processed) {
        var dl = document.createElement("a");
        dl.className = "btn btn-primary btn-small";
        dl.href = item.processed.url;
        dl.download = buildDownloadName(item.file.name, item.processed.presetName, item.processed.width, item.processed.height, item.processed.ext, item.processed.targetKB);
        dl.textContent = t("btnDownload");
        actions.appendChild(dl);
      }

      var removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "btn btn-ghost btn-small";
      removeBtn.textContent = t("btnRemove");
      removeBtn.addEventListener("click", function () { removeItem(item); });
      actions.appendChild(removeBtn);

      main.appendChild(actions);
      li.appendChild(main);
      els.fileList.appendChild(li);
    });
  }

  function clearProcessed(item) {
    if (item.processed) { URL.revokeObjectURL(item.processed.url); item.processed = null; }
  }
  function rotateItem(item) {
    item.rotation = (item.rotation + 90) % 360;
    clearProcessed(item);
    render();
  }
  function flipItem(item) {
    item.flip = !item.flip;
    clearProcessed(item);
    render();
  }

  function removeItem(item) {
    var idx = items.indexOf(item);
    items = items.filter(function (it) { return it !== item; });
    if (lastRemoved) { // 上一张的恢复机会过期，释放它
      URL.revokeObjectURL(lastRemoved.item.url);
      if (lastRemoved.item.processed) URL.revokeObjectURL(lastRemoved.item.processed.url);
    }
    lastRemoved = { item: item, index: idx };
    els.undoBar.hidden = false;
    if (undoTimer) clearTimeout(undoTimer);
    undoTimer = setTimeout(function () {
      if (lastRemoved && lastRemoved.item === item) {
        URL.revokeObjectURL(item.url);
        if (item.processed) URL.revokeObjectURL(item.processed.url);
        lastRemoved = null;
        els.undoBar.hidden = true;
      }
    }, 10000);
    render();
  }

  /* ---------- 处理逻辑 ---------- */
  function targetSize(item) {
    if (selectedPreset.name === "original") {
      return orientedSize(item.width, item.height, item.rotation || 0);
    }
    if (selectedPreset.name === "custom") {
      var w = parseInt(els.customW.value, 10);
      var h = parseInt(els.customH.value, 10);
      if (!w || !h || w < 1 || h < 1 || w > 10000 || h > 10000) return null;
      return { w: w, h: h };
    }
    return { w: selectedPreset.w, h: selectedPreset.h };
  }

  function drawWatermark(ctx, w, h) {
    var text = els.watermarkText.value.trim();
    if (!text) return;
    var opacity = parseInt(els.watermarkOpacity.value, 10) / 100;
    var fontSize = Math.max(16, Math.round(Math.min(w, h) * 0.045));
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.font = "600 " + fontSize + "px -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.textBaseline = "middle";
    var pad = Math.round(fontSize * 0.7);
    var tw = ctx.measureText(text).width;
    var x, y;
    var pos = els.watermarkPos.value;
    if (pos === "bottom-left") { ctx.textAlign = "left"; x = pad; y = h - pad - fontSize / 2; }
    else if (pos === "top-right") { ctx.textAlign = "right"; x = w - pad; y = pad + fontSize / 2; }
    else if (pos === "top-left") { ctx.textAlign = "left"; x = pad; y = pad + fontSize / 2; }
    else if (pos === "center") { ctx.textAlign = "center"; x = w / 2; y = h / 2; }
    else { ctx.textAlign = "right"; x = w - pad; y = h - pad - fontSize / 2; }
    void tw;
    // 深色描边 + 白字，在深浅背景上都可读
    ctx.lineWidth = Math.max(2, fontSize / 8);
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.strokeText(text, x, y);
    ctx.fillStyle = "#ffffff";
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  function processItem(item, fromBatch) {
    if (!item.width) return Promise.resolve(false);
    var target = targetSize(item);
    if (!target) {
      setStatusKey("statusCustomInvalid", {}, "warn");
      return Promise.resolve(false);
    }
    item.busy = true;
    render();

    var mime = els.formatSelect.value;
    var fellBack = false;
    if (mime === "image/webp" && !supportsWebP()) {
      mime = "image/jpeg";
      fellBack = true;
    }
    var quality = parseInt(els.qualityRange.value, 10) / 100;
    var targetKB = parseInt(els.targetKB.value, 10) || 0;
    // 批量目标大小是 Pro 规划功能：批量时不生效（已在界面如实说明），逐张处理免费可用
    var applyTarget = targetKB > 0 && !(fromBatch && items.length > 1);
    var presetName = selectedPreset.name;
    var mode = presetName === "original" ? "crop" : fitMode;
    var bg = els.bgColor.value || "#ffffff";

    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        try {
          // 1) 先按旋转/翻转生成方向正确的源画布（canvas 重绘天然不带 EXIF）
          var os = orientedSize(item.width, item.height, item.rotation || 0);
          var src = document.createElement("canvas");
          src.width = os.w; src.height = os.h;
          var sctx = src.getContext("2d");
          sctx.translate(os.w / 2, os.h / 2);
          sctx.rotate((item.rotation || 0) * Math.PI / 180);
          if (item.flip) sctx.scale(-1, 1);
          sctx.drawImage(img, -item.width / 2, -item.height / 2);

          // 2) 按适配方式绘制到目标画布
          var canvas = document.createElement("canvas");
          canvas.width = target.w;
          canvas.height = target.h;
          var ctx = canvas.getContext("2d");
          if (mime === "image/jpeg" || mode === "pad") {
            ctx.fillStyle = mode === "pad" ? bg : "#ffffff";
            ctx.fillRect(0, 0, target.w, target.h);
          }
          var r = fitRects(os.w, os.h, target.w, target.h, mode);
          if (mode === "blur") {
            // 模糊背景：先把裁剪填满的图缩到很小再放大，得到柔和模糊（不依赖 ctx.filter，兼容旧 Safari）
            var cropR = fitRects(os.w, os.h, target.w, target.h, "crop");
            var tiny = document.createElement("canvas");
            tiny.width = Math.max(8, Math.round(target.w / 28));
            tiny.height = Math.max(8, Math.round(target.h / 28));
            tiny.getContext("2d").drawImage(src, cropR.sx, cropR.sy, cropR.sw, cropR.sh, 0, 0, tiny.width, tiny.height);
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(tiny, 0, 0, target.w, target.h);
            ctx.fillStyle = "rgba(0,0,0,0.08)";
            ctx.fillRect(0, 0, target.w, target.h);
          }
          ctx.drawImage(src, r.sx, r.sy, r.sw, r.sh, r.dx, r.dy, r.dw, r.dh);
          drawWatermark(ctx, target.w, target.h);

          function encode(q) {
            return new Promise(function (res) {
              canvas.toBlob(function (blob) { res(blob); }, mime, q);
            });
          }
          function finish(blob, targetInfo) {
            item.busy = false;
            if (!blob) {
              item.errorKey = "errExport";
              render();
              resolve(false);
              return;
            }
            // 个别浏览器对不支持的格式会静默回退为 PNG，这里如实标注实际格式
            var actualMime = blob.type || mime;
            if (item.processed) URL.revokeObjectURL(item.processed.url);
            item.processed = {
              blob: blob,
              url: URL.createObjectURL(blob),
              size: blob.size,
              width: target.w,
              height: target.h,
              ext: extForMime(actualMime),
              presetName: presetName,
              targetKB: applyTarget ? targetKB : 0,
              targetMet: targetInfo ? targetInfo.met : false,
              minSize: targetInfo ? targetInfo.minSize : blob.size
            };
            if (item.file.size <= MAX_FILE_BYTES) item.errorKey = "";
            render();
            if (fellBack) {
              setStatusKey("statusWebpFallback", {}, "warn");
            } else if (actualMime !== mime) {
              setStatusKey("statusActualFormat", { ext: extForMime(actualMime).toUpperCase() }, "warn");
            }
            resolve(true);
          }

          if (applyTarget && mime !== "image/png") {
            findQualityForTarget(encode, targetKB * 1024).then(function (info) {
              finish(info.blob, info);
            });
          } else if (applyTarget) {
            // PNG 无质量参数，只能如实报告能否达标
            encode(quality).then(function (blob) {
              finish(blob, blob ? { met: blob.size <= targetKB * 1024, minSize: blob.size } : null);
            });
          } else {
            encode(quality).then(function (blob) { finish(blob, null); });
          }
        } catch (e) {
          item.busy = false;
          item.errorKey = "errProcess";
          render();
          resolve(false);
        }
      };
      img.onerror = function () {
        item.busy = false;
        item.errorKey = "errUnreadable";
        render();
        resolve(false);
      };
      img.src = item.url;
    });
  }

  function processAll() {
    if (!items.length) return;
    els.processAllBtn.disabled = true;
    setStatusKey("statusProcessingAll", { n: items.length });
    var chain = Promise.resolve();
    var okCount = 0;
    items.slice().forEach(function (item) {
      chain = chain.then(function () {
        return processItem(item, true).then(function (ok) { if (ok) okCount++; });
      });
    });
    chain.then(function () {
      render();
      var batchTargetSkipped = (parseInt(els.targetKB.value, 10) || 0) > 0 && items.length > 1;
      if (okCount === items.length && batchTargetSkipped) {
        setStatusKey("targetBatchNote", {}, "warn");
      } else if (okCount === items.length) {
        setStatusKey("statusAllDone", { n: okCount }, "ok");
      } else {
        setStatusKey("statusPartial", { ok: okCount, n: items.length }, "warn");
      }
    });
  }

  /* ---------- 下载全部：多张时 ZIP 打包免费体验一次，之后逐张免费下载 ---------- */
  var ZIP_TRIAL_KEY = "orangeToolbox.zipTrialUsed.v1";
  var zipTrialUsedInMemory = false; // localStorage 不可用（隐私模式等）时至少本页内只体验一次
  var zipPacking = false;
  function hasUsedZipTrial() {
    if (zipTrialUsedInMemory) return true;
    try { return window.localStorage.getItem(ZIP_TRIAL_KEY) === "1"; }
    catch (e) { return false; }
  }
  function markZipTrialUsed() {
    zipTrialUsedInMemory = true;
    try { window.localStorage.setItem(ZIP_TRIAL_KEY, "1"); } catch (e) { /* 存不下时靠内存标记 */ }
  }
  function triggerDownload(url, name) {
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function downloadOneByOne(done) {
    done.forEach(function (item, i) {
      setTimeout(function () {
        triggerDownload(item.processed.url,
          buildDownloadName(item.file.name, item.processed.presetName, item.processed.width, item.processed.height, item.processed.ext, item.processed.targetKB));
      }, i * 450);
    });
  }
  function blobToBytes(blob) {
    if (blob.arrayBuffer) {
      return blob.arrayBuffer().then(function (buf) { return new Uint8Array(buf); });
    }
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(new Uint8Array(reader.result)); };
      reader.onerror = function () { reject(reader.error || new Error("read-failed")); };
      reader.readAsArrayBuffer(blob);
    });
  }
  function zipDownloadName() {
    var d = new Date();
    function pad2(n) { return (n < 10 ? "0" : "") + n; }
    return "orange-toolbox-images-" + d.getFullYear() + pad2(d.getMonth() + 1) + pad2(d.getDate()) +
      "-" + pad2(d.getHours()) + pad2(d.getMinutes()) + pad2(d.getSeconds()) + ".zip";
  }
  function downloadAll() {
    var done = items.filter(function (it) { return !!it.processed; });
    if (!done.length || zipPacking) return;
    if (done.length === 1) { // 只处理好 1 张：直接下载，不消耗 ZIP 免费体验
      setStatusKey("statusDownloading", { n: 1 });
      downloadOneByOne(done);
      return;
    }
    if (hasUsedZipTrial()) { // 体验已用过：提示 Pro 即将推出，回退逐张免费下载
      setStatusKey("statusZipTrialUsed", { n: done.length }, "warn");
      downloadOneByOne(done);
      return;
    }
    // 首次多张下载：本机打包成一个 ZIP（store 方式，不上传），成功后才记为已体验
    zipPacking = true;
    els.downloadAllBtn.disabled = true;
    els.mobileDownloadBtn.disabled = true;
    setStatusKey("statusZipDownloading", { n: done.length }, "ok");
    Promise.all(done.map(function (item) {
      return blobToBytes(item.processed.blob).then(function (data) {
        return {
          name: buildDownloadName(item.file.name, item.processed.presetName, item.processed.width, item.processed.height, item.processed.ext, item.processed.targetKB),
          data: data
        };
      });
    })).then(function (entries) {
      var zipBytes = buildZipStore(entries, new Date());
      var zipUrl = URL.createObjectURL(new Blob([zipBytes], { type: "application/zip" }));
      triggerDownload(zipUrl, zipDownloadName());
      markZipTrialUsed();
      setTimeout(function () { URL.revokeObjectURL(zipUrl); }, 60000);
    }).catch(function () {
      // 打包失败不消耗体验，改回逐张免费下载，用户不白等
      setStatusKey("statusZipFailed", { n: done.length }, "warn");
      downloadOneByOne(done);
    }).then(function () {
      zipPacking = false;
      render();
    });
  }


  /* ---------- 图片合成 PDF（处理过的用处理结果，没处理的用原图） ---------- */
  var pdfMaking = false;
  function blobToJpegPage(blob) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(blob);
      var img = new Image();
      img.onload = function () {
        try {
          var maxSide = 2480, scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * scale)), h = Math.max(1, Math.round(img.naturalHeight * scale));
          var canvas = document.createElement("canvas");
          canvas.width = w; canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          URL.revokeObjectURL(url);
          canvas.toBlob(function (jpg) {
            if (!jpg) { reject(new Error("jpeg-failed")); return; }
            blobToBytes(jpg).then(function (data) { resolve({ data: data, w: w, h: h }); }, reject);
          }, "image/jpeg", 0.88);
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error("img-load-failed")); };
      img.src = url;
    });
  }
  function downloadPdf() {
    if (!items.length || pdfMaking) return;
    pdfMaking = true;
    if (els.downloadPdfBtn) els.downloadPdfBtn.disabled = true;
    setStatusKey("statusPdfMaking", { n: items.length }, "ok");
    var chain = Promise.resolve(), pages = [];
    items.forEach(function (item) {
      chain = chain.then(function () {
        return blobToJpegPage(item.processed ? item.processed.blob : item.file).then(function (p) { pages.push(p); });
      });
    });
    chain.then(function () {
      var bytes = buildPdfFromJpegs(pages);
      var url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
      triggerDownload(url, zipDownloadName().replace(/\.zip$/, ".pdf").replace("images", "pdf"));
      setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
      setStatusKey("statusPdfDone", { n: pages.length }, "ok");
    }).catch(function () {
      setStatusKey("statusPdfFailed", {}, "warn");
    }).then(function () { pdfMaking = false; render(); });
  }
  if (els.downloadPdfBtn) els.downloadPdfBtn.addEventListener("click", downloadPdf);

  /* ---------- 文字/金额小工具 ---------- */
  function copyText(text, btn) {
    function done() { if (btn) { var old = btn.textContent; btn.textContent = t("copied"); setTimeout(function () { btn.textContent = old; }, 1500); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {});
    }
  }
  function initTextTools() {
    var moneyInput = document.getElementById("moneyInput");
    var moneyOut = document.getElementById("moneyOut");
    var moneyCopyBtn = document.getElementById("moneyCopyBtn");
    var textInput = document.getElementById("textInput");
    var textOutput = document.getElementById("textOutput");
    var textStats = document.getElementById("textStats");
    var dedupeBtn = document.getElementById("dedupeBtn");
    var textCopyBtn = document.getElementById("textCopyBtn");
    if (!moneyInput || !textInput) return;
    function updateMoney() {
      var v = moneyInput.value.trim();
      if (!v) { moneyOut.textContent = t("moneyEmpty"); return; }
      var out = amountToChinese(v);
      moneyOut.textContent = out || t("moneyInvalid");
    }
    function updateStats() {
      var text = textInput.value;
      var lines = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
      textStats.textContent = t("textStats", { chars: text.replace(/\s/g, "").length, lines: lines.length, uniq: dedupeLines(text).length });
    }
    moneyInput.addEventListener("input", updateMoney);
    textInput.addEventListener("input", updateStats);
    dedupeBtn.addEventListener("click", function () {
      textOutput.value = dedupeLines(textInput.value).join("\n");
      updateStats();
    });
    moneyCopyBtn.addEventListener("click", function () {
      var out = amountToChinese(moneyInput.value.trim());
      if (out) copyText(out, moneyCopyBtn);
    });
    textCopyBtn.addEventListener("click", function () {
      if (textOutput.value) copyText(textOutput.value, textCopyBtn);
    });
    updateMoney(); updateStats();
    window.__orangeRefreshTextTools = function () { updateMoney(); updateStats(); };
  }

  /* ---------- 事件绑定 ---------- */
  els.dropZone.addEventListener("click", function () { els.fileInput.click(); });
  els.dropZone.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); els.fileInput.click(); }
  });
  els.fileInput.addEventListener("change", function () {
    addFiles(els.fileInput.files);
    els.fileInput.value = ""; // 允许重复选择同一文件
  });
  ["dragenter", "dragover"].forEach(function (ev) {
    els.dropZone.addEventListener(ev, function (e) {
      e.preventDefault();
      els.dropZone.classList.add("is-dragover");
    });
  });
  ["dragleave", "drop"].forEach(function (ev) {
    els.dropZone.addEventListener(ev, function (e) {
      e.preventDefault();
      els.dropZone.classList.remove("is-dragover");
    });
  });
  els.dropZone.addEventListener("drop", function (e) {
    if (e.dataTransfer) addFiles(e.dataTransfer.files);
  });
  // 防止拖到页面其他位置时浏览器直接打开图片
  ["dragover", "drop"].forEach(function (ev) {
    document.addEventListener(ev, function (e) { e.preventDefault(); });
  });

  function updateFitUI() {
    els.fitFieldset.hidden = selectedPreset.name === "original";
    els.bgColorRow.hidden = fitMode !== "pad";
    Array.prototype.forEach.call(els.fitGrid.querySelectorAll(".fit-mode"), function (b) {
      var active = b.getAttribute("data-fit") === fitMode;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-checked", active ? "true" : "false");
    });
  }
  els.fitGrid.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".fit-mode") : null;
    if (!btn) return;
    fitMode = btn.getAttribute("data-fit");
    updateFitUI();
    saveSettings();
  });
  els.bgColor.addEventListener("input", saveSettings);
  els.rotateAllBtn.addEventListener("click", function () {
    items.forEach(function (item) { item.rotation = (item.rotation + 90) % 360; clearProcessed(item); });
    render();
  });
  els.flipAllBtn.addEventListener("click", function () {
    items.forEach(function (item) { item.flip = !item.flip; clearProcessed(item); });
    render();
  });
  els.targetKB.addEventListener("input", saveSettings);
  Array.prototype.forEach.call(document.querySelectorAll(".target-chip"), function (chip) {
    chip.addEventListener("click", function () {
      var v = parseInt(chip.getAttribute("data-target-kb"), 10) || 0;
      els.targetKB.value = v ? String(v) : "";
      saveSettings();
    });
  });
  // 剪贴板粘贴添加图片（截图后 Ctrl+V / ⌘V）
  document.addEventListener("paste", function (e) {
    var tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (!e.clipboardData) return;
    var files = [];
    var list = e.clipboardData.files;
    if (list && list.length) {
      files = Array.prototype.slice.call(list).filter(function (f) { return f.type && f.type.indexOf("image/") === 0; });
    }
    if (!files.length && e.clipboardData.items) {
      Array.prototype.forEach.call(e.clipboardData.items, function (it) {
        if (it.kind === "file" && it.type && it.type.indexOf("image/") === 0) {
          var f = it.getAsFile();
          if (f) files.push(f);
        }
      });
    }
    if (!files.length) return;
    e.preventDefault();
    var stamp = new Date();
    var pad2 = function (n) { return (n < 10 ? "0" : "") + n; };
    var named = files.map(function (f, i) {
      if (f.name && f.name !== "image.png") return f;
      var ext = extForMime(f.type);
      var name = "pasted-" + stamp.getFullYear() + pad2(stamp.getMonth() + 1) + pad2(stamp.getDate()) +
        "-" + pad2(stamp.getHours()) + pad2(stamp.getMinutes()) + pad2(stamp.getSeconds()) +
        (files.length > 1 ? "-" + (i + 1) : "") + "." + ext;
      try { return new File([f], name, { type: f.type }); } catch (err) { return f; }
    });
    addFiles(named);
    scrollToEl(els.processPanel);
  });

  els.presetGrid.addEventListener("click", function (e) {
    var btn = e.target.closest ? e.target.closest(".preset") : null;
    if (!btn) return;
    var all = els.presetGrid.querySelectorAll(".preset");
    Array.prototype.forEach.call(all, function (b) {
      b.classList.toggle("is-active", b === btn);
      b.setAttribute("aria-checked", b === btn ? "true" : "false");
    });
    selectedPreset = {
      name: btn.getAttribute("data-preset"),
      w: parseInt(btn.getAttribute("data-w"), 10) || 0,
      h: parseInt(btn.getAttribute("data-h"), 10) || 0
    };
    els.customSize.hidden = selectedPreset.name !== "custom";
    updateFitUI();
    if (!applyingScenario) markScenario("");
    saveSettings();
  });

  els.formatSelect.addEventListener("change", function () { updateFormatHint(); saveSettings(); });
  els.qualityRange.addEventListener("input", function () { updateQualityUI(); saveSettings(); });
  els.watermarkOpacity.addEventListener("input", function () {
    els.opacityOut.textContent = els.watermarkOpacity.value + "%";
    saveSettings();
  });
  els.processAllBtn.addEventListener("click", processAll);
  els.downloadAllBtn.addEventListener("click", downloadAll);
  els.clearBtn.addEventListener("click", function () {
    items.forEach(function (item) {
      URL.revokeObjectURL(item.url);
      if (item.processed) URL.revokeObjectURL(item.processed.url);
    });
    if (lastRemoved) {
      URL.revokeObjectURL(lastRemoved.item.url);
      if (lastRemoved.item.processed) URL.revokeObjectURL(lastRemoved.item.processed.url);
      lastRemoved = null;
    }
    els.undoBar.hidden = true;
    items = [];
    settingsRevealed = false;
    setStatusKey("statusClear", {}, "ok");
    render();
    scrollToEl(els.addPanel);
  });


  /* ---------- 通用状态与本地存储 ---------- */
  var currentView = "image";
  var currentScenario = "";
  var settingsRevealed = false;
  var applyingScenario = false;
  var lastRemoved = null;
  var undoTimer = null;
  var ownerMode = false;

  function storageGet(key) {
    try { var v = window.localStorage.getItem(key); return v ? JSON.parse(v) : null; }
    catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 隐私模式等情况下静默 */ }
  }
  function escapeHtml(str) {
    return String(str).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function scrollToEl(el) {
    if (el && el.scrollIntoView) {
      try { el.scrollIntoView({ behavior: "smooth", block: "start" }); }
      catch (e) { el.scrollIntoView(); }
    }
  }
  function copyText(text, done) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      ta.remove();
      done(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, fallback);
    } else { fallback(); }
  }

  /* ---------- 三步指示 ---------- */
  function updateStepDots(has, doneCount, allDone) {
    function set(el, state) { if (el) el.className = state; }
    if (!has) {
      set(els.stepDot1, "is-current");
      set(els.stepDot2, currentScenario ? "is-done" : "");
      set(els.stepDot3, "");
    } else if (allDone) {
      set(els.stepDot1, "is-done"); set(els.stepDot2, "is-done"); set(els.stepDot3, "is-done");
    } else if (doneCount > 0) {
      set(els.stepDot1, "is-done"); set(els.stepDot2, "is-done"); set(els.stepDot3, "is-current");
    } else {
      set(els.stepDot1, "is-done"); set(els.stepDot2, "is-current"); set(els.stepDot3, "");
    }
  }

  /* ---------- 记住上次设置 ---------- */
  var SETTINGS_KEY = "orangeToolboxSettings.v1";
  function saveSettings() {
    storageSet(SETTINGS_KEY, {
      scenario: currentScenario,
      preset: selectedPreset.name,
      format: els.formatSelect.value,
      quality: els.qualityRange.value,
      watermarkText: els.watermarkText.value,
      watermarkPos: els.watermarkPos.value,
      watermarkOpacity: els.watermarkOpacity.value,
      customW: els.customW.value,
      customH: els.customH.value,
      fitMode: fitMode,
      bgColor: els.bgColor.value,
      targetKB: els.targetKB.value
    });
  }
  function clickPreset(name) {
    var btn = els.presetGrid.querySelector('[data-preset="' + name + '"]');
    if (btn) btn.click();
  }
  function restoreSettings() {
    var s = storageGet(SETTINGS_KEY);
    if (!s) return;
    if (s.format) els.formatSelect.value = s.format;
    if (s.quality) els.qualityRange.value = s.quality;
    if (typeof s.watermarkText === "string") els.watermarkText.value = s.watermarkText;
    if (s.watermarkPos) els.watermarkPos.value = s.watermarkPos;
    if (s.watermarkOpacity) {
      els.watermarkOpacity.value = s.watermarkOpacity;
      els.opacityOut.textContent = s.watermarkOpacity + "%";
    }
    if (s.customW) els.customW.value = s.customW;
    if (s.customH) els.customH.value = s.customH;
    if (s.fitMode === "crop" || s.fitMode === "pad" || s.fitMode === "blur") fitMode = s.fitMode;
    if (typeof s.bgColor === "string" && /^#[0-9a-fA-F]{6}$/.test(s.bgColor)) els.bgColor.value = s.bgColor;
    if (typeof s.targetKB === "string" || typeof s.targetKB === "number") els.targetKB.value = s.targetKB;
    updateFitUI();
    applyingScenario = true;
    if (s.preset) clickPreset(s.preset);
    applyingScenario = false;
    if (s.scenario && SCENARIOS[s.scenario]) {
      markScenario(s.scenario);
      els.scenarioHint.textContent = scenarioHintText(s.scenario);
    }
  }

  /* ---------- 场景优先 ---------- */
  var SCENARIOS = {
    xiaohongshu: { preset: "xiaohongshu", format: "image/jpeg", quality: 85, hintKey: "scenarioHintXhs" },
    douyin: { preset: "douyin", format: "image/jpeg", quality: 85, hintKey: "scenarioHintDouyin" },
    compress: { preset: "original", format: "image/jpeg", quality: 72, hintKey: "scenarioHintCompress" },
    avatar: { preset: "avatar", format: "image/jpeg", quality: 90, hintKey: "scenarioHintAvatar" },
    watermark: { preset: "original", format: "image/jpeg", quality: 85, hintKey: "scenarioHintWatermark", advanced: true },
    custom: { hintKey: "scenarioHintCustom", advanced: true }
  };
  function markScenario(name) {
    currentScenario = name || "";
    var cards = els.scenarioGrid.querySelectorAll(".scenario");
    Array.prototype.forEach.call(cards, function (card) {
      var active = card.getAttribute("data-scenario") === currentScenario;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }
  function scenarioHintText(name) {
    var sc = SCENARIOS[name];
    if (!sc) return t("scenarioDefault");
    return t(sc.hintKey) + " " + t(items.length ? "nextProcess" : "nextAdd");
  }
  function applyScenario(name) {
    var sc = SCENARIOS[name];
    if (!sc) return;
    markScenario(name);
    if (sc.preset) {
      applyingScenario = true;
      clickPreset(sc.preset);
      applyingScenario = false;
      markScenario(name); // 预设点击可能清掉高亮，恢复
    }
    if (sc.format) { els.formatSelect.value = sc.format; updateFormatHint(); }
    if (sc.quality) { els.qualityRange.value = sc.quality; updateQualityUI(); }
    if (sc.advanced) {
      settingsRevealed = true;
      els.advancedOptions.open = true;
    }
    els.scenarioHint.textContent = scenarioHintText(name);
    saveSettings();
    render();
    if (name === "watermark") {
      scrollToEl(els.settingsPanel);
      setTimeout(function () { els.watermarkText.focus(); }, 450);
    } else if (name === "custom") {
      scrollToEl(items.length ? els.settingsPanel : els.addPanel);
    } else {
      scrollToEl(items.length ? els.processPanel : els.addPanel);
    }
  }

  /* ---------- 清晰度档位（说人话） ---------- */
  function updateQualityUI() {
    var q = parseInt(els.qualityRange.value, 10);
    els.qualityOut.textContent = q + "%";
    var descKey = q >= 90 ? "qualityDescClear" : (q >= 75 ? "qualityDescBalanced" : "qualityDescSmall");
    els.qualityDesc.textContent = t(descKey);
    var tiers = document.querySelectorAll(".quality-tiers .tier");
    Array.prototype.forEach.call(tiers, function (btn) {
      var active = parseInt(btn.getAttribute("data-quality"), 10) === q;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  /* ---------- 顶部导航 ---------- */
  function activateView(name) {
    currentView = name;
    var map = { image: ["tabImage", "viewImage"], text: ["tabText", "viewText"], roadmap: ["tabRoadmap", "viewRoadmap"], owner: ["tabOwner", "viewOwner"] };
    Object.keys(map).forEach(function (key) {
      var tab = document.getElementById(map[key][0]);
      var view = document.getElementById(map[key][1]);
      var active = key === name;
      if (tab) { tab.classList.toggle("is-active", active); tab.setAttribute("aria-selected", active ? "true" : "false"); }
      if (view) view.hidden = !active;
    });
    render();
  }
  function initTabs() {
    var params = null;
    try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }
    ownerMode = (params && params.get("owner") === "1") || window.location.hash === "#owner";
    var ownerTab = document.getElementById("tabOwner");
    if (ownerMode && ownerTab) ownerTab.hidden = false;
    var tabs = document.querySelectorAll(".tab");
    Array.prototype.forEach.call(tabs, function (tab) {
      tab.addEventListener("click", function () { activateView(tab.getAttribute("data-view")); });
      tab.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var visible = Array.prototype.filter.call(tabs, function (x) { return !x.hidden; });
        var i = visible.indexOf(tab);
        var next = visible[(i + (e.key === "ArrowRight" ? 1 : visible.length - 1)) % visible.length];
        if (next) { next.focus(); activateView(next.getAttribute("data-view")); }
      });
    });
    var gotoBtns = document.querySelectorAll("[data-goto-view]");
    Array.prototype.forEach.call(gotoBtns, function (btn) {
      btn.addEventListener("click", function () {
        activateView(btn.getAttribute("data-goto-view"));
        scrollToEl(els.addPanel);
      });
    });
    if (ownerMode) activateView("owner");
  }

  /* ---------- 站长中心清单（简体中文，仅站长模式） ---------- */
  var OWNER_CHECK_KEY = "orangeToolboxOwnerChecklist.v1";
  var OWNER_CONFIG_KEY = "orangeToolboxOwnerConfig.v1";
  var OWNER_GROUPS = [
    { id: "publish", title: "🚀 发布上线", desc: "先把工具放到网上，别人打开链接就能用。按顺序来。",
      items: [
        ["pub-confirm", "确认发布到 GitHub", "仓库名建议 orange-image-toolbox，公开仓库"],
        ["pub-pages", "开通 GitHub Pages", "Settings → Pages → Deploy from a branch → main / (root)"],
        ["pub-readme", "README 补上在线链接", "把 Pages 地址填到 README 顶部"],
        ["pub-about", "设置仓库 About 与 Topics", "Website 填在线链接；Topics 加 image-compressor、xiaohongshu、douyin 等"],
        ["pub-mobile-test", "用手机完整测试一遍", "选 2–3 张真实照片，走一遍小红书 3:4 + 水印 + 下载"]
      ] },
    { id: "payment", title: "💰 收款绑定：爱发电（本人实名）", desc: "变现与产品开发并行推进。国内主渠道用爱发电（支持微信/支付宝，平台合计扣费 6%：5% 服务费 + 1% 支付手续费，你得 94%；款项次月 1 日进可提现余额）。GitHub Sponsors 收款不支持中国大陆地区，所以不用它（香港/澳门才支持）。",
      warning: "⚠️ 安全提醒：不要把账号密码、短信验证码给任何人，包括 AI。收款账号只能你本人绑定；收入涉及税务，规模变大时咨询专业人士。",
      items: [
        ["pay-afdian-register", "注册爱发电账号", "用本人手机号/微信注册，昵称建议与工具箱品牌一致（如橙子工具箱）"],
        ["pay-afdian-realname", "完成实名认证并绑定收款方式", "按平台要求实名，绑定微信/支付宝收款"],
        ["pay-afdian-tiers", "创建三个档位", "建议：¥5 请喝奶茶（单次支持）/ ¥9.9 Pro 月度 / ¥69 Pro 年付；档位文案可直接复制 docs/monetization-copy.md"],
        ["pay-afdian-link", "复制爱发电主页链接，填入下方「链接配置」", "生成 config.js 代码片段，替换仓库 config.js 后发布；同时把链接填进 .github/FUNDING.yml 的 custom，仓库页会出现 Sponsor 按钮"],
        ["pay-afdian-test", "发布后自测一次小额赞助与提现路径", "自己赞助 ¥5 走完支付，确认到账与次月 1 日可提现规则，再对外推广"],
        ["pay-tax", "了解收入税务与平台规则", "小额先合规使用第三方平台并遵守其规则；规模变大时咨询专业人士处理发票与税务"],
        ["pay-domain", "域名购买与实名（可选）", "先验证有人用再花钱；国内域名需实名认证"]
      ] },
    { id: "links", title: "🔗 链接配置", desc: "把爱发电主页链接填进 sponsorUrl（Pro 开通后 proUrl 也填爱发电档位页），这里会生成 config.js 代码并预览按钮效果。没开通就留空，页面不会显示收款按钮，Pro 显示「即将推出」。",
      items: [
        ["link-apply", "把生成的 config.js 代码替换进仓库并发布", "只填本人开通的链接，不放假收款码、不放他人链接"],
        ["link-verify", "发布后打开页面，确认按钮跳转到本人链接", "点「支持作者 / 升级 Pro」各试一次"]
      ] },
    { id: "promo", title: "📣 推广行动", desc: "录屏 15–30 秒解决一个具体问题，结尾给出工具名/链接。注意各平台外链规则。每周 2–3 条，先看自然数据，不买量不刷量。",
      items: [
        ["promo-1", "演示选题 1：小红书发图总被裁？3:4 一键适配，封面不再缺边", "", "小红书发图总被裁？3:4 一键适配，封面不再缺边"],
        ["promo-2", "演示选题 2：抖音封面尺寸到底是多少？9:16 这样做不糊", "", "抖音封面尺寸到底是多少？9:16 这样做不糊"],
        ["promo-3", "演示选题 3：图片太大传不上去？压缩到原来的 1/5，画质几乎没变", "", "图片太大传不上去？压缩到原来的 1/5，画质几乎没变"],
        ["promo-4", "演示选题 4：为什么我不用那些要上传图片的网站？这个工具不上传", "", "为什么我不用那些要上传图片的网站？这个工具不上传"],
        ["promo-5", "演示选题 5：给自己的图加账号水印，防搬运，10 秒搞定", "", "给自己的图加账号水印，防搬运，10 秒搞定"],
        ["promo-6", "演示选题 6：JPG、PNG、WebP 到底选哪个？一张图讲清 + 现场转换", "", "JPG、PNG、WebP 到底选哪个？一张图讲清 + 现场转换"],
        ["promo-7", "演示选题 7：头像总是被裁歪？1:1 居中裁剪小技巧", "", "头像总是被裁歪？1:1 居中裁剪小技巧"],
        ["promo-8", "演示选题 8：批量处理 20 张产品图，电商卖家省时演示", "", "批量处理 20 张产品图，电商卖家省时演示"],
        ["promo-community", "在 1–2 个社区发介绍帖", "知乎、博客园、CSDN 等，写「我做了个不上传的图片工具」，带链接"],
        ["promo-baidu", "提交百度站长平台", "免费提交在线链接，帮助搜索引擎收录"],
        ["promo-bing", "提交必应站长平台", "免费提交在线链接，帮助搜索引擎收录"]
      ] },
    { id: "pro", title: "⭐ Pro 功能路线", desc: "有人明确需要再做，不要先投入大量开发。",
      note: "测试价：Pro ¥9.9/月、¥69/年（页面已展示，仍需用真实付费验证）。解锁机制（诚实版）：纯前端无法真正锁功能，采用软锁——爱发电赞助者专属内容发放兑换码 / Pro 离线包 + 本地激活，靠便利与支持意愿转化，不搞虚假加密承诺。验证信号：有人主动询问、愿意留邮箱/填问卷，再动手做第一个 Pro 功能。",
      items: [
        ["pro-zip", "ZIP 批量打包下载", "验证信号：有人抱怨逐张下载麻烦、主动问能不能打包"],
        ["pro-templates", "更多平台模板", "公众号封面、朋友圈、电商主图、证件照尺寸等；有人点名要哪个先做哪个"],
        ["pro-logo", "图片 / Logo 水印与批量改名", "验证信号：商家或博主主动询问"],
        ["pro-presets", "常用预设保存与历史记录", "验证信号：回访用户变多、有人提重复设置麻烦"],
        ["pro-target-size", "批量目标大小压缩（单张已免费上线 v1.1）", "单张压到指定 KB 已免费；Pro 卖多张批量。验证信号：有人问能不能一次压多张到 200KB"],
        ["pro-validate-price", "验证测试价 ¥9.9/月、¥69/年", "看爱发电档位点击与实际赞助数据，再调整定价"],
        ["pro-softlock", "落地 Pro 软锁发放方式", "爱发电赞助者专属内容发兑换码/Pro 离线包，本地激活；不承诺无法破解，靠便利与支持意愿转化"]
      ] },
    { id: "roadmap", title: "🧭 痛点工具路线图（先验证再开发）", desc: "策略：找电脑使用者的小痛点，一个痛点一个小工具。先验证痛点再开发，不盲目堆功能——每项先做验证动作，有信号再排开发。",
      note: "公开「工具箱规划」页只展示工具名、痛点和状态（下一批/规划中）；优先级、变现方式和验证方式只在这里看。",
      items: [
        ["road-pdf", "验证痛点：图片转 PDF / PDF 合并拆分", "优先级：下一批（最高）· 变现：批量/大文件 Pro · 验证：发一条「照片拼 PDF 交作业」演示看收藏，评论有人问合并/拆分就优先做"],
        ["road-qr", "验证痛点：二维码生成与识别", "优先级：下一批 · 变现：带 Logo/批量 Pro · 验证：发「收款码美化」演示看收藏与转发，有商家主动问就做"],
        ["road-text", "验证痛点：文字小工具（去重/字数/简繁/格式清理）", "优先级：下一批 · 变现：引流为主，靠工具箱整体赞助 · 验证：看站内/搜索词里名单去重、简繁转换的搜索量"],
        ["road-money", "验证痛点：金额大写 + 发票税额计算", "优先级：下一批 · 变现：财务人群付费意愿强，可做 Pro 模板（并入 ¥9.9/月 Pro） · 验证：发「金额大写别再写错」演示，财务/行政人群收藏高就做"],
        ["road-idphoto", "验证痛点：证件照尺寸与底色", "优先级：再下一批 · 变现：高清导出/排版打印 Pro（假设）· 验证：报名季发演示看收藏，有人问底色更换再开发"],
        ["road-csv", "验证痛点：表格 CSV 去重合并", "优先级：再下一批 · 变现：大文件/多表合并 Pro（假设）· 验证：问运营/电商朋友或发演示看评论需求"],
        ["road-rename", "验证痛点：批量文件改名", "优先级：再下一批 · 变现：引流为主 · 注意浏览器下载限制需诚实标注 · 验证：先确认浏览器方案体验可接受，再发演示验证"],
        ["road-password", "验证痛点：强密码生成 + 强度检查", "优先级：再下一批 · 变现：引流/赞助，本地生成不上传是卖点 · 验证：发「密码本地生成不上传」内容看收藏"],
        ["road-convert", "验证痛点：单位/时区/时间戳换算", "优先级：再下一批 · 变现：引流为主 · 验证：看搜索词与回访，开发者/跨国沟通人群是否常用"],
        ["road-stitch", "验证痛点：截图美化/长图拼接", "优先级：再下一批 · 变现：模板/去水印 Pro（假设）· 验证：发教程拼接演示看收藏，有人主动问再开发"]
      ] },
    { id: "weeks", title: "🗓️ 4 周迭代排期（2026-12-31 ～ 2027-01-27）", desc: "和上面各组是同一件事的带日期时间表（详见 docs/roadmap.md），按周推进即可，不用重复焦虑。分工：Muse 负责开发、文案、排期与复盘；橙先生负责实名/收款绑定和关键拍板。",
      note: "🔁 固定节奏：每周三上午 Muse 复盘一次，汇报进度并给出下周计划，橙先生拍板。每个新工具先验证再开发；变现检查点：第 2 周自测收款、第 4 周正式推 Pro、每月复盘收入与转化。",
      items: [
        ["week1-afdian", "第 1 周 · 上线（12-31～01-06）：爱发电主页与三档位就绪，链接填入 config.js", "主页 afdian.com/a/orangetoolbox，档位 ¥5 单次 / ¥9.9 月 / ¥69 年；橙先生本人完成实名认证 + 绑定提现方式（微信/支付宝）；填入 sponsorUrl / proUrl 后「支持作者」按钮生效"],
        ["week1-publish", "第 1 周 · 上线（12-31～01-06）：发布到 GitHub 并开通 Pages 在线页面", "公开仓库 orange-image-toolbox；验收：在线链接能打开、能处理图片"],
        ["week1-readme", "第 1 周 · 上线（12-31～01-06）：仓库 About / Topics / Website 与 README 在线地址补齐"],
        ["week1-mobile", "第 1 周 · 上线（12-31～01-06）：橙先生用手机完整实测一遍", "选图 → 发小红书场景 → 下载；再切换一次语言确认无误"],
        ["week1-v11", "第 1 周 · 上线（12-31～01-06）：v1.1 竞品对标小功能发布", "粘贴添加、旋转/翻转、适配三选一（裁剪/留白/模糊）、单张目标大小、对比滑杆、EXIF 隐私说明、文件名规则；发布后手机实测一遍"],
        ["week12-video-a", "第 1 周 · 上线（12-31～01-06）：发布首批 2 条演示内容", "小红书 3:4 适配、图片压缩；文案用 docs/monetization-copy.md"],
        ["week12-video-b", "第 2 周 · 推广与反馈（01-07～01-13）：再发 3 条演示内容", "抖音 9:16、水印防搬运、格式转换；看哪类收藏/播放最高"],
        ["week12-community", "第 2 周 · 推广与反馈（01-07～01-13）：社区发介绍帖 + 提交站长平台", "知乎/博客园/CSDN 选一发帖；提交百度/必应站长平台"],
        ["week23-feedback", "第 2 周 · 推广与反馈（01-07～01-13）：收集反馈、修第一批 bug（v1.1）并验证下一个痛点", "看 GitHub Issues 与评论区；发「图片转 PDF」需求帖/视频，看反应决定是否开工"],
        ["week23-data", "第 2 周 · 推广与反馈（01-07～01-13）：自测小额赞助全流程 + 看访问数据", "付款 → 余额 → 提现路径走通，确认收款链路；验收：有真实访问与反馈数据，知道哪类内容最有效"],
        ["week3-tool2", "第 3 周 · 第二个工具（01-14～01-20）：开发图片转 PDF / PDF 合并拆分", "验证信号弱则换文字小工具，周三复盘时定；5 种语言文案同步补齐"],
        ["week34-pro", "第 3 周 · 第二个工具（01-14～01-20）：Pro 第一个功能 ZIP 批量打包 + 发新工具演示", "赞助者兑换码软锁；发 2–3 条演示内容，更新工具箱规划页状态；验收：工具箱有 2 个可用工具"],
        ["week34-sponsor", "第 4 周 · 变现验证（01-21～01-27）：正式开放 Pro 档位宣传", "爱发电 ¥9.9/月、¥69/年，发 Pro 预告/演示内容，看真实付费转化"],
        ["week4-tool3", "第 4 周 · 变现验证（01-21～01-27）：开发第三个小工具（按数据二选一）", "二维码生成与识别 / 文字小工具，哪个验证信号强做哪个"],
        ["week4-review", "第 4 周 · 复盘（01-21～01-27）：月度复盘，决定下月投入方向", "访问量、Star、赞助人数与金额、内容数据；有稳定用户评估独立域名，无起色先调整选题与渠道，不盲目堆功能；本月验收：3 个工具、收款跑通、用数据决定下一步"]
      ] }
  ];
  var ownerChecked = {};
  function ownerTotal() {
    return OWNER_GROUPS.reduce(function (s, g) { return s + g.items.length; }, 0);
  }
  function ownerDone() {
    var n = 0;
    OWNER_GROUPS.forEach(function (g) {
      g.items.forEach(function (it) { if (ownerChecked[it[0]]) n++; });
    });
    return n;
  }
  function ownerNextItem() {
    for (var i = 0; i < OWNER_GROUPS.length; i++) {
      var g = OWNER_GROUPS[i];
      for (var j = 0; j < g.items.length; j++) {
        if (!ownerChecked[g.items[j][0]]) return { group: g, item: g.items[j] };
      }
    }
    return null;
  }
  function setOwnerStatus(msg) {
    var el = document.getElementById("ownerStatus");
    if (el) el.textContent = msg || "";
  }
  function updateOwnerProgress() {
    var total = ownerTotal(), done = ownerDone();
    var pct = total ? Math.round(done / total * 100) : 0;
    document.getElementById("ownerProgressPct").textContent = pct + "%";
    document.getElementById("ownerProgressCount").textContent = "已完成 " + done + " / " + total + " 项";
    document.getElementById("ownerProgressFill").style.width = pct + "%";
    document.getElementById("ownerProgressBar").setAttribute("aria-valuenow", String(pct));
    OWNER_GROUPS.forEach(function (g) {
      var el = document.getElementById("groupCount-" + g.id);
      if (!el) return;
      var d = g.items.filter(function (it) { return ownerChecked[it[0]]; }).length;
      el.textContent = d + " / " + g.items.length;
    });
    var next = ownerNextItem();
    var nextText = document.getElementById("ownerNextText");
    var nextBtn = document.getElementById("ownerNextBtn");
    document.querySelectorAll(".check-item.is-next").forEach(function (el) { el.classList.remove("is-next"); });
    if (next) {
      nextText.innerHTML = "<span class='next-group'>" + escapeHtml(next.group.title) + "</span>" + escapeHtml(next.item[1]);
      nextBtn.disabled = false;
      nextBtn.setAttribute("data-target", next.item[0]);
      var li = document.getElementById("owner-item-" + next.item[0]);
      if (li) li.classList.add("is-next");
    } else {
      nextText.textContent = "🎉 全部做完了！接下来就看用户反馈，决定下一步投入。";
      nextBtn.disabled = true;
      nextBtn.removeAttribute("data-target");
    }
  }
  function ownerExportText() {
    var lines = ["橙子工具箱 · 站长清单（已完成 " + ownerDone() + " / " + ownerTotal() + "）", ""];
    OWNER_GROUPS.forEach(function (g) {
      lines.push(g.title);
      g.items.forEach(function (it) {
        lines.push((ownerChecked[it[0]] ? "- [x] " : "- [ ] ") + it[1]);
      });
      lines.push("");
    });
    return lines.join("\n");
  }
  function validHttpUrl(str) {
    if (!str) return "";
    try {
      var u = new URL(str);
      return (u.protocol === "http:" || u.protocol === "https:") ? str : "";
    } catch (e) { return ""; }
  }
  function renderOwner() {
    ownerChecked = storageGet(OWNER_CHECK_KEY) || {};
    var container = document.getElementById("ownerChecklist");
    var html = "";
    OWNER_GROUPS.forEach(function (g) {
      html += "<section class='panel owner-group' aria-labelledby='groupTitle-" + g.id + "'>";
      html += "<h2 id='groupTitle-" + g.id + "'>" + escapeHtml(g.title) +
        "<span class='group-count' id='groupCount-" + g.id + "'></span></h2>";
      if (g.desc) html += "<p class='owner-group-desc'>" + escapeHtml(g.desc) + "</p>";
      if (g.warning) html += "<p class='owner-warning'>" + escapeHtml(g.warning) + "</p>";
      if (g.note) html += "<p class='owner-note'>" + escapeHtml(g.note) + "</p>";
      if (g.id === "links") {
        html += "<div class='owner-config-grid'>" +
          "<div class='field'><label for='sponsorUrlInput'>赞助 / 打赏链接 sponsorUrl（本人开通后填）</label>" +
          "<input id='sponsorUrlInput' type='url' inputmode='url' autocomplete='off' placeholder='https://github.com/sponsors/你的账号'></div>" +
          "<div class='field'><label for='proUrlInput'>Pro 版链接 proUrl（有付费页后再填）</label>" +
          "<input id='proUrlInput' type='url' inputmode='url' autocomplete='off' placeholder='https://你的付费页面地址'></div>" +
          "<div class='field'><label for='configSnippet'>生成的 config.js 代码（复制后替换仓库里的 config.js）</label>" +
          "<textarea id='configSnippet' class='code-snippet' rows='7' readonly></textarea></div>" +
          "<div><button type='button' id='copySnippetBtn' class='btn btn-outline'>📋 复制 config.js 代码</button></div>" +
          "</div>" +
          "<div class='owner-preview'><p class='owner-preview-title'>本地预览：填了链接后，页眉会出现这样的按钮（仅预览，不会真的发布）</p>" +
          "<div class='owner-preview-actions'>" +
          "<a id='previewSponsorBtn' class='btn btn-ghost' href='#' target='_blank' rel='noopener noreferrer' hidden>☕ 支持作者</a>" +
          "<a id='previewProBtn' class='btn btn-primary' href='#' target='_blank' rel='noopener noreferrer' hidden>升级 Pro</a>" +
          "<span id='previewEmpty' class='muted'>还没填链接，所以按钮不显示——这是对的。</span>" +
          "</div></div>";
      }
      html += "<ul class='check-list'>";
      g.items.forEach(function (it) {
        var done = !!ownerChecked[it[0]];
        html += "<li class='check-item" + (done ? " is-done" : "") + "' id='owner-item-" + it[0] + "'>" +
          "<input type='checkbox' id='owner-check-" + it[0] + "' data-item='" + it[0] + "'" + (done ? " checked" : "") + ">" +
          "<label for='owner-check-" + it[0] + "'>" + escapeHtml(it[1]) +
          (it[2] ? "<span class='check-note'>" + escapeHtml(it[2]) + "</span>" : "") + "</label>" +
          (it[3] ? "<button type='button' class='btn btn-ghost btn-small copy-title-btn' data-copy-title='" + escapeHtml(it[3]) + "'>复制标题</button>" : "") +
          "</li>";
      });
      html += "</ul></section>";
    });
    container.innerHTML = html;

    if (!container.getAttribute("data-bound")) {
    container.setAttribute("data-bound", "1");
    container.addEventListener("change", function (e) {
      var box = e.target;
      if (!box.getAttribute || box.type !== "checkbox") return;
      var id = box.getAttribute("data-item");
      if (box.checked) ownerChecked[id] = true; else delete ownerChecked[id];
      storageSet(OWNER_CHECK_KEY, ownerChecked);
      var li = document.getElementById("owner-item-" + id);
      if (li) li.classList.toggle("is-done", box.checked);
      updateOwnerProgress();
      setOwnerStatus(box.checked ? "✅ 已勾选，做得好。下一步看顶部「下一步先做这个」。" : "已取消勾选。");
    });
    container.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-copy-title]") : null;
      if (!btn) return;
      copyText(btn.getAttribute("data-copy-title"), function (ok) {
        setOwnerStatus(ok ? "📋 标题已复制，粘贴到抖音/小红书就能用。" : "复制没成功，请长按标题手动复制。");
      });
    });

    }
    // 链接配置
    var savedCfg = storageGet(OWNER_CONFIG_KEY) || {};
    var sponsorInput = container.querySelector("#sponsorUrlInput");
    var proInput = container.querySelector("#proUrlInput");
    var snippet = container.querySelector("#configSnippet");
    sponsorInput.value = savedCfg.sponsorUrl || "";
    proInput.value = savedCfg.proUrl || "";
    function updateLinkConfig() {
      var sponsor = sponsorInput.value.trim();
      var pro = proInput.value.trim();
      storageSet(OWNER_CONFIG_KEY, { sponsorUrl: sponsor, proUrl: pro });
      function esc(v) { return v.replace(/\\/g, "\\\\").replace(/"/g, '\\"'); }
      snippet.value = "window.APP_CONFIG = {\n" +
        "  sponsorUrl: \"" + esc(sponsor) + "\",\n" +
        "  proUrl: \"" + esc(pro) + "\",\n" +
        "  siteName: \"橙子工具箱\"\n" +
        "};";
      var sOk = validHttpUrl(sponsor), pOk = validHttpUrl(pro);
      var pS = container.querySelector("#previewSponsorBtn");
      var pP = container.querySelector("#previewProBtn");
      var pE = container.querySelector("#previewEmpty");
      pS.hidden = !sOk; if (sOk) pS.href = sOk;
      pP.hidden = !pOk; if (pOk) pP.href = pOk;
      pE.hidden = !!(sOk || pOk);
      if ((sponsor && !sOk) || (pro && !pOk)) {
        pE.hidden = false;
        pE.textContent = "链接格式好像不对：请填以 https:// 开头的完整链接。";
      } else if (!sOk && !pOk) {
        pE.textContent = "还没填链接，所以按钮不显示——这是对的。";
      }
      if (sOk || pOk) applySupportLinks(sOk, pOk); else initSupportLinks();
    }
    sponsorInput.addEventListener("input", updateLinkConfig);
    proInput.addEventListener("input", updateLinkConfig);
    container.querySelector("#copySnippetBtn").addEventListener("click", function () {
      copyText(snippet.value, function (ok) {
        setOwnerStatus(ok ? "📋 config.js 代码已复制，替换仓库里的 config.js 后发布即可。" : "复制没成功，请点进代码框全选手动复制。");
      });
    });
    updateLinkConfig();

    if (!document.getElementById("ownerCopyBtn").getAttribute("data-bound")) {
    document.getElementById("ownerCopyBtn").setAttribute("data-bound", "1");
    document.getElementById("ownerCopyBtn").addEventListener("click", function () {
      copyText(ownerExportText(), function (ok) {
        setOwnerStatus(ok ? "📋 清单已复制，可以粘贴到备忘录或发给 Muse 看进度。" : "复制没成功，请换个浏览器再试。");
      });
    });
    document.getElementById("ownerResetBtn").addEventListener("click", function () {
      if (!window.confirm("确定要清空所有勾选吗？链接配置不会被清掉。")) return;
      ownerChecked = {};
      storageSet(OWNER_CHECK_KEY, ownerChecked);
      renderOwner();
      setOwnerStatus("勾选已重置，从第一项重新开始。");
    });
    document.getElementById("ownerNextBtn").addEventListener("click", function () {
      var target = this.getAttribute("data-target");
      if (!target) return;
      var li = document.getElementById("owner-item-" + target);
      var box = document.getElementById("owner-check-" + target);
      scrollToEl(li);
      if (li) {
        li.classList.add("is-highlight");
        setTimeout(function () { li.classList.remove("is-highlight"); }, 2600);
      }
      if (box) setTimeout(function () { box.focus(); }, 450);
    });
    }
    updateOwnerProgress();
  }

  /* ---------- 多语言 ---------- */
  var LANG_KEY = "orangeToolboxLang.v1";
  var LANG_HTML = { "zh-CN": "zh-CN", "zh-TW": "zh-TW", "en": "en", "ja": "ja", "es": "es" };
  function detectLanguage() {
    var saved = null;
    try { saved = window.localStorage.getItem(LANG_KEY); } catch (e) { saved = null; }
    if (saved && I18N[saved]) return saved;
    var nav = (navigator.language || "").toLowerCase();
    if (nav.indexOf("zh-tw") === 0 || nav.indexOf("zh-hk") === 0 || nav.indexOf("zh-mo") === 0 || nav.indexOf("hant") >= 0) return "zh-TW";
    if (nav.indexOf("zh") === 0) return "zh-CN";
    if (nav.indexOf("en") === 0) return "en";
    if (nav.indexOf("ja") === 0) return "ja";
    if (nav.indexOf("es") === 0) return "es";
    return "zh-CN";
  }
  function applyLanguage(lang, save) {
    if (!I18N[lang]) lang = "zh-CN";
    currentLang = lang;
    if (save) { try { window.localStorage.setItem(LANG_KEY, lang); } catch (e) { /* 静默 */ } }
    document.documentElement.lang = LANG_HTML[lang];
    document.title = t("metaTitle");
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t("metaDesc"));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", t("metaTitle"));
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute("content", t("metaDesc"));
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-html]"), function (el) {
      el.innerHTML = t(el.getAttribute("data-i18n-html"));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-placeholder]"), function (el) {
      el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
    });
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n-aria]"), function (el) {
      el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
    });
    els.langSelect.value = lang;
    if (currentScenario) els.scenarioHint.textContent = scenarioHintText(currentScenario);
    updateFormatHint();
    updateQualityUI();
    updatePricingButton();
    render();
    refreshStatus();
  }

  /* ---------- 新增交互绑定 ---------- */
  els.scenarioGrid.addEventListener("click", function (e) {
    var card = e.target.closest ? e.target.closest(".scenario") : null;
    if (card) applyScenario(card.getAttribute("data-scenario"));
  });
  Array.prototype.forEach.call(document.querySelectorAll(".quality-tiers .tier"), function (btn) {
    btn.addEventListener("click", function () {
      els.qualityRange.value = btn.getAttribute("data-quality");
      updateQualityUI();
      saveSettings();
    });
  });
  els.revealSettingsBtn.addEventListener("click", function () {
    settingsRevealed = true;
    render();
    scrollToEl(els.settingsPanel);
  });
  els.undoRemoveBtn.addEventListener("click", function () {
    if (!lastRemoved) return;
    var idx = Math.min(lastRemoved.index, items.length);
    items.splice(idx, 0, lastRemoved.item);
    lastRemoved = null;
    els.undoBar.hidden = true;
    if (undoTimer) clearTimeout(undoTimer);
    render();
  });
  els.mobileProcessBtn.addEventListener("click", processAll);
  els.mobileDownloadBtn.addEventListener("click", downloadAll);
  els.pricingProBtn.addEventListener("click", function (e) {
    if (!currentProUrl) e.preventDefault();
  });
  els.langSelect.addEventListener("change", function () { applyLanguage(els.langSelect.value, true); });
  [els.watermarkText, els.watermarkPos, els.customW, els.customH].forEach(function (el) {
    el.addEventListener("input", saveSettings);
    el.addEventListener("change", saveSettings);
  });


  initTabs();
  initTextTools();
  restoreSettings();
  updateFitUI();
  initSupportLinks();
  renderOwner();
  applyLanguage(detectLanguage(), false);
  render();
})();
