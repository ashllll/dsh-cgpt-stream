    /** Turn a node Location into its turn number; the official shape is nested. */
    function nodeTurn(node) {
      const location = node && node.location
      if (location && (location.kind === 'turn' || location.kind === 'step')) {
        const turn = location.turn && location.turn.turn
        if (Number.isFinite(turn)) return turn
      }
      const data = node && node.data
      return data && Number.isFinite(data.turn) ? data.turn : null
    }

    function newAssistant(key, turn, time) {
      return {
        kind: 'assistant',
        key: 'assistant-' + String(turn == null ? 'x' : turn) + '-' + key,
        turn,
        parts: [],
        running: false,
        interrupted: false,
        settled: false,
        closed: false,
        pending: false,
        time: Number.isFinite(time) ? time : null,
        tail: null,
        usage: null,
        attachments: 0,
      }
    }

    /** Merge adjacent text/reasoning fragments so stream updates do not fragment the DOM. */
    function appendPart(item, part) {
      const last = item.parts[item.parts.length - 1]
      if ((part.type === 'text' || part.type === 'reasoning') && last && last.type === part.type) {
        last.text += part.text
        return
      }
      item.parts.push(part)
    }

    /**
     * Project ChatSnapshot nodes into transcript items.
     *
     * Assistant steps and tool calls of one turn become one assistant item, in
     * node order. Context, system prompts, turn process rows, commands and other
     * non-conversation nodes are deliberately skipped.
     */
    function buildItems(snapshot) {
      const items = []
      const order = snapshot && snapshot.order
      const nodes = snapshot && snapshot.nodes
      if (!Array.isArray(order) || !nodes || typeof nodes.get !== 'function') return items

      let current = null
      const flush = () => {
        /* current.tail: a turn tail landing on an empty assistant still pushes, so the row keeps the turn's usage. */
        if (current && (current.parts.length > 0 || current.running || current.interrupted || current.tail)) items.push(current)
        current = null
      }

      for (const key of order) {
        let node
        try { node = nodes.get(key) } catch (error) { continue }
        if (!node || node.visibility === 'hidden') continue
        const data = node.data || {}

        if (node.kind === 'user' || node.kind === 'steering') {
          flush()
          const text = textOf(data.content)
          const attachments = attachmentCount(data.content)
          if (text || attachments > 0) {
            items.push({
              kind: 'user',
              key: 'user-' + key,
              role: node.kind,
              text,
              attachments,
              time: data.time,
              seq: data.seq,
            })
          }
          continue
        }

        if (node.kind === 'assistant-step') {
          const turn = nodeTurn(node)
          if (!current || current.turn !== turn) {
            flush()
            current = newAssistant(key, turn, data.time)
          }
          if (data.status === 'running') current.running = true
          if (data.status === 'interrupted') current.interrupted = true
          if (data.status !== 'running' && data.status !== 'interrupted') current.settled = true
          if (Number.isFinite(data.time) && current.time == null) current.time = data.time
          const blocks = Array.isArray(data.blocks) ? data.blocks : []
          for (const block of blocks) {
            if (!block) continue
            if (block.kind === 'text' && block.text) appendPart(current, { type: 'text', text: block.text })
            else if (block.kind === 'reasoning' && block.text) appendPart(current, { type: 'reasoning', text: block.text })
            else if (block.kind === 'image') current.attachments++
          }
          continue
        }

        if (node.kind === 'tool-call') {
          const turn = nodeTurn(node)
          if (!current || current.turn !== turn) {
            flush()
            current = newAssistant(key, turn, null)
          }
          const root = data.root
          current.parts.push({ type: 'tool', tool: root, key: 'tool-' + key })
          if (!root || !('kind' in root)) current.running = true
          continue
        }

        if (node.kind === 'turn-tail') {
          let target = current && current.turn === data.turn ? current : null
          if (!target) {
            for (let index = items.length - 1; index >= 0; index--) {
              if (items[index].kind === 'assistant' && items[index].turn === data.turn) {
                target = items[index]
                break
              }
            }
          }
          if (target) {
            target.tail = data
            target.usage = data.tokenUsage || null
            target.running = false
            target.closed = true
            if (target === current) flush()
          }
          continue
        }

        if (node.kind === 'turn-error') {
          flush()
          items.push({
            kind: 'error',
            key: 'error-' + key,
            message: data.message || '本轮失败',
            code: data.code || '',
            time: data.time,
          })
          continue
        }

        if (node.kind === 'turn-max-tokens') {
          flush()
          items.push({ kind: 'note', key: 'note-' + key, text: '本轮达到输出上限，回答可能被截断。' })
          continue
        }

        if (node.kind === 'compaction') {
          flush()
          items.push({
            kind: 'note',
            key: 'note-' + key,
            text: '上下文已压缩',
            summary: typeof data.summary === 'string' ? data.summary : '',
          })
          continue
        }

        if (node.kind === 'model-retry') {
          flush()
          const state = data.current && data.current.retryState
          const location = node.location
          const closed = Boolean(location && ((location.step && location.step.status === 'closed') || (location.turn && location.turn.status === 'closed')))
          const active = !closed && (state === 'scheduled' || state === 'started')
          const label = active ? '模型请求重试中…' : state === 'cancelled' || (closed && state === 'scheduled') ? '模型请求重试已取消' : '模型请求已重试'
          items.push({ kind: 'note', key: 'note-' + key, text: label })
          continue
        }
      }

      flush()
      for (const item of items) markItem(item)
      return items
    }

    /** A running turn with no assistant row yet still needs a visible thinking row. */
    function withPending(items, snapshot) {
      const timeline = snapshot && snapshot.timeline
      const turnOrder = timeline && timeline.turnOrder
      if (!Array.isArray(turnOrder) || turnOrder.length === 0) return items
      const latest = turnOrder[turnOrder.length - 1]
      let location = null
      try { location = timeline.turns && typeof timeline.turns.get === 'function' ? timeline.turns.get(latest) : null } catch (error) { location = null }
      if (!location || location.status === 'closed') return items
      let assistant = null
      for (let index = items.length - 1; index >= 0; index--) {
        if (items[index].kind === 'assistant' && items[index].turn === latest) {
          assistant = items[index]
          break
        }
      }
      if (assistant) {
        if (!assistant.closed && !assistant.running && !assistant.interrupted) {
          assistant.pending = true
          markItem(assistant)
        }
        return items
      }
      const placeholder = {
        kind: 'assistant',
        key: 'pending-' + String(latest),
        turn: latest,
        parts: [],
        running: true,
        interrupted: false,
        settled: false,
        closed: false,
        pending: true,
        time: null,
        tail: null,
        usage: null,
        attachments: 0,
      }
      items.push(markItem(placeholder))
      return items
    }

    /** Text a user can copy from one assistant item. */
    function assistantText(item) {
      if (!item) return ''
      return item.parts
        .filter((part) => part.type === 'text' && part.text)
        .map((part) => part.text)
        .join('\n\n')
        .trim()
    }
