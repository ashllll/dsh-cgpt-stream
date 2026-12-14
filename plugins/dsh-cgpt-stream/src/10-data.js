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
    /**
     * Project ChatSnapshot nodes into transcript items.
     *
     * Assistant steps and tool calls of one turn become one assistant item, in
     * node order. Context, system prompts, turn process rows, commands and other
     * non-conversation nodes are deliberately skipped.
     *
     * Pass the same `cache` object between renders: an unchanged prefix keeps its
     * item objects, so a streamed token only re-projects the last turn.
     */
    function buildItems(snapshot, cache) {
      const order = snapshot && snapshot.order
      const nodes = snapshot && snapshot.nodes
      if (!Array.isArray(order) || !nodes || typeof nodes.get !== 'function') return []
      const read = (key) => {
        try { return nodes.get(key) } catch (error) { return undefined }
      }
      const prev = cache && Array.isArray(cache.order) && Array.isArray(cache.nodesRef) && Array.isArray(cache.raw) ? cache : null
      if (prev && cache.snapshot === snapshot) return prev.items

      /* Find the first order slot whose node object changed: everything before it
         is settled history whose projected items can be reused as they are. */
      let start = 0
      let carry = []
      let carryMarks = []
      let carryOut = []
      if (prev) {
        const common = Math.min(order.length, prev.order.length)
        let diff = common
        /* One tight loop with the accessor hoisted: this runs on every stream
           chunk, and a megabyte thread holds thousands of keys. */
        try {
          const getNode = nodes.get
          for (let index = 0; index < common; index++) {
            if (order[index] !== prev.order[index] || getNode.call(nodes, order[index]) !== prev.nodesRef[index]) {
              diff = index
              break
            }
          }
        } catch (error) {
          diff = 0
        }
        if (diff === common && order.length === prev.order.length) return prev.items
        if (diff > 0) {
          if (diff >= prev.order.length) {
            /* Appended rows only: everything before them is final. */
            start = diff
            carry = prev.raw.slice()
            carryMarks = prev.marks.slice()
            carryOut = prev.out.slice()
          } else {
            /* Re-project from the last user row at or before the change. */
            let mark = null
            for (const entry of prev.marks) if (entry.index <= diff) mark = entry
            if (mark && mark.after <= prev.raw.length) {
              if (diff > mark.index) {
                /* The user row itself is unchanged; keep it and its prefix. */
                start = mark.index + 1
                carry = prev.raw.slice(0, mark.after)
                carryMarks = prev.marks.filter((entry) => entry.index <= mark.index)
                carryOut = prev.out.slice(0, mark.outAfter)
              } else {
                /* The user row changed too; rebuild the turn from it. */
                start = mark.index
                carry = prev.raw.slice(0, mark.before)
                carryMarks = prev.marks.filter((entry) => entry.index < mark.index)
                carryOut = prev.out.slice(0, mark.outAfter - mark.pushed)
              }
            }
          }
        }
      }

      const items = carry
      const marks = carryMarks
      const rawBase = items.length
      const markBase = marks.length
      let current = null
      const flush = () => {
        /* A later turn-tail can still close an empty row across an error or note. */
        if (current) items.push(current)
        current = null
      }

      for (let index = start; index < order.length; index++) {
        const key = order[index]
        const node = read(key)
        if (!node || node.visibility === 'hidden') continue
        const data = node.data || {}

        if (node.kind === 'user' || node.kind === 'steering') {
          flush()
          const before = items.length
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
          marks.push({ index, before, after: items.length, pushed: items.length - before })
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
      /* Filter the reused prefix once, then only the rebuilt tail: an empty
         assistant row can still gain a tail later, so this runs after the loop. */
      const out = carryOut
      let cursor = markBase
      for (let position = rawBase; position <= items.length; position++) {
        while (cursor < marks.length && marks[cursor].after <= position) {
          marks[cursor].outAfter = out.length
          cursor++
        }
        const item = items[position]
        if (item && (item.kind !== 'assistant' || item.parts.length || item.running || item.interrupted || item.tail)) out.push(markItem(item))
      }
      if (cache) {
        cache.order = order
        cache.snapshot = snapshot
        cache.nodesRef = prev && start > 0
          ? prev.nodesRef.slice(0, start).concat(order.slice(start).map(read))
          : order.map(read)
        cache.raw = items
        cache.out = out
        cache.items = out
        cache.marks = marks
      }
      return out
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
      return items.concat(markItem(placeholder))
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