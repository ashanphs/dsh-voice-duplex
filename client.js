window.__ModuleLoader__.load({
  id: 'dsh-voice-duplex',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useCallback, useSyncExternalStore, useState } = React;

    const NS = 'voice-loop';
    const SILENCE_MS = 800;
    const MIN_VOICED_MS = 300;
    const MAX_UTTERANCE_MS = 45000;
    const PRE_ROLL_MS = 300;
    const MIN_RMS = 0.012;
    const BARGE_MIN_RMS = 0.04;
    const BARGE_HOLD_MS = 240;
    const PLAY_WARMUP_MS = 250;
    const BLOCK_SIZE = 4096;

    const zh = {
      'title': '语音对话',
      'start': '开启语音对话',
      'stop': '关闭语音对话',
      'off': '未开启',
      'starting': '正在开启麦克风…',
      'listening': '聆听中，请直接说话',
      'recording': '正在录音',
      'transcribing': '识别中…',
      'speakingBarge': '朗读中（可直接插话）',
      'speaking': '朗读中',
      'agentBusy': '思考中…',
      'bargeOn': '插话打断：开',
      'bargeOff': '插话打断：关',
      'stopSpeak': '停止朗读',
      'read': '朗读',
      'settings': '设置',
      'settingsTitle': '语音对话设置',
      'close': '关闭',
      'apiSection': '更换 API 接口',
      'apiAsr': '语音识别接口',
      'apiTts': '语音合成接口',
      'apiTtsOnly': 'DeepSeek 云端合成（官方）',
      'apiExternal': '外部 API 接口',
      'extUrl': '接口地址',
      'extKey': 'API Key',
      'extModel': '模型',
      'extVoice': '音色',
      'extAsrHint': 'OpenAI 兼容：POST {url}/audio/transcriptions（multipart：file、model），返回 JSON {text}。',
      'extTtsHint': 'OpenAI 兼容：POST {url}/audio/speech（JSON：model、input、voice、response_format=wav），返回 WAV 音频。',
      'extNote': '外部 API 设置保存在本机浏览器，仅本插件使用；外部服务需允许跨域（CORS）访问。',
      'apiCloud': '云端',
      'apiLocal': '本地',
      'apiLoading': '正在读取接口…',
      'apiEmpty': '没有可用的语音识别接口',
      'apiFailed': '读取接口失败：{reason}',
      'apiSwitchFailed': '切换接口失败：{reason}',
      'apiHint': '切换后，语音识别会使用所选接口；本地识别需先在「语音输入」插件里下载模型。',
      'readLast': '朗读上一条',
      'noPrevMsg': '当前会话还没有可朗读的回复',
      'selfTest': '自检',
      'selfTesting': '自检中…',
      'hint': '说完停 0.8s 自动发送；建议戴耳机防回声',
      'usage': '语音用量：朗读 {chars} 字 · 识别 {secs} 秒',
      'usageTip': '本插件自本次启动累计：朗读合成 {chars} 字（{segs} 段）；语音识别 {secs} 秒（{count} 次）。不含自检。朗读按 DeepSeek TTS 计费字符、识别按音频时长计费。',
      'lastHeard': '识别：{text}',
      'noMicPerm': '无法使用麦克风（权限被拒绝或设备缺失），请在系统设置中允许访问',
      'didNotHear': '没听清，请再说一次',
      'noText': '这条回复没有可朗读的文字',
      'selfSynth': '正在合成测试语音…',
      'selfAsr': '正在把合成语音转成 16kHz WAV 并送去识别…',
      'selfPass': '语音合成与识别正常：识别为「{text}」',
      'selfFail': '自检失败：{reason}',
    };

    const en = {
      'title': 'Voice loop',
      'start': 'Start voice loop',
      'stop': 'Stop voice loop',
      'off': 'Off',
      'starting': 'Starting microphone…',
      'listening': 'Listening — just speak',
      'recording': 'Recording',
      'transcribing': 'Transcribing…',
      'speakingBarge': 'Speaking (interrupt anytime)',
      'speaking': 'Speaking',
      'agentBusy': 'Thinking…',
      'bargeOn': 'Barge-in: on',
      'bargeOff': 'Barge-in: off',
      'stopSpeak': 'Stop speaking',
      'read': 'Read aloud',
      'settings': 'Settings',
      'settingsTitle': 'Voice loop settings',
      'close': 'Close',
      'apiSection': 'Change API interface',
      'apiAsr': 'Speech recognition interface',
      'apiTts': 'Speech synthesis interface',
      'apiTtsOnly': 'DeepSeek cloud synthesis (official)',
      'apiExternal': 'External API',
      'extUrl': 'Endpoint URL',
      'extKey': 'API key',
      'extModel': 'Model',
      'extVoice': 'Voice',
      'extAsrHint': 'OpenAI-compatible: POST {url}/audio/transcriptions (multipart: file, model), returns JSON {text}.',
      'extTtsHint': 'OpenAI-compatible: POST {url}/audio/speech (JSON: model, input, voice, response_format=wav), returns WAV audio.',
      'extNote': 'External API settings are stored in this browser only and used by this plugin; the external service must allow CORS.',
      'apiCloud': 'cloud',
      'apiLocal': 'local',
      'apiLoading': 'Loading interfaces…',
      'apiEmpty': 'No speech recognition interface available',
      'apiFailed': 'Could not load interfaces: {reason}',
      'apiSwitchFailed': 'Could not switch interface: {reason}',
      'apiHint': 'Speech recognition uses the selected interface. Local recognition needs its model downloaded in the Voice input plugin first.',
      'readLast': 'Read last reply',
      'noPrevMsg': 'No assistant reply to read in this session yet',
      'selfTest': 'Self-test',
      'selfTesting': 'Testing…',
      'hint': 'Auto-sends after 0.8s silence; headphones recommended',
      'usage': 'Voice usage: {chars} chars read · {secs}s transcribed',
      'usageTip': 'Since this page loaded: {chars} characters synthesized ({segs} segments); {secs}s transcribed ({count} calls). Excludes self-test. TTS bills per character and ASR per audio hour.',
      'lastHeard': 'Heard: {text}',
      'noMicPerm': 'Microphone unavailable or denied. Allow microphone access and try again.',
      'didNotHear': 'Did not catch that — please say it again',
      'noText': 'No readable text in this reply',
      'selfSynth': 'Synthesizing test audio…',
      'selfAsr': 'Encoding 16 kHz WAV and transcribing…',
      'selfPass': 'Speech synthesis and recognition are working: heard "{text}"',
      'selfFail': 'Self-test failed: {reason}',
    };

    function errorText(err) {
      if (!err) return 'unknown error';
      if (err.message) return String(err.message).slice(0, 160);
      return String(err).slice(0, 160);
    }

    // ---- External (OpenAI-compatible) API settings: persisted in this browser's localStorage ----
    const EXT_KEY = 'dsh.voice-loop.external-api.v1';
    function defaultExternal() {
      return {
        asrMode: 'host', ttsMode: 'host',
        asr: { url: '', key: '', model: '' },
        tts: { url: '', key: '', model: '', voice: '' },
      };
    }
    function loadExternal() {
      const base = defaultExternal();
      try {
        if (typeof localStorage === 'undefined') return base;
        const raw = localStorage.getItem(EXT_KEY);
        if (!raw) return base;
        const o = JSON.parse(raw);
        return {
          asrMode: o.asrMode === 'external' ? 'external' : 'host',
          ttsMode: o.ttsMode === 'external' ? 'external' : 'host',
          asr: { ...base.asr, ...(o.asr || {}) },
          tts: { ...base.tts, ...(o.tts || {}) },
        };
      } catch (_e) { return base; }
    }
    function saveExternal(cfg) {
      try { if (typeof localStorage !== 'undefined') localStorage.setItem(EXT_KEY, JSON.stringify(cfg)); } catch (_e) {}
    }
    function externalEndpoint(url, suffix) {
      const clean = String(url || '').trim().replace(/\/+$/, '');
      if (!clean) throw new Error('未配置外部 API 接口地址（external API URL is empty）');
      if (!/^https?:\/\//i.test(clean)) throw new Error('外部 API 接口地址需要以 http:// 或 https:// 开头');
      if (clean.toLowerCase().endsWith(suffix.toLowerCase())) return clean;
      return clean + suffix;
    }
    function splitForTts(text, max) {
      const out = [];
      let buf = '';
      const push = () => { if (buf.trim()) out.push(buf.trim()); buf = ''; };
      const paras = String(text || '').replace(/\r\n?/g, '\n').split(/\n+/);
      for (const raw of paras) {
        const para = raw.trim();
        if (!para) continue;
        if (para.length > max) {
          push();
          let rest = para;
          while (rest.length > max) {
            let cut = -1;
            for (const ch of ['。', '！', '？', '.', '；', ';', '，', ',', ' ', '、']) {
              const i = rest.lastIndexOf(ch, max - 1);
              if (i > cut) cut = i;
            }
            if (cut < Math.floor(max * 0.5)) cut = max - 1;
            out.push(rest.slice(0, cut + 1).trim());
            rest = rest.slice(cut + 1).trim();
          }
          if (rest) out.push(rest);
        } else if (buf.length + para.length + 1 > max) {
          push();
          buf = para;
        } else {
          buf = buf ? buf + '\n' + para : para;
        }
      }
      push();
      return out;
    }

    function rmsOf(block) {
      let sum = 0;
      for (let i = 0; i < block.length; i++) sum += block[i] * block[i];
      return block.length === 0 ? 0 : Math.sqrt(sum / block.length);
    }

    function pcmBytes(base64) {
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }

    function audioBase64(bytes) {
      let text = '';
      for (let i = 0; i < bytes.length; i += 8192) {
        text += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      return btoa(text);
    }

    function pcmToFloat(bytes) {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const n = bytes.byteLength >> 1;
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) out[i] = view.getInt16(i * 2, true) / 32768;
      return out;
    }

    function concatFloat(chunks, totalLength) {
      const out = new Float32Array(totalLength);
      let at = 0;
      for (const c of chunks) {
        if (at >= totalLength) break;
        const len = Math.min(c.length, totalLength - at);
        out.set(c.subarray(0, len), at);
        at += len;
      }
      return out;
    }

    function encodeWave16k(samples) {
      const bytes = new Uint8Array(44 + samples.length * 2);
      const view = new DataView(bytes.buffer);
      const text = (at, value) => {
        for (let i = 0; i < value.length; i++) bytes[at + i] = value.charCodeAt(i);
      };
      text(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true); text(8, 'WAVE'); text(12, 'fmt ');
      view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
      view.setUint32(24, 16000, true); view.setUint32(28, 32000, true);
      view.setUint16(32, 2, true); view.setUint16(34, 16, true); text(36, 'data');
      view.setUint32(40, samples.length * 2, true);
      for (let i = 0; i < samples.length; i++) {
        const value = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
      }
      return bytes;
    }

    async function toWav16k(samples, inputRate) {
      const targetLength = Math.max(1, Math.round((samples.length * 16000) / inputRate));
      const offline = new OfflineAudioContext(1, targetLength, 16000);
      const buffer = offline.createBuffer(1, Math.max(1, samples.length), inputRate);
      buffer.getChannelData(0).set(samples.subarray(0, Math.min(samples.length, buffer.length)));
      const source = offline.createBufferSource();
      source.buffer = buffer;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      return encodeWave16k(rendered.getChannelData(0));
    }

    function createPlayer(context) {
      const playing = new Set();
      let end = 0;
      let closed = false;
      return {
        enqueue(pcm, sampleRate) {
          if (closed || pcm.byteLength < 2) return;
          const view = new DataView(pcm.buffer, pcm.byteOffset, pcm.byteLength);
          const length = pcm.byteLength >> 1;
          const buffer = context.createBuffer(1, length, sampleRate);
          const channel = buffer.getChannelData(0);
          for (let i = 0; i < length; i++) channel[i] = view.getInt16(i * 2, true) / 32768;
          const source = context.createBufferSource();
          source.buffer = buffer;
          source.connect(context.destination);
          const start = Math.max(end, context.currentTime + 0.03);
          source.start(start);
          end = start + buffer.duration;
          playing.add(source);
          source.addEventListener('ended', () => { playing.delete(source); }, { once: true });
        },
        bufferedSeconds() {
          return Math.max(0, end - context.currentTime);
        },
        close() {
          if (closed) return;
          closed = true;
          for (const source of playing) {
            try { source.stop(); } catch (_e) {}
            try { source.disconnect(); } catch (_e) {}
          }
          playing.clear();
        },
      };
    }

    function sleep(ms, signal) {
      return new Promise((resolve) => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          if (signal) signal.removeEventListener('abort', finish);
          resolve();
        };
        const timer = setTimeout(finish, ms);
        if (signal) {
          if (signal.aborted) finish();
          else signal.addEventListener('abort', finish, { once: true });
        }
      });
    }

    function createEngine(scope) {
      let snapshot = {
        enabled: false,
        phase: 'off',
        bargeIn: true,
        agentBusy: false,
        level: 0,
        lastTranscript: '',
        notice: '',
        noticeKey: null,
        selfTest: { phase: 'idle', text: '' },
        usage: { ttsChars: 0, ttsSegments: 0, asrSeconds: 0, asrCount: 0 },
        speechApi: { phase: 'idle', providers: [], selection: null, error: '' },
        external: loadExternal(),
      };
      const listeners = new Set();

      const engine = {
        subscribe(listener) {
          listeners.add(listener);
          return () => listeners.delete(listener);
        },
        getSnapshot() {
          return snapshot;
        },
        _internal: { splitForTts, externalEndpoint, transcribeExternal },
        attachView,
        toggle: () => (snapshot.enabled ? disable() : void enable()),
        speakLast: () => { void speakLast(); },
        stopSpeaking: () => {
          stopRead();
          publish({ phase: snapshot.enabled ? 'listening' : 'off' });
          vadCooldownUntil = performance.now() + 250;
        },
        toggleBarge: () => publish({ bargeIn: !snapshot.bargeIn }),
        runSelfTest: () => { void runSelfTest(); },
        openSpeechApi: () => { void refreshSpeechApi(); },
        chooseSpeechApi: (providerId) => { void chooseSpeechApi(providerId); },
        setExternalMode: (kind, mode) => {
          const next = { ...snapshot.external, [kind + 'Mode']: mode === 'external' ? 'external' : 'host' };
          saveExternal(next);
          publish({ external: next });
        },
        updateExternal: (kind, field, value) => {
          const next = { ...snapshot.external, [kind]: { ...snapshot.external[kind], [field]: String(value) } };
          saveExternal(next);
          publish({ external: next });
        },
        dispose: () => {
          disable();
          if (selfTestAbort) selfTestAbort.abort();
          selfTestAbort = null;
          sessionId = null;
          syncSession();
        },
      };

      function publish(patch) {
        const next = { ...patch };
        if (Object.prototype.hasOwnProperty.call(next, 'notice') && !Object.prototype.hasOwnProperty.call(next, 'noticeKey')) {
          next.noticeKey = null;
        } else if (Object.prototype.hasOwnProperty.call(next, 'noticeKey') && next.noticeKey && !Object.prototype.hasOwnProperty.call(next, 'notice')) {
          next.notice = '';
        }
        snapshot = { ...snapshot, ...next };
        for (const fn of Array.from(listeners)) fn();
      }

      function bumpUsage(delta) {
        const u = snapshot.usage;
        snapshot = { ...snapshot, usage: {
          ttsChars: u.ttsChars + (delta.ttsChars || 0),
          ttsSegments: u.ttsSegments + (delta.ttsSegments || 0),
          asrSeconds: u.asrSeconds + (delta.asrSeconds || 0),
          asrCount: u.asrCount + (delta.asrCount || 0),
        } };
        for (const fn of Array.from(listeners)) fn();
      }

      // ---- Session tracking ----
      let sessionId = null;
      let attachedId = null;
      let ref = null;
      let sessionCleanup = null;
      let baselineReady = false;
      let highWaterTurnEnd = 0;

      function attachView(nextSessionId) {
        if (sessionId === nextSessionId) return;
        sessionId = nextSessionId;
        publish({ lastTranscript: '', selfTest: { phase: 'idle', text: '' } });
        syncSession();
      }

      function maxTurnEndInWindow() {
        if (!ref) return 0;
        const entries = ref.binding.eventSource.getSnapshot().entries;
        let maxEnd = 0;
        for (let i = 0; i < entries.length; i++) {
          const item = entries[i];
          if (item.type === 'event' && item.event.type === 'turn/end') {
            if (item.event.seq > maxEnd) maxEnd = item.event.seq;
          }
        }
        return maxEnd;
      }

      function initBaselineIfReady() {
        if (!ref || baselineReady) return;
        const openState = ref.binding.session.getSnapshot().openState;
        if (openState !== 'open' && openState !== 'error') return;
        highWaterTurnEnd = maxTurnEndInWindow();
        baselineReady = true;
      }

      function syncSession() {
        const want = sessionId;
        if (attachedId === want) return;
        if (sessionCleanup) { sessionCleanup(); sessionCleanup = null; }
        ref = null;
        attachedId = want;
        baselineReady = false;
        highWaterTurnEnd = 0;
        if (!want) return;
        try {
          const r = scope.sessions.retain(want, { source: 'voice-loop' });
          ref = r;
          const unsubEvents = r.binding.eventSource.subscribe(() => { initBaselineIfReady(); onEvents(); });
          const unsubSession = r.binding.session.subscribe(() => {
            initBaselineIfReady();
            publish({ agentBusy: r.binding.session.getSnapshot().running });
          });
          sessionCleanup = () => {
            unsubEvents();
            unsubSession();
            try { r.release(); } catch (_e) {}
          };
          r.ready.then(() => { initBaselineIfReady(); }).catch(() => {});
          initBaselineIfReady();
          publish({ agentBusy: r.binding.session.getSnapshot().running });
        } catch (err) {
          publish({ notice: errorText(err) });
        }
      }

      function onEvents() {
        if (!snapshot.enabled || !ref || !baselineReady) return;
        const entries = ref.binding.eventSource.getSnapshot().entries;
        let lastMsg = null;
        const completed = [];
        let maxEnd = highWaterTurnEnd;
        for (let i = 0; i < entries.length; i++) {
          const item = entries[i];
          if (item.type !== 'event') continue;
          const ev = item.event;
          if (ev.type === 'assistant/message') {
            lastMsg = ev;
          } else if (ev.type === 'turn/end') {
            completed.push({ endSeq: ev.seq, msg: lastMsg });
            lastMsg = null;
            if (ev.seq > maxEnd) maxEnd = ev.seq;
          }
        }
        const fresh = completed.filter((c) => c.endSeq > highWaterTurnEnd);
        highWaterTurnEnd = Math.max(highWaterTurnEnd, maxEnd);
        if (fresh.length === 0) return;
        const latest = fresh[fresh.length - 1];
        const msg = latest && latest.msg;
        if (!msg || !msg.data || !msg.data.message) return;
        const content = msg.data.message.content || [];
        const hasText = content.some((b) => b.type === 'text' && typeof b.text === 'string' && b.text.trim() !== '');
        if (!hasText) return;
        const id = msg.data.message.id;
        void speak({ sessionId: attachedId, messageId: id });
      }

      // ---- Reading / playback ----
      let readToken = 0;
      let readAbort = null;
      let player = null;
      let playCtx = null;
      let speakingSince = null;
      let vadCooldownUntil = 0;
      const extAudioSources = new Set();

      function stopExternalAudio() {
        for (const src of Array.from(extAudioSources)) { try { src.stop(); } catch (_e) {} }
        extAudioSources.clear();
      }

      function stopPlaybackOnly() {
        if (readAbort) { readAbort.abort(); readAbort = null; }
        if (player) { player.close(); player = null; }
        stopExternalAudio();
        speakingSince = null;
      }

      function stopRead() {
        readToken++;
        stopPlaybackOnly();
      }

      function findLastReadableMessageId() {
        if (!ref) return null;
        const entries = ref.binding.eventSource.getSnapshot().entries;
        for (let i = entries.length - 1; i >= 0; i--) {
          const item = entries[i];
          if (item.type !== 'event' || item.event.type !== 'assistant/message') continue;
          const msg = item.event.data && item.event.data.message;
          if (!msg || !Array.isArray(msg.content)) continue;
          const hasText = msg.content.some((b) => b.type === 'text' && typeof b.text === 'string' && b.text.trim() !== '');
          if (hasText) return msg.id;
        }
        return null;
      }

      async function speakLast() {
        if (!ref) { publish({ noticeKey: 'noPrevMsg' }); return; }
        const id = findLastReadableMessageId();
        if (!id) { publish({ noticeKey: 'noPrevMsg' }); return; }
        await speak({ sessionId: attachedId || sessionId, messageId: id });
      }

      function findMessageText(messageId) {
        if (!ref) return '';
        const entries = ref.binding.eventSource.getSnapshot().entries;
        for (let i = entries.length - 1; i >= 0; i--) {
          const item = entries[i];
          if (item.type !== 'event' || item.event.type !== 'assistant/message') continue;
          const msg = item.event.data && item.event.data.message;
          if (!msg || msg.id !== messageId) continue;
          return (msg.content || []).filter((b) => b.type === 'text' && typeof b.text === 'string').map((b) => b.text).join('\n');
        }
        return '';
      }

      // External TTS: OpenAI-compatible /audio/speech, returns WAV; plays chunk by chunk through WebAudio.
      async function speakTextExternal(text, token, abort) {
        const cfg = snapshot.external.tts;
        const url = externalEndpoint(cfg.url, '/audio/speech');
        const chunks = splitForTts(text, 500);
        if (chunks.length === 0) return;
        if (!playCtx) ensurePlayCtx();
        if (!playCtx) throw new Error('音频播放不可用（audio playback unavailable）');
        if (playCtx.state === 'suspended') { try { await playCtx.resume(); } catch (_e) {} }
        for (const chunk of chunks) {
          if (token !== readToken || abort.signal.aborted) return;
          bumpUsage({ ttsChars: chunk.length, ttsSegments: 1 });
          const headers = { 'Content-Type': 'application/json' };
          if (cfg.key && cfg.key.trim()) headers['Authorization'] = 'Bearer ' + cfg.key.trim();
          const body = {
            model: (cfg.model || '').trim() || 'tts-1',
            input: chunk,
            voice: (cfg.voice || '').trim() || 'alloy',
            response_format: 'wav',
          };
          let res;
          try {
            res = await fetch(url, { method: 'POST', headers, body: JSON.stringify(body), signal: abort.signal });
          } catch (err) {
            if (abort.signal.aborted) return;
            throw new Error('外部语音合成请求失败：' + errorText(err));
          }
          if (!res.ok) {
            let detail = '';
            try { detail = (await res.text()).slice(0, 160); } catch (_e) {}
            throw new Error('外部语音合成 HTTP ' + res.status + (detail ? '：' + detail : ''));
          }
          const buf = await res.arrayBuffer();
          if (token !== readToken || abort.signal.aborted) return;
          let decoded;
          try { decoded = await playCtx.decodeAudioData(buf.slice(0)); } catch (_e) {
            throw new Error('外部语音合成返回的音频无法解码（需要 WAV 等浏览器支持的格式）');
          }
          if (token !== readToken || abort.signal.aborted) return;
          await new Promise((resolve) => {
            const src = playCtx.createBufferSource();
            src.buffer = decoded;
            src.connect(playCtx.destination);
            extAudioSources.add(src);
            let finished = false;
            let onAbort = null;
            const finish = () => {
              if (finished) return;
              finished = true;
              extAudioSources.delete(src);
              try { abort.signal.removeEventListener('abort', onAbort); } catch (_e) {}
              resolve();
            };
            onAbort = () => { try { src.stop(); } catch (_e) {} finish(); };
            src.addEventListener('ended', finish, { once: true });
            abort.signal.addEventListener('abort', onAbort, { once: true });
            src.start(0);
            if (speakingSince === null) speakingSince = performance.now();
          });
        }
      }

      // External ASR: OpenAI-compatible /audio/transcriptions, multipart WAV upload.
      async function transcribeExternal(wav, signal) {
        const cfg = snapshot.external.asr;
        const url = externalEndpoint(cfg.url, '/audio/transcriptions');
        const form = new FormData();
        form.append('file', new File([wav], 'audio.wav', { type: 'audio/wav' }));
        const model = (cfg.model || '').trim();
        if (model) form.append('model', model);
        const headers = {};
        const key = (cfg.key || '').trim();
        if (key) headers['Authorization'] = 'Bearer ' + key;
        let res;
        try { res = await fetch(url, { method: 'POST', headers, body: form, signal }); }
        catch (err) {
          if (signal.aborted) throw err;
          throw new Error('外部语音识别请求失败：' + errorText(err));
        }
        if (!res.ok) {
          let detail = '';
          try { detail = (await res.text()).slice(0, 160); } catch (_e) {}
          throw new Error('外部语音识别 HTTP ' + res.status + (detail ? '：' + detail : ''));
        }
        let data;
        try { data = await res.json(); } catch (_e) { throw new Error('外部语音识别返回的不是 JSON'); }
        const value = data && typeof data.text === 'string' ? data.text : '';
        return value.trim();
      }

      async function speak(target) {
        if (!target || !target.messageId) return;
        ensurePlayCtx();
        if (!playCtx) return;
        stopRead();
        const token = ++readToken;
        const abort = new AbortController();
        readAbort = abort;
        player = createPlayer(playCtx);
        const myPlayer = player;
        if (playCtx.state === 'suspended') { try { await playCtx.resume(); } catch (_e) {} }
        if (token !== readToken) return;
        publish({ phase: 'speaking', notice: '' });
        let failure = '';
        try {
          if (snapshot.external.ttsMode === 'external') {
            const speechText = findMessageText(target.messageId);
            if (!speechText || !speechText.trim()) {
              failure = '__no_text__';
            } else {
              await speakTextExternal(speechText, token, abort);
            }
          } else {
          const planRes = await scope.remote.readAloud.plan(
            { sessionId: target.sessionId, messageId: target.messageId },
            abort.signal,
          );
          if (token !== readToken) return;
          if (!planRes.ok) {
            failure = errorText(planRes.error);
          } else {
            const plan = planRes.value;
            if (!plan.segments || plan.segments.length === 0) {
              failure = '__no_text__';
            } else {
              for (let i = 0; i < plan.segments.length; i++) {
                if (token !== readToken) return;
                while (myPlayer.bufferedSeconds() * 1000 > plan.dispatchBelowMs) {
                  await sleep(60, abort.signal);
                  if (token !== readToken) return;
                }
                const seg = plan.segments[i];
                const frames = scope.remote.readAloud.synthesize({
                  sessionId: target.sessionId,
                  messageId: target.messageId,
                  seq: plan.seq,
                  voice: plan.voice,
                  start: seg.start,
                  end: seg.end,
                }, abort.signal);
                bumpUsage({ ttsChars: seg.end - seg.start, ttsSegments: 1 });
                for await (const frame of frames) {
                  if (token !== readToken || abort.signal.aborted) return;
                  myPlayer.enqueue(pcmBytes(frame.pcm), plan.sampleRate);
                  if (speakingSince === null) speakingSince = performance.now();
                }
              }
              while (myPlayer.bufferedSeconds() > 0.05) {
                await sleep(60, abort.signal);
                if (token !== readToken) return;
              }
            }
          }
          }
        } catch (err) {
          if (token !== readToken || abort.signal.aborted) return;
          failure = errorText(err);
        }
        if (token !== readToken) return;
        stopRead();
        vadCooldownUntil = performance.now() + 200;
        if (failure === '__no_text__') publish({ phase: snapshot.enabled ? 'listening' : 'off', noticeKey: 'noText' });
        else publish({ phase: snapshot.enabled ? 'listening' : 'off', notice: failure || '' });
      }

      // ---- Microphone and VAD ----
      let micStream = null;
      let micCtx = null;
      let micSource = null;
      let micProc = null;
      let micGain = null;
      let micSampleRate = 48000;
      let noiseFloor = 0.005;
      let aboveBlocks = 0;
      let ring = [];
      let ringSamples = 0;
      let chunks = [];
      let totalSamples = 0;
      let utterStart = 0;
      let lastSoundAt = 0;
      let voicedSamples = 0;
      let utterThreshold = MIN_RMS;
      let bargeMs = 0;
      let lastLevelPublish = 0;
      let asrAbort = null;
      let asrToken = 0;
      let selfTestAbort = null;
      let selfTestRunning = false;

      function speechThreshold() {
        return Math.max(MIN_RMS, noiseFloor * 2.8);
      }

      function bargeThreshold() {
        return Math.max(BARGE_MIN_RMS, noiseFloor * 4.5);
      }

      function pushRing(block) {
        ring.push(new Float32Array(block));
        ringSamples += block.length;
        const maxSamples = Math.round((PRE_ROLL_MS / 1000) * micSampleRate);
        while (ring.length > 1 && ringSamples - ring[0].length >= maxSamples) {
          ringSamples -= ring[0].length;
          ring.shift();
        }
      }

      function beginUtterance(now, fromBargeIn) {
        const preChunks = ring.map((b) => new Float32Array(b));
        const preLen = preChunks.reduce((acc, b) => acc + b.length, 0);
        chunks = preChunks;
        totalSamples = preLen;
        utterStart = now - (preLen / micSampleRate) * 1000;
        lastSoundAt = now;
        voicedSamples = fromBargeIn ? Math.round((BARGE_HOLD_MS / 1000) * micSampleRate) : BLOCK_SIZE * 2;
        utterThreshold = speechThreshold();
        aboveBlocks = 0;
        bargeMs = 0;
        publish({ phase: 'recording', notice: '', noticeKey: null });
      }

      function onAudioBlock(block, sampleRate) {
        if (!snapshot.enabled) return;
        const rms = rmsOf(block);
        const blockMs = (block.length / sampleRate) * 1000;
        const now = performance.now();
        pushRing(block);
        if (now - lastLevelPublish > 80) {
          lastLevelPublish = now;
          publish({ level: Math.min(1, rms * 25) });
        }

        if (snapshot.phase === 'listening') {
          const thr = speechThreshold();
          if (now > vadCooldownUntil && rms > thr) aboveBlocks++;
          else aboveBlocks = 0;
          if (rms < thr * 1.2) noiseFloor = Math.min(0.05, Math.max(0.001, noiseFloor * 0.95 + rms * 0.05));
          if (aboveBlocks >= 2) beginUtterance(now, false);
          return;
        }

        if (snapshot.phase === 'recording') {
          chunks.push(new Float32Array(block));
          totalSamples += block.length;
          if (rms > utterThreshold * 0.8) {
            lastSoundAt = now;
            voicedSamples += block.length;
          }
          const silenceFor = now - lastSoundAt;
          if (now - utterStart > MAX_UTTERANCE_MS || silenceFor >= SILENCE_MS) {
            void finishUtterance(silenceFor);
          }
          return;
        }

        if (snapshot.phase === 'speaking') {
          if (snapshot.bargeIn && speakingSince !== null && now - speakingSince > PLAY_WARMUP_MS && now > vadCooldownUntil) {
            if (rms > bargeThreshold()) bargeMs += blockMs;
            else bargeMs = 0;
            if (bargeMs >= BARGE_HOLD_MS) {
              stopRead();
              beginUtterance(now, true);
            }
          }
          return;
        }

        aboveBlocks = 0;
        bargeMs = 0;
      }

      async function finishUtterance(silenceFor) {
        if (snapshot.phase !== 'recording' || !micCtx) return;
        const trimMs = Math.max(0, silenceFor - 250);
        const dropSamples = Math.round((trimMs / 1000) * micSampleRate);
        const keepLength = Math.max(0, totalSamples - dropSamples);
        const samples = concatFloat(chunks, keepLength);
        const voicedMs = (voicedSamples / micSampleRate) * 1000;
        chunks = [];
        totalSamples = 0;
        aboveBlocks = 0;
        if (voicedMs < MIN_VOICED_MS || keepLength < Math.round(0.25 * micSampleRate)) {
          publish({ phase: 'listening', noticeKey: 'didNotHear' });
          return;
        }
        publish({ phase: 'transcribing' });
        const token = ++asrToken;
        const abort = new AbortController();
        asrAbort = abort;
        let text = '';
        let fail = '';
        try {
          const wav = await toWav16k(samples, micSampleRate);
          if (token !== asrToken || !snapshot.enabled) return;
          if (snapshot.external.asrMode === 'external') {
            text = await transcribeExternal(wav, abort.signal);
            if (token !== asrToken || !snapshot.enabled) return;
            if (text) bumpUsage({ asrSeconds: Math.max(0, (wav.byteLength - 44) / 32000), asrCount: 1 });
          } else {
            const res = await scope.remote.speech.transcribe(
              { audioBase64: audioBase64(wav), language: 'auto' },
              abort.signal,
            );
            if (token !== asrToken || !snapshot.enabled) return;
            if (!res.ok) fail = errorText(res.error);
            else {
              text = String((res.value && res.value.text) || '').trim();
              bumpUsage({ asrSeconds: Number(res.value && res.value.audioSeconds) || 0, asrCount: 1 });
            }
          }
        } catch (err) {
          if (token !== asrToken || !snapshot.enabled) return;
          fail = errorText(err);
        }
        asrAbort = null;
        if (token !== asrToken || !snapshot.enabled) return;
        if (fail) {
          publish({ phase: 'listening', notice: fail });
          vadCooldownUntil = performance.now() + 200;
          return;
        }
        if (!text) {
          publish({ phase: 'listening', noticeKey: 'didNotHear' });
          vadCooldownUntil = performance.now() + 150;
          return;
        }
        publish({ lastTranscript: text, notice: '' });
        await sendVoicePrompt(text);
      }

      async function sendVoicePrompt(text) {
        if (!snapshot.enabled || !ref) {
          publish({ phase: snapshot.enabled ? 'listening' : 'off' });
          return;
        }
        stopRead();
        // Ignore any reply segments of turns that already ended before this utterance.
        highWaterTurnEnd = Math.max(highWaterTurnEnd, maxTurnEndInWindow());
        baselineReady = true;
        const session = ref.binding.session;
        const running = session.getSnapshot().running;
        const mode = running ? 'steer' : 'queue';
        vadCooldownUntil = performance.now() + 250;
        try {
          const res = await session.prompt([{ type: 'text', text }], mode);
          if (!snapshot.enabled) return;
          if (!res.ok) publish({ phase: 'listening', notice: errorText(res.error) });
          else publish({ phase: 'listening', agentBusy: session.getSnapshot().running });
        } catch (err) {
          if (snapshot.enabled) publish({ phase: 'listening', notice: errorText(err) });
        }
      }

      function ensurePlayCtx() {
        if (playCtx && playCtx.state !== 'closed') return playCtx;
        try {
          playCtx = new AudioContext();
          if (playCtx.state === 'suspended') playCtx.resume().catch(() => {});
        } catch (_e) { playCtx = null; }
        return playCtx;
      }

      async function openMic() {
        const devices = navigator.mediaDevices;
        if (!devices || !devices.getUserMedia) throw new Error('mediaDevices unavailable');
        const stream = await devices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
          video: false,
        });
        if (!snapshot.enabled) {
          stream.getTracks().forEach((t) => t.stop());
          return false;
        }
        micStream = stream;
        micCtx = new AudioContext();
        micSampleRate = micCtx.sampleRate;
        ensurePlayCtx();
        if (micCtx.state === 'suspended') await micCtx.resume();
        if (playCtx && playCtx.state === 'suspended') await playCtx.resume();
        micSource = micCtx.createMediaStreamSource(stream);
        micProc = micCtx.createScriptProcessor(BLOCK_SIZE, 1, 1);
        micGain = micCtx.createGain();
        micGain.gain.value = 0;
        micProc.onaudioprocess = (event) => {
          onAudioBlock(event.inputBuffer.getChannelData(0), micSampleRate);
        };
        micSource.connect(micProc);
        micProc.connect(micGain);
        micGain.connect(micCtx.destination);
        return true;
      }

      function closeMic() {
        if (micProc) { micProc.onaudioprocess = null; try { micProc.disconnect(); } catch (_e) {} }
        if (micSource) { try { micSource.disconnect(); } catch (_e) {} }
        if (micGain) { try { micGain.disconnect(); } catch (_e) {} }
        micProc = null; micSource = null; micGain = null;
        if (micStream) { micStream.getTracks().forEach((t) => { try { t.stop(); } catch (_e) {} }); micStream = null; }
        const mc = micCtx; micCtx = null;
        if (mc && mc.state !== 'closed') { mc.close().catch(() => {}); }
        const pc = playCtx; playCtx = null;
        if (pc && pc.state !== 'closed') { pc.close().catch(() => {}); }
        ring = []; ringSamples = 0; chunks = []; totalSamples = 0;
        aboveBlocks = 0; bargeMs = 0; noiseFloor = 0.005;
      }

      async function enable() {
        if (snapshot.enabled) return;
        publish({ enabled: true, phase: 'starting', notice: '' });
        syncSession();
        try {
          const ok = await openMic();
          if (!snapshot.enabled) return;
          if (ok) {
            vadCooldownUntil = performance.now() + 200;
            publish({ phase: 'listening' });
          }
        } catch (err) {
          disable();
          if (err && (err.name === 'NotAllowedError' || err.name === 'NotFoundError' || err.name === 'OverconstrainedError')) {
            publish({ noticeKey: 'noMicPerm' });
          } else {
            publish({ notice: errorText(err) });
          }
        }
      }

      function disable() {
        publish({ enabled: false, phase: 'off', level: 0, agentBusy: false, notice: '', noticeKey: null, lastTranscript: '', selfTest: { phase: 'idle', text: '' } });
        if (asrAbort) { asrAbort.abort(); asrAbort = null; }
        asrToken++;
        stopRead();
        closeMic();
        syncSession();
      }

      // ---- Self-test: TTS -> 16kHz WAV -> ASR (no microphone or speaker needed) ----
      async function runSelfTest() {
        if (selfTestRunning) return;
        selfTestRunning = true;
        publish({ selfTest: { phase: 'running', text: '' }, noticeKey: null });
        const abort = new AbortController();
        selfTestAbort = abort;
        let outPhase = 'fail';
        let values = null;
        try {
          const frames = scope.remote.readAloud.sample({ voice: 'stella', language: 'zh' }, abort.signal);
          const parts = [];
          let byteLen = 0;
          for await (const frame of frames) {
            if (abort.signal.aborted) return;
            const b = pcmBytes(frame.pcm);
            parts.push(b);
            byteLen += b.byteLength;
          }
          const all = new Uint8Array(byteLen);
          let offset = 0;
          for (const p of parts) { all.set(p, offset); offset += p.byteLength; }
          const floats = pcmToFloat(all);
          const duration = floats.length / 24000;
          if (duration < 0.3) throw new Error('synthesis returned too little audio');
          const wav = await toWav16k(floats, 24000);
          const res = await scope.remote.speech.transcribe(
            { audioBase64: audioBase64(wav), language: 'auto' },
            abort.signal,
          );
          if (abort.signal.aborted) return;
          if (!res.ok) throw new Error(errorText(res.error));
          const text = String((res.value && res.value.text) || '').trim();
          if (!text) throw new Error('empty transcription');
          outPhase = 'pass';
          values = { dur: duration.toFixed(1), text };
        } catch (err) {
          if (abort.signal.aborted) return;
          outPhase = 'fail';
          values = { reason: errorText(err) };
        } finally {
          selfTestRunning = false;
          if (selfTestAbort === abort) selfTestAbort = null;
          if (values !== null && !abort.signal.aborted) {
            publish({ selfTest: { phase: outPhase, text: '', values } });
          }
        }
      }

      // ---- Speech API interface selection (recognition provider) ----
      async function refreshSpeechApi() {
        publish({ speechApi: { ...snapshot.speechApi, phase: 'loading', error: '' } });
        try {
          const res = await scope.remote.speech.catalog();
          if (res && res.ok === false) throw new Error(errorText(res.error));
          const cat = res && res.value !== undefined ? res.value : res;
          const providers = ((cat && cat.providers) || []).map((p) => ({
            id: p.id,
            name: p.name || p.id,
            location: p.location || 'cloud',
            phase: p.preparation && p.preparation.phase ? p.preparation.phase : 'ready',
          }));
          const selected = (cat && cat.selection && cat.selection.providerId) || null;
          publish({ speechApi: { phase: 'ready', providers, selection: selected, error: '' } });
        } catch (err) {
          publish({ speechApi: { ...snapshot.speechApi, phase: 'error', error: errorText(err) } });
        }
      }

      async function chooseSpeechApi(providerId) {
        if (!providerId || snapshot.speechApi.phase === 'loading') return;
        if (snapshot.external.asrMode !== 'host') {
          const next = { ...snapshot.external, asrMode: 'host' };
          saveExternal(next);
          publish({ external: next });
        }
        publish({ speechApi: { ...snapshot.speechApi, phase: 'loading', error: '' } });
        try {
          const res = await scope.remote.speech.configure({ providerId });
          if (res && res.ok === false) throw new Error(errorText(res.error));
        } catch (err) {
          publish({ speechApi: { ...snapshot.speechApi, phase: 'error', error: errorText(err) } });
          return;
        }
        await refreshSpeechApi();
      }

      // Expose translated self-test text formatter helper to component via values; store values on snapshot.
      return engine;
    }

    function VoiceBar(props) {
      const { engine, t, sessionId } = props;
      const subscribe = useCallback((cb) => engine.subscribe(cb), [engine]);
      const getSnapshot = useCallback(() => engine.getSnapshot(), [engine]);
      const snap = useSyncExternalStore(subscribe, getSnapshot);
      const usage = snap.usage || { ttsChars: 0, ttsSegments: 0, asrSeconds: 0, asrCount: 0 };
      const speechApi = snap.speechApi || { phase: 'idle', providers: [], selection: null, error: '' };
      const ext = snap.external || defaultExternal();
      const [settingsOpen, setSettingsOpen] = useState(false);

      useEffect(() => {
        engine.attachView(sessionId || null);
      }, [engine, sessionId]);

      useEffect(() => {
        if (settingsOpen) engine.openSpeechApi();
      }, [engine, settingsOpen]);

      const enabled = snap.enabled;
      let phaseText = t('off');
      if (snap.phase === 'speaking') phaseText = t(enabled && snap.bargeIn ? 'speakingBarge' : 'speaking');
      else if (enabled) {
        if (snap.phase === 'starting') phaseText = t('starting');
        else if (snap.phase === 'recording') phaseText = t('recording');
        else if (snap.phase === 'transcribing') phaseText = t('transcribing');
        else phaseText = t('listening');
      }

      const dotColor = (!enabled && snap.phase !== 'speaking') ? 'var(--dsw-alias-state-idle-primary)'
        : snap.phase === 'recording' ? 'var(--dsw-alias-state-error-primary)'
          : snap.phase === 'speaking' ? 'var(--dsw-alias-brand-primary)'
            : snap.phase === 'starting' || snap.phase === 'transcribing' ? 'var(--dsw-alias-state-warn-primary)'
              : 'var(--dsw-alias-state-success-primary)';

      const btnBase = {
        border: '1px solid var(--dsw-alias-border-l2)',
        background: 'var(--dsw-alias-bg-layer-2)',
        color: 'var(--dsw-alias-label-primary)',
        borderRadius: 6,
        fontSize: 12,
        lineHeight: '20px',
        padding: '1px 8px',
        cursor: 'pointer',
      };

      const mainBtnStyle = {
        ...btnBase,
        fontWeight: 600,
        color: enabled ? 'var(--dsw-alias-label-primary)' : 'var(--dsw-alias-brand-primary)',
        borderColor: enabled ? 'var(--dsw-alias-border-l2)' : 'var(--dsw-alias-brand-primary)',
      };
      const sub = [];
      const selfTestText = snap.selfTest.phase === 'pass'
        ? t('selfPass', snap.selfTest.values || {})
        : snap.selfTest.phase === 'fail'
          ? t('selfFail', snap.selfTest.values || {})
          : snap.selfTest.text || '';
      if (snap.selfTest.phase === 'running') {
        sub.push(h('div', { key: 'st', style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('selfTesting')));
      } else if (selfTestText) {
        sub.push(h('div', {
          key: 'str',
          style: { fontSize: 12, color: snap.selfTest.phase === 'pass' ? 'var(--dsw-alias-state-success-primary)' : 'var(--dsw-alias-state-error-primary)' },
        }, selfTestText));
      }
      if (snap.lastTranscript) {
        sub.push(h('div', {
          key: 'lt',
          title: snap.lastTranscript,
          style: { fontSize: 12, color: 'var(--dsw-alias-label-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
        }, t('lastHeard', { text: snap.lastTranscript })));
      }
      const noticeText = snap.noticeKey ? t(snap.noticeKey) : snap.notice;
      if (noticeText) {
        sub.push(h('div', { key: 'nt', style: { fontSize: 12, color: 'var(--dsw-alias-state-warn-primary)', wordBreak: 'break-word' } }, noticeText));
      }

      const extField = (key, label, value, placeholder, password) => {
        const dash = key.indexOf('-');
        const kind = key.slice(0, dash);
        const field = key.slice(dash + 1);
        return h('label', { key: 'ext-' + key, style: { display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 } },
          h('span', { style: { flex: '0 0 70px', color: 'var(--dsw-alias-label-secondary)' } }, label),
          h('input', {
            type: password ? 'password' : 'text',
            value: value || '',
            placeholder: placeholder || '',
            autoComplete: 'off',
            'data-ext-field': key,
            onChange: (e) => engine.updateExternal(kind, field, e.target.value),
            style: { flex: 1, minWidth: 0, boxSizing: 'border-box', padding: '2px 6px', fontSize: 12, color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-base)', border: '1px solid var(--dsw-alias-border-l2)', borderRadius: 4 },
          }),
        );
      };

      const gear = h('svg', {
        viewBox: '0 0 24 24', width: 16, height: 16, 'aria-hidden': true,
        style: { display: 'block' },
      },
        h('circle', { cx: 12, cy: 12, r: 3, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8 }),
        h('path', {
          d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z',
          fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round',
        }),
      );

      return h('div', {
        'data-voice-loop': '1',
        style: {
          margin: '0 0 6px',
          padding: '6px 10px',
          border: '1px solid var(--dsw-alias-border-l1)',
          borderRadius: 10,
          background: 'var(--dsw-alias-bg-layer-1)',
          fontSize: 12,
          color: 'var(--dsw-alias-label-primary)',
          boxSizing: 'border-box',
          width: '100%',
          maxWidth: 'var(--dsh-composer-card-max-width)',
          alignSelf: 'center',
        },
      },
        h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' } },
          h('button', {
            type: 'button',
            role: 'switch',
            'aria-checked': enabled ? 'true' : 'false',
            'aria-label': enabled ? t('stop') : t('start'),
            onClick: () => engine.toggle(),
            style: mainBtnStyle,
          }, t(enabled ? 'stop' : 'start')),
          h('button', {
            type: 'button',
            onClick: () => (snap.phase === 'speaking' ? engine.stopSpeaking() : engine.speakLast()),
            style: btnBase,
          }, t(snap.phase === 'speaking' ? 'stopSpeak' : 'read')),
          h('span', { style: { flex: 1 } }),
          h('span', {
            title: t('usageTip', {
              chars: usage.ttsChars.toLocaleString(),
              segs: usage.ttsSegments,
              secs: usage.asrSeconds.toFixed(1),
              count: usage.asrCount,
            }),
            style: { whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums', color: 'var(--dsw-alias-label-secondary)', fontSize: 12 },
          }, t('usage', { chars: usage.ttsChars.toLocaleString(), secs: usage.asrSeconds.toFixed(1) })),
          h('span', { style: { display: 'inline-flex', alignItems: 'center', gap: 6 } },
            h('span', {
              'aria-hidden': true,
              style: { width: 7, height: 7, borderRadius: '50%', background: dotColor, display: 'inline-block' },
            }),
            h('span', { style: { fontWeight: 500 } }, phaseText),
            enabled && snap.phase !== 'recording' && snap.agentBusy && snap.phase !== 'speaking'
              ? h('span', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('agentBusy'))
              : null,
            enabled ? h('div', {
              'aria-hidden': true,
              style: { width: 40, height: 4, borderRadius: 2, background: 'var(--dsw-alias-bg-layer-2)', overflow: 'hidden' },
            }, h('div', {
              style: { width: `${Math.round(snap.level * 100)}%`, height: '100%', background: 'var(--dsw-alias-brand-primary)' },
            })) : null,
          ),
          enabled ? h('button', {
            type: 'button',
            'aria-pressed': snap.bargeIn ? 'true' : 'false',
            style: { ...btnBase, opacity: snap.bargeIn ? 1 : 0.65 },
            onClick: () => engine.toggleBarge(),
          }, t(snap.bargeIn ? 'bargeOn' : 'bargeOff')) : null,
          h('button', {
            type: 'button',
            'aria-label': t('settings'),
            title: t('settings'),
            'aria-expanded': settingsOpen ? 'true' : 'false',
            onClick: () => setSettingsOpen((v) => !v),
            style: { ...btnBase, padding: '1px 6px', display: 'inline-flex', alignItems: 'center' },
          }, gear),
        ),
        enabled ? h('div', { style: { marginTop: 3, fontSize: 12, color: 'var(--dsw-alias-label-secondary)' } }, t('hint')) : null,
        settingsOpen ? h('div', { 'data-voice-loop-settings': '1', style: { marginTop: 6, paddingTop: 6, borderTop: '1px solid var(--dsw-alias-border-l1)' } },
          h('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 } },
            h('span', { style: { fontWeight: 600 } }, t('settingsTitle')),
            h('button', { type: 'button', onClick: () => setSettingsOpen(false), style: { ...btnBase, padding: '0 6px' } }, t('close')),
          ),
          h('div', { style: { fontWeight: 600, marginBottom: 2 } }, t('apiSection')),
          h('div', { style: { color: 'var(--dsw-alias-label-secondary)' } }, t('apiAsr')),
          speechApi.phase === 'loading' ? h('div', { style: { color: 'var(--dsw-alias-label-secondary)' } }, t('apiLoading')) : null,
          speechApi.phase === 'error' ? h('div', { style: { color: 'var(--dsw-alias-state-error-primary)' } }, t('apiFailed', { reason: speechApi.error })) : null,
          speechApi.phase === 'ready' && speechApi.providers.length === 0 ? h('div', null, t('apiEmpty')) : null,
          speechApi.phase === 'ready' ? speechApi.providers.map((p) => h('label', {
            key: 'api-' + p.id,
            style: { display: 'flex', alignItems: 'center', gap: 6, padding: '1px 0', cursor: 'pointer' },
          },
            h('input', {
              type: 'radio',
              name: 'voice-loop-asr',
              checked: ext.asrMode !== 'external' && speechApi.selection === p.id,
              onChange: () => engine.chooseSpeechApi(p.id),
            }),
            h('span', null, (p.name || p.id) + ' · ' + t(p.location === 'cloud' ? 'apiCloud' : 'apiLocal')),
            p.phase !== 'ready' ? h('span', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, ' (' + p.phase + ')') : null,
          )) : null,
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, padding: '1px 0', cursor: 'pointer' } },
            h('input', {
              type: 'radio',
              name: 'voice-loop-asr',
              checked: ext.asrMode === 'external',
              onChange: () => engine.setExternalMode('asr', 'external'),
            }),
            h('span', null, t('apiExternal')),
          ),
          ext.asrMode === 'external' ? h('div', { style: { margin: '2px 0 4px 18px', display: 'flex', flexDirection: 'column', gap: 3 } },
            extField('asr-url', t('extUrl'), ext.asr.url, 'https://api.openai.com/v1'),
            extField('asr-key', t('extKey'), ext.asr.key, 'sk-…', true),
            extField('asr-model', t('extModel'), ext.asr.model, 'whisper-1'),
            h('div', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('extAsrHint', { url: (ext.asr.url || 'https://api.example.com/v1').replace(/\/+$/, '') })),
          ) : null,
          h('div', { style: { marginTop: 6, color: 'var(--dsw-alias-label-secondary)' } }, t('apiTts')),
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, padding: '1px 0', cursor: 'pointer' } },
            h('input', {
              type: 'radio',
              name: 'voice-loop-tts',
              checked: ext.ttsMode !== 'external',
              onChange: () => engine.setExternalMode('tts', 'host'),
            }),
            h('span', null, t('apiTtsOnly')),
          ),
          h('label', { style: { display: 'flex', alignItems: 'center', gap: 6, padding: '1px 0', cursor: 'pointer' } },
            h('input', {
              type: 'radio',
              name: 'voice-loop-tts',
              checked: ext.ttsMode === 'external',
              onChange: () => engine.setExternalMode('tts', 'external'),
            }),
            h('span', null, t('apiExternal')),
          ),
          ext.ttsMode === 'external' ? h('div', { style: { margin: '2px 0 4px 18px', display: 'flex', flexDirection: 'column', gap: 3 } },
            extField('tts-url', t('extUrl'), ext.tts.url, 'https://api.openai.com/v1'),
            extField('tts-key', t('extKey'), ext.tts.key, 'sk-…', true),
            extField('tts-model', t('extModel'), ext.tts.model, 'tts-1'),
            extField('tts-voice', t('extVoice'), ext.tts.voice, 'alloy'),
            h('div', { style: { color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('extTtsHint', { url: (ext.tts.url || 'https://api.example.com/v1').replace(/\/+$/, '') })),
          ) : null,
          h('div', { style: { marginTop: 2, color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('apiHint')),
          h('div', { style: { marginTop: 2, color: 'var(--dsw-alias-label-secondary)', fontSize: 12 } }, t('extNote')),
        ) : null,
        sub.length > 0 ? h('div', { style: { marginTop: 4, display: 'flex', flexDirection: 'column', gap: 2 } }, sub) : null,
      );
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'voice-loop: locale');
        ctx.effect(() => ctx.inject(['remote', 'remote.readAloud', 'remote.speech', 'sessions'], (scope) => {
          const engine = createEngine(scope);
          const off = ctx.slots.inject('conversation.input.dock', () => ctx.slots.register({
            name: 'conversation.input.dock',
            id: 'voice-loop-bar',
            order: 15,
            locale: NS,
            inject: () => ({ engine }),
          }, VoiceBar));
          return () => {
            engine.dispose();
            try { off(); } catch (_e) {}
          };
        }), 'voice-loop: engine');
      },
    };
  },
});
