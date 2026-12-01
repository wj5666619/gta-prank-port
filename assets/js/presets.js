/* 预设主题包：整蛊段的文案骨架，素材仍由你替换
   用法：地址加 ?preset=office|campus|couple，或在 Studio 顶部「主题预设」里选 */
window.PRANK_PRESETS = {
  office: {
    label: '公司年会',
    items: [
      { type: 'text', title: '年终奖到账了', body: '请查收附件里的《2026 年度激励方案》。', duration: 4 },
      { type: 'video', src: 'assets/media/rickroll.mp4', fallbackTitle: 'RICKROLLED', fallbackBody: '附件就是这段片子，别找了。' },
      { type: 'text', title: '恭喜你', body: '你被选中参加明天的团建，地点：公司会议室。', duration: 3.5 },
    ],
  },
  campus: {
    label: '校园社团',
    items: [
      { type: 'text', title: '社团录取通知', body: '恭喜通过初筛，请于今晚 23:59 前提交作品集。', duration: 4 },
      { type: 'video', src: 'assets/media/rickroll.mp4', fallbackTitle: 'RICKROLLED', fallbackBody: '作品集要求：看完这段并写 800 字观后感。' },
      { type: 'text', title: '温馨提示', body: '以上全部是假的，招新群在页脚。', duration: 3 },
    ],
  },
  couple: {
    label: '情侣互整',
    items: [
      { type: 'text', title: '有件事想跟你说', body: '认真看完，别跳。', duration: 3 },
      { type: 'video', src: 'assets/media/rickroll.mp4', fallbackTitle: 'RICKROLLED', fallbackBody: '说了半天，其实就是想让你陪我再看一遍。' },
      { type: 'text', title: '好了', body: '今晚吃什么你定，我请。', duration: 3 },
    ],
  },
};
