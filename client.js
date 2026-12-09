/**
 * dsh-show-hidden-session — Client entry.
 *
 * Lists every conversation draft persisted in localStorage, including drafts
 * whose Session no longer appears in the sidebar (blank / hidden sessions), and
 * offers to open the original Session, move the text into a new Session, copy
 * it, download it, or delete it.
 *
 * The button lives in the sidebar footer; the rescue panel renders in the
 * frame-wide overlay slot so it is not clipped by the sidebar.
 */
window.__ModuleLoader__.load({
  id: 'dsh-show-hidden-session',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const DRAFT_PREFIX = 'dsh.conversation.';

    let pluginCtx = null;
    let open = false;
    let currentVisibleIds = null;
    let copiedId = null;
    const listeners = new Set();

    function emit() {
      for (const fn of Array.from(listeners)) {
        try { fn(); } catch { /* keep other listeners alive */ }
      }
    }

    function subscribe(fn) {
      listeners.add(fn);
      return () => { listeners.delete(fn); };
    }

    const isZh = () => String((typeof navigator !== 'undefined' && navigator.language) || '').toLowerCase().startsWith('zh');
    const L = (en, zh) => (isZh() ? zh : en);

    function readDrafts() {
      const out = [];
      try {
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key || !key.startsWith(DRAFT_PREFIX)) continue;
          const sessionId = key.slice(DRAFT_PREFIX.length);
          if (!sessionId) continue;
          let raw = null;
          try { raw = JSON.parse(localStorage.getItem(key) || 'null'); } catch { continue; }
          const draft = raw && raw.draft;
          let text = '';
          if (typeof draft === 'string') text = draft;
          else if (draft && typeof draft.text === 'string') text = draft.text;
          if (!text || !text.trim()) continue;
          let at = 0;
          const view = raw && raw.view;
          if (view && typeof view === 'object') {
            const t = view.updatedAt ?? view.at;
            if (typeof t === 'number') at = t;
          }
          out.push({ sessionId, key, text, length: text.length, at });
        }
      } catch { /* localStorage unavailable */ }
      return out.sort((a, b) => b.at - a.at);
    }

    /** Rendering-time hook read: returns the set of Session ids the sidebar lists, or null. */
    function readVisibleIds(props) {
      try {
        if (!props || typeof props.useSessions !== 'function') return null;
        const state = props.useSessions();
        if (!state) return null;
        let ids = state.ids;
        if (!ids && state.sessions) ids = Object.keys(state.sessions);
        if (!ids) return null;
        return new Set(Array.from(ids));
      } catch {
        return null;
      }
    }

    function shortId(id) {
      if (!id) return '';
      return id.length > 12 ? id.slice(0, 8) + '…' + id.slice(-3) : id;
    }

    function icon(size) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 36 36', fill: 'none', 'aria-hidden': 'true',
        style: { display: 'block', flexShrink: 0 },
      }, [
        h('path', { key: 'doc', d: 'M9 5.5h14.5L29 11v16.5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V8.5a3 3 0 0 1 3-3Z', fill: '#eef5fb', stroke: '#247bbf', strokeWidth: 2.2, strokeLinejoin: 'round' }),
        h('path', { key: 'fold', d: 'M23.5 5.5 29 11h-5.5V5.5Z', fill: '#247bbf' }),
        h('path', { key: 'eye', d: 'M12.5 21.5c1.6-2.5 3.4-3.8 5.5-3.8s3.9 1.3 5.5 3.8c-1.6 2.5-3.4 3.8-5.5 3.8s-3.9-1.3-5.5-3.8Z', fill: '#ffffff', stroke: '#247bbf', strokeWidth: 1.6, strokeLinejoin: 'round' }),
        h('circle', { key: 'pupil', cx: 18, cy: 21.5, r: 1.9, fill: '#247bbf' }),
        h('path', { key: 'line', d: 'M11 28.5h14', stroke: '#8aa0b4', strokeWidth: 1.6, strokeLinecap: 'round' }),
      ]);
    }

    function actionButton(key, label, onClick, tone) {
      return h('button', {
        key,
        type: 'button',
        onClick: (event) => { event.stopPropagation(); onClick(); },
        style: {
          border: '1px solid var(--dsw-alias-border-l1)',
          background: tone === 'primary' ? 'var(--dsw-alias-brand-primary)' : 'transparent',
          color: tone === 'primary' ? '#fff' : tone === 'danger' ? 'var(--dsw-alias-state-error-primary)' : 'var(--dsw-alias-label-secondary)',
          borderRadius: 6,
          padding: '3px 10px',
          font: 'inherit',
          fontSize: 12,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
        },
      }, label);
    }

    function FooterAction(props) {
      const [, force] = React.useState(0);
      React.useEffect(() => subscribe(() => force((n) => n + 1)), []);
      const [hovered, setHovered] = React.useState(false);

      // Rendering-time read keeps the hook usage legal and refreshes the visibility set.
      currentVisibleIds = readVisibleIds(props);

      const drafts = readDrafts();
      const wide = !!(props && props.wide);
      const label = L('Draft rescue', '草稿救援');

      return h('button', {
        type: 'button',
        title: label,
        'aria-label': label,
        onMouseEnter: () => setHovered(true),
        onMouseLeave: () => setHovered(false),
        onClick: () => { open = !open; emit(); },
        style: {
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          border: 'none',
          borderRadius: 6,
          cursor: 'pointer',
          color: 'var(--dsw-alias-label-secondary)',
          background: hovered ? 'var(--dsw-alias-bg-layer-1)' : 'transparent',
          padding: wide ? '5px 9px' : '6px',
          font: 'inherit',
          fontSize: 12.5,
        },
      }, [
        icon(wide ? 15 : 18),
        wide ? h('span', { key: 'text' }, label) : null,
        drafts.length > 0 ? h('span', {
          key: 'badge',
          style: {
            minWidth: 16,
            height: 16,
            padding: '0 4px',
            borderRadius: 8,
            background: 'var(--dsw-alias-brand-primary)',
            color: '#fff',
            fontSize: 10,
            lineHeight: '16px',
            textAlign: 'center',
            fontWeight: 600,
          },
        }, String(drafts.length)) : null,
      ]);
    }

    function DraftPanel() {
      const [, force] = React.useState(0);
      React.useEffect(() => subscribe(() => force((n) => n + 1)), []);
      if (!open) return null;

      const drafts = readDrafts();
      const hiddenOf = (id) => (currentVisibleIds ? !currentVisibleIds.has(id) : null);

      function close() { open = false; emit(); }

      function copyDraft(draft) {
        const mark = () => {
          copiedId = draft.sessionId;
          emit();
          setTimeout(() => {
            if (copiedId === draft.sessionId) { copiedId = null; emit(); }
          }, 1400);
        };
        const fallback = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = draft.text;
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            mark();
          } catch { /* ignore */ }
        };
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(draft.text).then(mark, fallback);
          } else {
            fallback();
          }
        } catch { fallback(); }
      }

      function workspace() {
        if (!pluginCtx) return null;
        try { return pluginCtx.uiWorkspace || (typeof pluginCtx.get === 'function' ? pluginCtx.get('uiWorkspace') : null); } catch { return null; }
      }

      function openDraft(draft) {
        const ws = workspace();
        try {
          if (ws && typeof ws.openSession === 'function') {
            ws.openSession(draft.sessionId);
            close();
            return;
          }
        } catch { /* fall through to copy */ }
        copyDraft(draft);
      }

      function intoNewSession(draft) {
        const ws = workspace();
        try {
          if (ws && typeof ws.startSession === 'function') {
            ws.startSession(undefined, { prompt: draft.text, whenDraftExists: 'append' });
            close();
            return;
          }
        } catch { /* fall through to copy */ }
        copyDraft(draft);
      }

      function downloadDraft(draft) {
        try {
          const blob = new Blob([draft.text], { type: 'text/plain;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'dsh-draft-' + draft.sessionId.slice(0, 8) + '.txt';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch { /* ignore */ }
      }

      function removeDraft(draft) {
        try { localStorage.removeItem(draft.key); } catch { /* ignore */ }
        emit();
      }

      const rows = drafts.map((draft) => h('div', {
        key: draft.sessionId,
        style: {
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 8,
          padding: '10px 12px',
          background: 'var(--dsw-alias-bg-layer-1)',
        },
      }, [
        h('div', { key: 'head', style: { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 } }, [
          h('span', { key: 'id', style: { fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace', fontSize: 12, color: 'var(--dsw-alias-label-primary)', whiteSpace: 'nowrap' } }, shortId(draft.sessionId)),
          h('span', { key: 'len', style: { fontSize: 11.5, color: 'var(--dsw-alias-label-secondary)' } }, L(draft.length + ' chars', draft.length + ' 字符')),
          hiddenOf(draft.sessionId) ? h('span', { key: 'hidden', style: { fontSize: 11, padding: '1px 6px', borderRadius: 8, background: 'var(--dsw-alias-bg-base)', color: 'var(--dsw-alias-label-secondary)' } }, L('hidden', '已隐藏')) : null,
          h('span', { key: 'spacer', style: { flex: 1 } }),
          copiedId === draft.sessionId ? h('span', { key: 'copied', style: { fontSize: 11.5, color: 'var(--dsw-alias-state-success-primary)' } }, L('copied', '已复制')) : null,
        ]),
        h('div', { key: 'preview', style: { margin: '6px 0 9px', fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, draft.text.slice(0, 160)),
        h('div', { key: 'actions', style: { display: 'flex', flexWrap: 'wrap', gap: 6 } }, [
          actionButton('open', L('Open session', '打开会话'), () => openDraft(draft), 'primary'),
          actionButton('new', L('Into new session', '填入新会话'), () => intoNewSession(draft)),
          actionButton('copy', L('Copy', '复制'), () => copyDraft(draft)),
          actionButton('download', L('Download', '下载'), () => downloadDraft(draft)),
          actionButton('delete', L('Delete', '删除'), () => removeDraft(draft), 'danger'),
        ]),
      ]));

      return h('div', {
        style: {
          position: 'fixed',
          inset: 0,
          zIndex: 1000,
          pointerEvents: 'auto',
          background: 'rgba(0, 0, 0, 0.35)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
        },
        onClick: close,
      }, [
        h('div', {
          key: 'panel',
          onClick: (event) => event.stopPropagation(),
          style: {
            width: 'min(640px, 94vw)',
            maxHeight: '76vh',
            overflow: 'auto',
            background: 'var(--dsw-alias-bg-base)',
            border: '1px solid var(--dsw-alias-border-l1)',
            borderRadius: 12,
            boxShadow: '0 16px 48px rgba(0, 0, 0, 0.28)',
            padding: 16,
          },
        }, [
          h('div', { key: 'title', style: { display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 } }, [
            icon(18),
            h('span', { key: 't', style: { fontSize: 14, fontWeight: 600, color: 'var(--dsw-alias-label-primary)' } }, L('Draft rescue', '草稿救援')),
            h('span', { key: 'spacer', style: { flex: 1 } }),
            h('button', {
              key: 'close',
              type: 'button',
              onClick: close,
              'aria-label': L('Close', '关闭'),
              style: { border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, lineHeight: 1, color: 'var(--dsw-alias-label-secondary)', padding: '2px 6px' },
            }, '×'),
          ]),
          h('div', { key: 'hint', style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', marginBottom: 12 } },
            L(
              'Unsent drafts stored for sessions. Open the original session to restore its draft, or move the text into a new session.',
              '这里列出已保存但未发送的会话草稿。可打开原会话恢复草稿，或把文本填入新会话。',
            )),
          drafts.length === 0
            ? h('div', { key: 'empty', style: { padding: '18px 8px', textAlign: 'center', fontSize: 12.5, color: 'var(--dsw-alias-label-secondary)' } }, L('No drafts found.', '没有发现草稿。'))
            : h('div', { key: 'list', style: { display: 'flex', flexDirection: 'column', gap: 8 } }, rows),
        ]),
      ]);
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        pluginCtx = ctx;
        ctx.slots.inject('sidebar.footer.action', () => ctx.slots.register({
          name: 'sidebar.footer.action',
          id: 'dsh-show-hidden-session',
          order: 90,
          label: () => L('Draft rescue', '草稿救援'),
        }, FooterAction));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'dsh-show-hidden-session-panel',
          order: 90,
        }, DraftPanel));
      },
    };
  },
});

