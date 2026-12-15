/* ==========================================================================
   main.js —— 木说 · 中国古建筑营造志
   原生 JavaScript：移动端导航、滚动显现、斗拱分层交互、屋顶选项卡、
   形制小测、音频控制、表单校验、返回顶部、版权年份
   作者：YG
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 工具函数 ---------- */
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- 1. 版权年份 ---------- */
  var yearEl = $('#copy-year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  /* ---------- 2. 移动端导航（抽屉） ---------- */
  var burger = $('#burger');
  var nav = $('#site-nav');

  if (burger && nav) {
    var closeNav = function () {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', '展开导航菜单');
    };

    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? '收起导航菜单' : '展开导航菜单');
    });

    // 点击导航链接后收起
    $$('a', nav).forEach(function (a) {
      a.addEventListener('click', closeNav);
    });

    // Esc 关闭 + 视口放大到桌面尺寸时复位
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeNav(); }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960) { closeNav(); }
    });
  }

  /* ---------- 3. 滚动显现（IntersectionObserver，失败则全部直显） ---------- */
  var reveals = $$('.reveal');

  if (reveals.length) {
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

      reveals.forEach(function (el) { io.observe(el); });

      // 首屏已进入视口的元素立即显示（不依赖观察器回调时机）
      reveals.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95 && rect.bottom > 0) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      });

      // 兜底：3 秒后仍未显示的（如首屏判断异常）直接显示
      window.setTimeout(function () {
        reveals.forEach(function (el) {
          if (!el.classList.contains('is-in')) {
            var rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight) { el.classList.add('is-in'); }
          }
        });
      }, 3000);
    } else {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }
  }

  /* ---------- 4. 返回顶部 ---------- */
  var toTop = $('#to-top');

  if (toTop) {
    var onScroll = function () {
      if (window.pageYOffset > 420) {
        toTop.classList.add('is-on');
      } else {
        toTop.classList.remove('is-on');
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- 5. 斗拱分层交互（仅 structure.html 存在） ---------- */
  var dgButtons = $$('#dg-list button');

  if (dgButtons.length) {
    var dgCaption = $('#dg-caption');
    var dgGroups = $$('.dg');

    var DG_TEXT = {
      1: '柱头与普拍枋：柱子把全部重量送到台基，柱头之上铺一圈普拍枋，作为斗拱的平整基座。',
      2: '栌斗：一朵斗拱的底座，形如大斗，坐在柱头正中，向下承柱、向上托拱，是整组构件的受力中心。',
      3: '华拱与横拱：弓形的拱木层层叠压、纵横交错，把荷载向两侧分散，同时把屋檐向外挑出。',
      4: '下昂：斜向下伸出的长构件，借杠杆原理挑起深远的檐口，是唐代大出檐的关键做法。',
      5: '令拱与耍头：最上一层的横向构件，承托檐槫与撩檐枋，把斗拱与屋面椽子连接起来。'
    };

    var activate = function (layer) {
      dgButtons.forEach(function (btn) {
        btn.setAttribute('aria-pressed', btn.dataset.layer === String(layer) ? 'true' : 'false');
      });
      dgGroups.forEach(function (g) {
        g.classList.toggle('is-on', g.dataset.layer === String(layer));
      });
      if (dgCaption && DG_TEXT[layer]) {
        dgCaption.textContent = DG_TEXT[layer];
      }
    };

    dgButtons.forEach(function (btn) {
      btn.addEventListener('click', function () { activate(btn.dataset.layer); });
    });

    // 图上构件也可点击
    dgGroups.forEach(function (g) {
      g.addEventListener('click', function () { activate(g.dataset.layer); });
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          activate(g.dataset.layer);
        }
      });
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      var label = (g.querySelector('title') || {}).textContent;
      g.setAttribute('aria-label', '高亮第 ' + g.dataset.layer + ' 层构件' + (label ? '：' + label : ''));
    });

    activate(3); // 默认高亮「华拱」，给出最直观的一层
  }

  /* ---------- 6. 屋顶形制选项卡 ---------- */
  var tabs = $$('.roof-tabs [role="tab"]');

  if (tabs.length) {
    var selectTab = function (tab) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.setAttribute('tabindex', on ? '0' : '-1');
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) { panel.hidden = !on; }
      });
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { selectTab(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') { next = tabs[(i + 1) % tabs.length]; }
        if (e.key === 'ArrowLeft') { next = tabs[(i - 1 + tabs.length) % tabs.length]; }
        if (next) {
          e.preventDefault();
          selectTab(next);
          next.focus();
        }
      });
    });
  }

  /* ---------- 7. 形制辨识小测 ---------- */
  var quizForm = $('#quiz-form');

  if (quizForm) {
    var ANSWER = { q1: 'b', q2: 'b', q3: 'a' };
    var quizResult = $('#quiz-result');

    quizForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var right = 0;
      var answered = 0;

      ['q1', 'q2', 'q3'].forEach(function (name) {
        var picked = quizForm.querySelector('input[name="' + name + '"]:checked');
        if (picked) {
          answered += 1;
          if (picked.value === ANSWER[name]) { right += 1; }
        }
      });

      if (quizResult) {
        quizResult.classList.remove('is-ok', 'is-no');
        if (answered < 3) {
          quizResult.textContent = '还有 ' + (3 - answered) + ' 题没有选择，先选完再看答案吧。';
        } else if (right === 3) {
          quizResult.textContent = '三题全对。太和殿为重檐庑殿、硬山与山墙齐平、祈年殿为三重檐圆形攒尖——你已经会「看顶识等级」了。';
          quizResult.classList.add('is-ok');
        } else {
          quizResult.textContent = '答对 ' + right + ' / 3 题。提示：庑殿最高、歇山次之；硬山不出挑，悬山才出挑；祈年殿是圆形攒尖。';
          quizResult.classList.add('is-no');
        }
      }
    });

    quizForm.addEventListener('reset', function () {
      if (quizResult) {
        quizResult.classList.remove('is-ok', 'is-no');
        quizResult.textContent = '已清空，请重新选择。';
      }
    });
  }

  /* ---------- 8. 音频控制（顶栏迷你播放器 + 区块播放按钮） ---------- */
  var miniBtn = $('#mini-audio');
  var mainAudio = $('#bgm');

  var syncPlayIcons = function () {
    $$('audio').forEach(function (audio) {
      var btn = document.querySelector('[data-audio-for="' + audio.id + '"]');
      if (!btn) { return; }
      var playing = !audio.paused && !audio.ended;
      btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
      btn.classList.toggle('is-playing', playing);
      var path = btn.querySelector('path');
      if (path) {
        path.setAttribute('d', playing ? 'M3 1.5h4v13H3zM9 1.5h4v13H9z' : 'M3 1.5v13l11-6.5z');
      }
    });
  };

  // 给每个播放按钮绑定对应的 audio 元素 id
  if (miniBtn && mainAudio) {
    miniBtn.setAttribute('data-audio-for', 'bgm');
  }
  var playMain = $('#play-main');
  if (playMain && mainAudio) { playMain.setAttribute('data-audio-for', 'bgm'); }
  var bgm2 = $('#bgm2');
  var playSecond = $('#play-second');
  if (playSecond && bgm2) { playSecond.setAttribute('data-audio-for', 'bgm2'); }

  var toggleAudio = function (audio) {
    if (!audio) { return; }
    // 只保留一路声音
    $$('audio').forEach(function (other) {
      if (other !== audio && !other.paused) { other.pause(); }
    });
    if (audio.paused) {
      var maybe = audio.play();
      if (maybe && typeof maybe.catch === 'function') {
        maybe.catch(function () { /* 自动播放被拦截时保持静默 */ });
      }
    } else {
      audio.pause();
    }
    syncPlayIcons();
  };

  [miniBtn, playMain, playSecond].forEach(function (btn) {
    if (!btn) { return; }
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-audio-for'));
      toggleAudio(target);
    });
  });

  $$('audio').forEach(function (audio) {
    audio.addEventListener('play', syncPlayIcons);
    audio.addEventListener('pause', syncPlayIcons);
    audio.addEventListener('ended', syncPlayIcons);
  });
  syncPlayIcons();

  /* ---------- 9. 留言表单校验（无后端，仅前端反馈） ---------- */
  var contactForm = $('#contact-form');

  if (contactForm) {
    var feedback = $('#form-feedback');
    var msg = $('#f-msg');
    var counter = $('#msg-counter');

    if (msg && counter) {
      var updateCount = function () {
        counter.textContent = msg.value.length + ' / 300';
      };
      msg.addEventListener('input', updateCount);
      updateCount();
    }

    var setFeedback = function (text, ok) {
      if (!feedback) { return; }
      feedback.textContent = text;
      feedback.classList.add('is-on');
      feedback.style.borderLeftColor = ok ? 'var(--jade)' : 'var(--red)';
    };

    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = $('#f-name');
      var email = $('#f-email');

      if (!name.value.trim()) {
        setFeedback('请填写姓名后再提交。', false);
        name.focus();
        return;
      }

      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim());
      if (!emailOk) {
        setFeedback('邮箱格式看起来不太对，请检查后重试（示例：name@example.com）。', false);
        email.focus();
        return;
      }

      if (!msg || !msg.value.trim()) {
        setFeedback('留言内容不能为空，写一句建议也算数。', false);
        if (msg) { msg.focus(); }
        return;
      }

      var topic = $('#f-topic');
      var topicText = topic ? topic.options[topic.selectedIndex].text : '未选择';

      setFeedback('已收到「' + name.value.trim() + '」的留言（主题：' + topicText +
        '）。本页为教学演示，数据仅停留在你的浏览器中，不会被上传。', true);
      contactForm.reset();
      if (counter) { counter.textContent = '0 / 300'; }
      if (feedback) { feedback.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
    });

    contactForm.addEventListener('reset', function () {
      if (feedback) {
        feedback.classList.remove('is-on');
        feedback.textContent = '';
      }
    });
  }

  /* ---------- 10. 数字滚动（首页数据条，可选增强） ---------- */
  var nums = $$('.stat__num[data-count]');

  if (nums.length && 'IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var numIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var el = entry.target;
        numIO.unobserve(el);
        var target = parseFloat(el.dataset.count);
        var suffix = el.querySelector('em') ? el.querySelector('em').outerHTML : '';
        var start = null;
        var decimals = (String(target).split('.')[1] || '').length;

        var tick = function (ts) {
          if (!start) { start = ts; }
          var p = Math.min((ts - start) / 900, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.innerHTML = (target * eased).toFixed(decimals) + suffix;
          if (p < 1) { window.requestAnimationFrame(tick); }
        };
        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });

    nums.forEach(function (el) { numIO.observe(el); });
  }

  /* 兜底：若动画因页面隐藏、帧调度等原因未跑完，1.6 秒后直接写入最终数值 */
  if (nums.length) {
    window.setTimeout(function () {
      nums.forEach(function (el) {
        var target = parseFloat(el.dataset.count);
        if (isNaN(target)) { return; }
        var decimals = (String(el.dataset.count).split('.')[1] || '').length;
        var suffixEl = el.querySelector('em');
        if (parseFloat(el.textContent) < target) {
          el.innerHTML = target.toFixed(decimals) + (suffixEl ? suffixEl.outerHTML : '');
        }
      });
    }, 1600);
  }
})();