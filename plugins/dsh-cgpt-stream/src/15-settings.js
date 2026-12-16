    /* Runtime switches: declared as volatile fields on the Host Config, read and
       written through the host settings service so they survive reloads. */
    const SETTINGS_NS = ['cgpt-stream', 'dsh-cgpt-stream']
    const SETTING_DEFS = [
      { key: 'cards', label: 'dsh-ui 卡片', hint: '渲染 ```dsh-ui JSON 围栏为卡片' },
      { key: 'openui', label: 'OpenUI 卡片', hint: '渲染 ```openui / openui-lang 围栏' },
      { key: 'draft', label: '草稿确认回填', hint: '卡片里的选择与输入可预览后回填输入区' },
      { key: 'windowing', label: '长会话窗口化', hint: '只挂载最近 80 条，更早的按需加载' },
      { key: 'copy', label: '复制按钮', hint: '消息与工具结果上的复制操作' },
      { key: 'tools', label: '工具调用', hint: '显示工具调用卡片' },
      { key: 'reasoning', label: '思考过程', hint: '显示思考过程块' },
      { key: 'usage', label: 'token 用量', hint: '显示每轮 token 统计' },
    ]
    const SETTING_KEYS = SETTING_DEFS.map((def) => def.key)
    const DEFAULT_SETTINGS = Object.freeze(SETTING_KEYS.reduce((out, key) => { out[key] = true; return out }, {}))

    /* Only an explicit false from the config projection turns a feature off. */
    function normalizeSettings(value) {
      const out = {}
      for (const key of SETTING_KEYS) out[key] = Boolean(!value || value[key] !== false)
      return out
    }

    function settingsUnwrap(response) {
      if (!response || typeof response !== 'object' || typeof response.ok !== 'boolean') return response
      if (!response.ok) {
        const error = response.error
        throw new Error(error && typeof error === 'object' && typeof error.message === 'string'
          ? error.message : 'settings request was refused')
      }
      return response.value
    }

    function settingsTimeout(promise, ms, label) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(label + ' timed out after ' + ms + ' ms')), ms)
        Promise.resolve(promise).then(
          (value) => { clearTimeout(timer); resolve(value) },
          (error) => { clearTimeout(timer); reject(error) }
        )
      })
    }

    function looksLikeSettings(view) {
      if (!view || typeof view !== 'object') return false
      const value = view.value && typeof view.value === 'object' ? view.value : {}
      if (SETTING_KEYS.some((key) => typeof value[key] === 'boolean')) return true
      const schema = view.schema && typeof view.schema === 'object' ? view.schema : null
      const fields = schema && (schema.dict || schema.properties)
      return Boolean(fields && typeof fields === 'object' && 'cards' in fields && 'windowing' in fields)
    }

    /* Entry ids are the primary key; a renamed mount still matches the schema. */
    function pickSettingsNamespace(result) {
      const namespaces = result && Array.isArray(result.namespaces) ? result.namespaces : []
      for (const id of SETTINGS_NS) {
        const exact = namespaces.find((view) => view && view.ns === id)
        if (exact !== undefined) return exact
      }
      return namespaces.find(looksLikeSettings) || null
    }

    async function readSettings(remote) {
      const service = remote && remote.settings
      if (!service || typeof service.describe !== 'function') {
        return { supported: false, writable: false, settings: DEFAULT_SETTINGS, ns: null, revision: null }
      }
      const result = settingsUnwrap(await service.describe())
      const view = pickSettingsNamespace(result)
      return {
        supported: true,
        writable: !(result && result.writable === false),
        settings: normalizeSettings(view && view.value),
        ns: view ? view.ns : null,
        revision: view && typeof view.revision === 'number' ? view.revision : null,
      }
    }

    async function writeSettings(remote, ns, revision, patch) {
      const service = remote && remote.settings
      if (!service || typeof service.update !== 'function') throw new Error('settings service unavailable')
      const args = [ns, patch]
      if (typeof revision === 'number') args.push(revision)
      return settingsUnwrap(await service.update(...args))
    }

    /* State lives in a small store so async describe/update results always
       reconcile with the latest local state; the component subscribes to it. */
    function createSettingsStore(remote) {
      const supported = Boolean(remote && remote.settings)
      let state = {
        settings: DEFAULT_SETTINGS,
        phase: supported ? 'loading' : 'unavailable',
        supported,
        writable: supported,
        ns: null,
        revision: null,
        pending: false,
        error: '',
      }
      const listeners = new Set()
      const set = (next) => { state = next; for (const listener of listeners) listener() }

      async function load() {
        if (!state.supported) return state
        try {
          const result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe')
          set({
            ...state,
            settings: result.settings,
            phase: result.ns ? 'ready' : 'unavailable',
            writable: result.writable,
            ns: result.ns,
            revision: result.revision,
            pending: false,
            error: result.ns ? '' : '未找到插件设置命名空间，开关仅本次会话有效。',
          })
        } catch (error) {
          set({ ...state, phase: 'error', pending: false, error: describeError(error) })
        }
        return state
      }

      async function refresh() {
        try {
          const result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe')
          set({
            ...state,
            settings: result.ns ? result.settings : state.settings,
            phase: result.ns ? 'ready' : 'unavailable',
            writable: result.writable,
            ns: result.ns,
            revision: result.revision,
            pending: false,
            error: result.ns ? '' : '未找到插件设置命名空间，开关仅本次会话有效。',
          })
        } catch (error) {
          set({ ...state, pending: false, error: describeError(error) })
        }
        return state
      }

      /* Toggle applies immediately, then persists to the plugin Config. A
         refusal rolls back and resyncs the revision for the next attempt. */
      async function toggle(key, value) {
        if (!Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) return state
        const want = value !== false
        if (state.pending || state.settings[key] === want) return state
        const prev = state
        const optimistic = normalizeSettings({ ...prev.settings, [key]: want })
        const canPersist = prev.phase === 'ready' && prev.writable !== false && prev.ns && remote && remote.settings
        if (!canPersist) {
          set({ ...prev, settings: optimistic, error: '' })
          return state
        }
        set({ ...prev, settings: optimistic, pending: true, error: '' })
        try {
          await settingsTimeout(writeSettings(remote, prev.ns, prev.revision, { [key]: want }), 15000, 'settings/update')
          let result = null
          for (let attempt = 0; attempt < 4; attempt++) {
            if (attempt > 0) await new Promise((resolve) => setTimeout(resolve, [0, 120, 300, 700][attempt]))
            try { result = await settingsTimeout(readSettings(remote), 10000, 'settings/describe') } catch (error) { result = null }
            if (result && result.ns && result.settings[key] === want) break
          }
          const confirmed = Boolean(result && result.ns && result.settings[key] === want)
          set({
            ...state,
            settings: confirmed ? result.settings : state.settings,
            phase: 'ready',
            writable: result ? result.writable : state.writable,
            ns: result && result.ns ? result.ns : state.ns,
            revision: result && result.revision != null ? result.revision : state.revision,
            pending: false,
            error: '',
          })
        } catch (error) {
          set({ ...prev, settings: prev.settings, pending: false, error: describeError(error) })
          await refresh()
          set({ ...state, error: describeError(error) })
        }
        return state
      }

      return {
        getState: () => state,
        subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
        load,
        toggle,
      }
    }

    function SettingsPanel(props) {
      const state = props.state
      const variant = props.variant
      const locked = state.pending || state.phase === 'loading' || (state.phase === 'ready' && state.writable === false)
      const note = state.phase === 'loading' ? '正在读取设置…'
        : state.phase === 'unavailable' ? '设置服务不可用，开关仅本次会话有效。'
        : state.phase === 'error' ? '设置读取失败，开关仅本次会话有效。'
        : state.writable === false ? '设置当前为只读。'
        : '设置保存在插件配置中，刷新或重载后保持。'
      return e('div', { className: 'cgpt-settings', id: 'cgpt-settings-panel', role: 'dialog', 'aria-label': '视图设置' },
        e('div', { className: 'cgpt-settings-head' },
          e('strong', null, '视图设置'),
          e('button', { type: 'button', className: 'cgpt-settings-close', 'aria-label': '关闭设置', onClick: props.onClose }, '×')
        ),
        e('div', { className: 'cgpt-settings-label' }, '对话样式'),
        e('div', { className: 'cgpt-settings-styles', role: 'group', 'aria-label': '对话样式' },
          VARIANTS.map((entry) => e('button', {
            key: entry.id,
            type: 'button',
            className: cx('cgpt-settings-style', variant === entry.id && 'is-active'),
            'aria-pressed': variant === entry.id,
            onClick: () => props.onVariant(entry.id),
            title: entry.hint,
          }, e('b', null, entry.id), e('span', null, entry.name)))
        ),
        e('div', { className: 'cgpt-settings-label' }, '功能开关'),
        e('div', { className: 'cgpt-settings-list' },
          SETTING_DEFS.map((def) => e('label', { key: def.key, className: 'cgpt-settings-row', title: def.hint },
            e('span', { className: 'cgpt-settings-text' },
              e('span', { className: 'cgpt-settings-name' }, def.label),
              e('span', { className: 'cgpt-settings-hint' }, def.hint)
            ),
            e('input', {
              type: 'checkbox',
              role: 'switch',
              className: 'cgpt-settings-toggle',
              'aria-label': def.label,
              'data-cgpt-setting': def.key,
              checked: state.settings[def.key] !== false,
              disabled: locked,
              onChange: () => props.onToggle(def.key, state.settings[def.key] === false),
            })
          ))
        ),
        state.error ? e('div', { className: 'cgpt-settings-error', role: 'alert' }, state.error) : null,
        e('div', { className: 'cgpt-settings-note' }, note)
      )
    }
