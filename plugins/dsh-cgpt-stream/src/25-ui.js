    /* Generated UI: a ```dsh-ui fence carries {"items":[...]} JSON and renders
       as cards/tables/charts instead of a raw code block. Text nodes only, so
       model output can never inject markup. */

    function uiText(value) {
      if (value === undefined || typeof value === 'object') return ''
      return typeof value === 'string' ? value : String(value)
    }

    function uiList(value, cap, budget) {
      if (!Array.isArray(value)) {
        if (budget && value !== undefined) budget.reason = '组件数据格式不正确'
        return []
      }
      if (budget && value.length > cap) budget.reason = '超出显示上限'
      return value.slice(0, cap)
    }

    function uiNumber(value, fallback) {
      if (typeof value !== 'number' && typeof value !== 'string') return fallback
      const number = Number(value)
      return Number.isFinite(number) ? number : fallback
    }

    function uiTone(value) {
      return value === 'success' || value === 'warn' || value === 'danger' ? value : ''
    }

    function parseUiItems(source) {
      try {
        const value = JSON.parse(source)
        if (Array.isArray(value)) return value
        if (value && Array.isArray(value.items)) return value.items
      } catch (error) {}
      return null
    }

    function uiTable(props, budget) {
      const columns = uiList(props.columns, 8, budget).map(uiText)
      const rows = uiList(props.rows, 60, budget)
      return e('div', { className: 'cgpt-ui-table-wrap' },
        e('table', { className: 'cgpt-ui-table' },
          columns.length > 0
            ? e('thead', null, e('tr', null, columns.map((cell, i) => e('th', { key: i }, cell))))
            : null,
          e('tbody', null, rows.map((row, r) => e('tr', { key: r },
            uiList(row, 8, budget).map((cell, c) => e('td', { key: c }, uiText(cell)))
          )))
        )
      )
    }

    function uiBars(data, unit) {
      const max = data.reduce((peak, item) => Math.max(peak, Math.abs(item.value)), 0) || 1
      return e('div', { className: 'cgpt-ui-bars' }, data.map((item, i) =>
        e('div', { key: i, className: 'cgpt-ui-bar-row' },
          e('span', { className: 'cgpt-ui-bar-label' }, item.label),
          e('div', { className: 'cgpt-ui-bar-track' },
            e('div', {
              className: 'cgpt-ui-bar-fill',
              style: { width: (Math.abs(item.value) / max * 100).toFixed(1) + '%' },
            })
          ),
          e('span', { className: 'cgpt-ui-bar-value' }, uiText(item.value) + unit)
        )
      ))
    }

    function uiLine(data) {
      const width = 320
      const height = 96
      const pad = 8
      const values = data.map((item) => item.value)
      const max = Math.max.apply(null, values.concat([1]))
      const min = Math.min.apply(null, values.concat([0]))
      const span = max - min || 1
      const points = data.map((item, i) => {
        const x = data.length === 1 ? width / 2 : pad + (i / (data.length - 1)) * (width - pad * 2)
        const y = height - pad - ((item.value - min) / span) * (height - pad * 2)
        return [x, y]
      })
      return e('div', { className: 'cgpt-ui-chart-body' },
        e('svg', {
          className: 'cgpt-ui-svg',
          viewBox: '0 0 ' + width + ' ' + height,
          preserveAspectRatio: 'none',
          width: '100%',
          height: '120',
          'aria-hidden': 'true',
        },
          e('polyline', {
            className: 'cgpt-ui-path',
            points: points.map((point) => point[0].toFixed(1) + ',' + point[1].toFixed(1)).join(' '),
          }),
          points.map((point, i) => e('circle', { key: i, cx: point[0], cy: point[1], r: 2.5 }))
        ),
        e('div', { className: 'cgpt-ui-axis' }, data.map((item, i) => e('span', { key: i }, item.label)))
      )
    }

    function uiDonut(data) {
      const total = data.reduce((sum, item) => sum + Math.max(0, item.value), 0) || 1
      let offset = 25
      const arcs = data.map((item, i) => {
        const share = Math.max(0, item.value) / total * 100
        const arc = e('circle', {
          key: i,
          cx: 21,
          cy: 21,
          r: 15.9155,
          strokeDasharray: share + ' ' + (100 - share),
          strokeDashoffset: offset,
          className: 'cgpt-ui-arc cgpt-ui-arc-' + (i % 4),
        })
        offset -= share
        return arc
      })
      return e('div', { className: 'cgpt-ui-chart-body cgpt-ui-donut' },
        e('svg', { viewBox: '0 0 42 42', width: '128', height: '128', 'aria-hidden': 'true' }, arcs),
        e('div', { className: 'cgpt-ui-legend' }, data.map((item, i) =>
          e('div', { key: i, className: 'cgpt-ui-legend-row' },
            e('span', { className: 'cgpt-ui-legend-dot cgpt-ui-arc-' + (i % 4) }),
            e('span', { className: 'cgpt-ui-legend-label' }, item.label),
            e('span', { className: 'cgpt-ui-legend-value' }, uiText(item.value) + ' · ' +
              Math.round(Math.max(0, item.value) / total * 100) + '%')
          )
        ))
      )
    }

    function UiChart(props) {
      const item = props.item
      const unit = uiText(item.unit)
      const data = props.data.map((row) => ({
        label: uiText(row && row.label),
        value: uiNumber(row && row.value, 0),
      }))
      const kind = item.kind === 'line' || item.kind === 'donut' ? item.kind : 'bars'
      const [view, setView] = React.useState('chart')
      const head = e('div', { className: 'cgpt-ui-chart-head' },
        e('span', { className: 'cgpt-ui-card-title' }, uiText(item.title)),
        e('div', { className: 'cgpt-ui-tabs' },
          e('button', {
            type: 'button',
            className: cx('cgpt-ui-tab', view === 'chart' && 'is-active'),
            'aria-pressed': view === 'chart',
            onClick: () => setView('chart'),
          }, '图表'),
          e('button', {
            type: 'button',
            className: cx('cgpt-ui-tab', view === 'table' && 'is-active'),
            'aria-pressed': view === 'table',
            onClick: () => setView('table'),
          }, '数据')
        )
      )
      const body = view === 'table'
        ? uiTable({ columns: ['项目', '数值' + unit], rows: data.map((row) => [row.label, row.value]) })
        : kind === 'line' ? uiLine(data) : kind === 'donut' ? uiDonut(data) : uiBars(data, unit)
      return e('div', { className: 'cgpt-ui-card cgpt-ui-chart' }, head, body)
    }

    const DraftContext = React.createContext(null)

    function UiChoices({ label, options }) {
      const name = React.useId()
      return e('fieldset', { className: 'cgpt-ui-choices' }, e('legend', null, label),
        options.map((option, i) => e('label', { key: i },
          e('input', { type: 'radio', name, value: option, 'data-cgpt-field': label }), option)))
    }

    function draftRevision(state) {
      return state?.phase === 'plain' && state.draft === '' && state.attachmentIds?.length === 0
        ? state.draftRev : null
    }

    function UiDraft({ content, blocked }) {
      const host = React.useContext(DraftContext)
      const actions = host?.inputActions
      const rev = host?.useInput?.(draftRevision)
      const [review, setReview] = React.useState(null)
      const [notice, setNotice] = React.useState('')
      const cancel = () => { setReview(null); setNotice('') }
      const preview = (event) => {
        const button = event.target.closest('[data-cgpt-draft]')
        if (!button) return
        cancel()
        if (blocked || !actions?.captureInsertion || !actions.insertText || !host.sessionId) {
          setNotice('卡片不完整或此会话不支持回填。')
          return
        }
        if (!Number.isInteger(rev)) { setNotice('请先清空草稿和附件，并等待输入区可用。'); return }
        const span = actions.captureInsertion()
        if (span.draftRev !== rev) { setNotice('草稿已变化，请重试。'); return }
        const lines = ['卡片回复：' + button.dataset.cgptDraft]
        for (const field of event.currentTarget.querySelectorAll('[data-cgpt-field]')) {
          if (field.type === 'radio' && !field.checked) continue
          if (field.value.trim()) lines.push(field.dataset.cgptField + '：' + field.value)
        }
        const text = lines.join('\n')
        if (text.length > 4096) { setNotice('回复超过 4096 字，请缩短后重试。'); return }
        setReview({ text, span, actions, sessionId: host.sessionId })
      }
      const confirm = () => {
        const ok = actions === review.actions && host.sessionId === review.sessionId &&
          rev === review.span.draftRev && actions.insertText(review.text, review.span)
        setReview(null)
        setNotice(ok ? '已回填到输入区，尚未发送。' : '草稿或会话已变化，未写入。')
      }
      return e('div', { className: 'cgpt-ui', onClick: preview, onChange: cancel }, content,
        review ? e('div', { className: 'cgpt-ui-card cgpt-ui-review', role: 'group', 'aria-label': '回填预览' },
          e('strong', null, '回填到当前会话草稿？不会自动发送。'),
          e('pre', null, review.text),
          e('div', null,
            e('button', { type: 'button', className: 'cgpt-ui-action', onClick: confirm }, '确认回填'),
            e('button', { type: 'button', className: 'cgpt-ui-action', onClick: cancel }, '取消'))) : null,
        e('div', { role: 'status' }, notice))
    }

    function renderUiItem(item, key, depth, budget) {
      if (!item || typeof item !== 'object' || depth > 8 || budget.left <= 0) {
        budget.reason = depth > 8 || budget.left <= 0 ? '超出显示上限' : '组件数据格式不正确'
        return null
      }
      budget.left--
      if (item.unsupported) budget.reason = '包含不支持的组件'
      const tone = uiTone(item.tone)
      switch (item.type) {
        case 'callout':
          return e('div', { key, className: cx('cgpt-ui-callout', tone && 'cgpt-ui-tone-' + tone) }, uiText(item.content))
        case 'stat':
          return e('div', { key, className: cx('cgpt-ui-stat', tone && 'cgpt-ui-tone-' + tone) },
            e('div', { className: 'cgpt-ui-stat-value' }, uiText(item.value)),
            e('div', { className: 'cgpt-ui-stat-label' }, uiText(item.label)),
            item.delta ? e('div', { className: 'cgpt-ui-stat-delta' }, uiText(item.delta)) : null
          )
        case 'stats':
          return e('div', { key, className: 'cgpt-ui-stats' },
            uiList(item.items, 6, budget).map((stat, i) =>
              renderUiItem({ ...(stat || {}), type: 'stat' }, key + '-' + i, depth + 1, budget))
          )
        case 'chart':
          return e(UiChart, { key, item, data: uiList(item.data, 12, budget) })
        case 'table':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiTable(item, budget)
          )
        case 'steps':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            e('ol', { className: 'cgpt-ui-steps' }, uiList(item.steps, 8, budget).map((step, i) => {
              const entry = step && typeof step === 'object' ? step : { title: step }
              /* steps carry done/active/todo/failed, the tone classes success/danger. */
              const stepTone = entry.state === 'done' ? 'success' : entry.state === 'failed' ? 'danger' : ''
              return e('li', { key: i, className: cx('cgpt-ui-step', stepTone && 'cgpt-ui-tone-' + stepTone) },
                e('span', { className: 'cgpt-ui-step-index' }, String(i + 1)),
                e('div', { className: 'cgpt-ui-step-body' },
                  e('div', { className: 'cgpt-ui-step-title' }, uiText(entry.title)),
                  entry.desc ? e('div', { className: 'cgpt-ui-step-desc' }, uiText(entry.desc)) : null
                )
              )
            }))
          )
        case 'progress':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiList(item.items, 6, budget).map((row, i) => {
              const value = uiNumber(row && row.value, 0)
              /* An explicitly non-positive max is invalid input, not "unspecified": never fabricate a 100. */
              const given = uiNumber(row && row.max, NaN)
              const max = Number.isFinite(given) ? Math.max(0, given) : 100
              const pct = max > 0 ? Math.max(0, Math.min(100, value / max * 100)) : 0
              const barTone = uiTone(row && row.tone)
              return e('div', { key: i, className: 'cgpt-ui-progress' },
                e('div', { className: 'cgpt-ui-progress-head' },
                  e('span', null, uiText(row && row.label)),
                  e('span', { className: 'cgpt-ui-progress-value' }, max > 0 ? uiText(value) + ' / ' + uiText(max) : uiText(value))
                ),
                max > 0 ? e('div', { className: 'cgpt-ui-progress-track' },
                  e('div', {
                    className: cx('cgpt-ui-progress-fill', barTone && 'cgpt-ui-tone-' + barTone),
                    style: { width: pct.toFixed(1) + '%' },
                  })
                ) : null
              )
            })
          )
        case 'tags':
          return e('div', { key, className: 'cgpt-ui-tags' }, uiList(item.items, 12, budget).map((tag, i) => {
            const entry = tag && typeof tag === 'object' ? tag : { label: tag }
            const tagTone = uiTone(entry.tone)
            return e('span', { key: i, className: cx('cgpt-ui-tag', tagTone && 'cgpt-ui-tone-' + tagTone) }, uiText(entry.label))
          }))
        case 'keyvalue':
          return e('div', { key, className: 'cgpt-ui-card cgpt-ui-kv' }, uiList(item.pairs, 12, budget).map((pair, i) =>
            e('div', { key: i, className: 'cgpt-ui-kv-row' },
              e('span', { className: 'cgpt-ui-kv-key' }, uiText(pair && pair.label)),
              e('span', { className: 'cgpt-ui-kv-value' }, uiText(pair && pair.value))
            )
          ))
        case 'collapse':
          return e('details', { key, className: 'cgpt-ui-card cgpt-ui-collapse' },
            e('summary', null, uiText(item.title) || '展开详情'),
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget)))
        case 'input':
        case 'select':
        case 'choices':
        case 'button': {
          if (budget.draftAllowed === false) return null
          const label = uiText(item.label).trim()
          if (!label || label.length > 120 || (item.type === 'button' && item.action !== 'draft')) {
            budget.reason = '不支持的操作或无效标签'
            return null
          }
          if (budget.pending) return null
          if (item.type === 'button') {
            budget.draft = true
            return e('button', { key, type: 'button', className: 'cgpt-ui-action', 'data-cgpt-draft': label }, label)
          }
          const field = { 'data-cgpt-field': label, className: 'cgpt-ui-field' }
          if (item.type === 'input') return e('label', { key }, label,
            e('input', { ...field, type: 'text', autoComplete: 'off', maxLength: 1024, placeholder: uiText(item.placeholder) }))
          const options = uiList(item.options, 24, budget).map((o) => uiText(o?.label ?? o).trim())
          if (!options.length || options.some((o) => !o || o.length > 120)) {
            budget.reason = '选项格式不正确'
            return null
          }
          if (item.type === 'choices') return e(UiChoices, { key, label, options })
          return e('label', { key }, label, e('select', field, e('option', { value: '' }, '请选择'),
            options.map((o, i) => e('option', { key: i, value: o }, o))))
        }
        case 'text':
          return e('div', { key, className: 'cgpt-ui-text' }, uiText(item.content))
        case 'card':
          return e('div', { key, className: 'cgpt-ui-card' },
            item.title ? e('div', { className: 'cgpt-ui-card-title' }, uiText(item.title)) : null,
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget))
          )
        case 'row':
        case 'col':
        case 'grid': {
          const cols = Math.min(4, Math.max(1, uiNumber(item.cols, 2)))
          const layout = item.type === 'grid' ? 'cgpt-ui-grid cgpt-ui-grid-' + cols : 'cgpt-ui-' + item.type
          return e('div', { key, className: layout },
            uiList(item.items, 24, budget).map((child, i) => renderUiItem(child, key + '-' + i, depth + 1, budget))
          )
        }
        default:
          budget.reason = '包含不支持的组件'
          return null
      }
    }

    function UiOriginal({ source, reason }) {
      const [open, setOpen] = React.useState(false)
      return e('details', { className: 'cgpt-ui-pending', onToggle: (event) => setOpen(event.currentTarget.open) },
        e('summary', null, reason + ' · 查看完整原文'),
        open ? e('pre', null, source) : null)
    }

    function renderUiItems(items, source, pendingReason, settings) {
      const budget = { left: 200, reason: '', pending: !!pendingReason, draftAllowed: !settings || settings.draft !== false }
      const children = uiList(items, 24, budget).map((item, i) => renderUiItem(item, 'ui-' + i, 0, budget))
      const reason = pendingReason || budget.reason
      if (reason) children.push(e(UiOriginal, { key: 'original', source, reason }))
      if (budget.draft) return e(UiDraft, { key: source, content: children, blocked: !!reason })
      return e('div', { className: 'cgpt-ui', key: budget.pending ? 'preview' : source }, children)
    }
