/*!
 * TimeBook TG · js/validation.js
 * Validering av tidsposter innan de sparas (ny post och redigering):
 *  1. Grundkontroller: sluttid efter starttid, rast kortare än passet, arbetstid > 0.
 *  2. Samma dag + samma projekt får bara registreras en gång (blockeras).
 *  3. Tider samma dag får inte överlappa, oavsett projekt (blockeras).
 *  4. Samma kund/leverantör samma dag i ett annat projekt → varning.
 *  5. Mer än MAX_DAY_HOURS timmar samma dag → bekräftelse.
 * Dessutom: kontroll av befintliga dubbletter/överlapp (inget raderas).
 */
(function () {
  if (typeof state === 'undefined') return;

  const MAX_DAY_HOURS = 12;

  const T = {
    sv: {
      v_title_error: 'Posten kan inte sparas', v_title_warn: 'Kontrollera innan du sparar',
      v_end_before_start: 'Sluttiden måste vara senare än starttiden.',
      v_break_too_long: 'Rasten är lika lång som eller längre än arbetspasset.',
      v_duplicate: 'Det finns redan en post {date} i projektet {project} ({time}). Redigera den eller välj ett annat projekt.',
      v_overlap: 'Tiden {time} överlappar en annan post samma dag: {project} ({other}).',
      v_same_client: 'Samma dag har du redan {hours} h hos {client} i ett annat projekt ({project}). Totalt hos kunden: {total} h.',
      v_day_limit: 'Totalt {total} h den {date}, mer än {max} h.',
      v_edit_existing: 'Redigera befintlig', v_save_anyway: 'Spara ändå', v_cancel: 'Avbryt', v_close: 'Stäng',
      v_audit_banner: 'Dagar med dubbla eller överlappande poster: {n}.', v_audit_review: 'Granska',
      v_audit_title: 'Dubbla eller överlappande poster', v_audit_hint: 'Inget har raderats. Öppna en post för att rätta eller ta bort den.',
      v_audit_dup: 'Samma projekt två gånger', v_audit_ovl: 'Tider överlappar', v_edit: 'Redigera', v_none: 'Inga konflikter hittades.'
    },
    es: {
      v_title_error: 'No se puede guardar el registro', v_title_warn: 'Revisa antes de guardar',
      v_end_before_start: 'La hora de fin debe ser posterior a la de inicio.',
      v_break_too_long: 'La pausa es igual o más larga que la jornada.',
      v_duplicate: 'Ya hay un registro el {date} en el proyecto {project} ({time}). Edítalo o elige otro proyecto.',
      v_overlap: 'El horario {time} se solapa con otro registro del mismo día: {project} ({other}).',
      v_same_client: 'Ese día ya tienes {hours} h con {client} en otro proyecto ({project}). Total con el cliente: {total} h.',
      v_day_limit: 'Total de {total} h el {date}, más de {max} h.',
      v_edit_existing: 'Editar el existente', v_save_anyway: 'Guardar igualmente', v_cancel: 'Cancelar', v_close: 'Cerrar',
      v_audit_banner: 'Días con registros duplicados o solapados: {n}.', v_audit_review: 'Revisar',
      v_audit_title: 'Registros duplicados o solapados', v_audit_hint: 'No se ha borrado nada. Abre un registro para corregirlo o eliminarlo.',
      v_audit_dup: 'Mismo proyecto dos veces', v_audit_ovl: 'Horas solapadas', v_edit: 'Editar', v_none: 'No hay conflictos.'
    },
    en: {
      v_title_error: 'The entry cannot be saved', v_title_warn: 'Check before saving',
      v_end_before_start: 'The end time must be later than the start time.',
      v_break_too_long: 'The break is as long as or longer than the shift.',
      v_duplicate: 'There is already an entry on {date} for project {project} ({time}). Edit it or choose another project.',
      v_overlap: 'The time {time} overlaps another entry on the same day: {project} ({other}).',
      v_same_client: 'That day you already have {hours} h with {client} on another project ({project}). Total with the client: {total} h.',
      v_day_limit: '{total} h in total on {date}, more than {max} h.',
      v_edit_existing: 'Edit existing', v_save_anyway: 'Save anyway', v_cancel: 'Cancel', v_close: 'Close',
      v_audit_banner: 'Days with duplicate or overlapping entries: {n}.', v_audit_review: 'Review',
      v_audit_title: 'Duplicate or overlapping entries', v_audit_hint: 'Nothing has been deleted. Open an entry to correct or remove it.',
      v_audit_dup: 'Same project twice', v_audit_ovl: 'Overlapping times', v_edit: 'Edit', v_none: 'No conflicts found.'
    },
    ru: {
      v_title_error: 'Запись нельзя сохранить', v_title_warn: 'Проверьте перед сохранением',
      v_end_before_start: 'Время окончания должно быть позже времени начала.',
      v_break_too_long: 'Перерыв равен смене или длиннее её.',
      v_duplicate: 'Уже есть запись за {date} по проекту {project} ({time}). Отредактируйте её или выберите другой проект.',
      v_overlap: 'Время {time} пересекается с другой записью за этот день: {project} ({other}).',
      v_same_client: 'В этот день у вас уже {hours} ч у {client} в другом проекте ({project}). Всего у клиента: {total} ч.',
      v_day_limit: 'Всего {total} ч за {date}, больше {max} ч.',
      v_edit_existing: 'Изменить существующую', v_save_anyway: 'Всё равно сохранить', v_cancel: 'Отмена', v_close: 'Закрыть',
      v_audit_banner: 'Дней с повторяющимися или пересекающимися записями: {n}.', v_audit_review: 'Проверить',
      v_audit_title: 'Повторяющиеся или пересекающиеся записи', v_audit_hint: 'Ничего не удалено. Откройте запись, чтобы исправить или удалить её.',
      v_audit_dup: 'Один проект дважды', v_audit_ovl: 'Время пересекается', v_edit: 'Изменить', v_none: 'Конфликтов нет.'
    },
    pl: {
      v_title_error: 'Nie można zapisać wpisu', v_title_warn: 'Sprawdź przed zapisaniem',
      v_end_before_start: 'Godzina zakończenia musi być późniejsza niż rozpoczęcia.',
      v_break_too_long: 'Przerwa jest równa lub dłuższa niż zmiana.',
      v_duplicate: 'Istnieje już wpis z {date} w projekcie {project} ({time}). Edytuj go lub wybierz inny projekt.',
      v_overlap: 'Czas {time} nakłada się na inny wpis z tego dnia: {project} ({other}).',
      v_same_client: 'Tego dnia masz już {hours} h u {client} w innym projekcie ({project}). Razem u klienta: {total} h.',
      v_day_limit: 'Razem {total} h w dniu {date}, więcej niż {max} h.',
      v_edit_existing: 'Edytuj istniejący', v_save_anyway: 'Zapisz mimo to', v_cancel: 'Anuluj', v_close: 'Zamknij',
      v_audit_banner: 'Dni z podwójnymi lub nakładającymi się wpisami: {n}.', v_audit_review: 'Sprawdź',
      v_audit_title: 'Podwójne lub nakładające się wpisy', v_audit_hint: 'Nic nie zostało usunięte. Otwórz wpis, aby go poprawić lub usunąć.',
      v_audit_dup: 'Ten sam projekt dwa razy', v_audit_ovl: 'Nakładające się godziny', v_edit: 'Edytuj', v_none: 'Brak konfliktów.'
    },
    th: {
      v_title_error: 'ไม่สามารถบันทึกรายการได้', v_title_warn: 'ตรวจสอบก่อนบันทึก',
      v_end_before_start: 'เวลาสิ้นสุดต้องหลังเวลาเริ่ม',
      v_break_too_long: 'เวลาพักเท่ากับหรือนานกว่าช่วงทำงาน',
      v_duplicate: 'มีรายการวันที่ {date} ในโครงการ {project} ({time}) อยู่แล้ว แก้ไขรายการเดิมหรือเลือกโครงการอื่น',
      v_overlap: 'เวลา {time} ซ้อนกับรายการอื่นในวันเดียวกัน: {project} ({other})',
      v_same_client: 'วันนั้นคุณมี {hours} ชม. กับ {client} ในโครงการอื่นแล้ว ({project}) รวมกับลูกค้านี้ {total} ชม.',
      v_day_limit: 'รวม {total} ชม. ในวันที่ {date} เกิน {max} ชม.',
      v_edit_existing: 'แก้ไขรายการเดิม', v_save_anyway: 'บันทึกต่อไป', v_cancel: 'ยกเลิก', v_close: 'ปิด',
      v_audit_banner: 'มี {n} วันที่มีรายการซ้ำหรือเวลาซ้อนกัน', v_audit_review: 'ตรวจสอบ',
      v_audit_title: 'รายการซ้ำหรือเวลาซ้อนกัน', v_audit_hint: 'ไม่มีการลบข้อมูล เปิดรายการเพื่อแก้ไขหรือลบ',
      v_audit_dup: 'โครงการเดียวกันสองครั้ง', v_audit_ovl: 'เวลาซ้อนกัน', v_edit: 'แก้ไข', v_none: 'ไม่พบความขัดแย้ง'
    }
  };

  function t(key, vars) {
    const lang = (state && state.currentLanguage) || 'sv';
    let s = (T[lang] && T[lang][key]) || T.sv[key] || key;
    Object.keys(vars || {}).forEach(k => { s = s.split('{' + k + '}').join(vars[k]); });
    return s;
  }
  function esc(v) { return typeof escapeHtml === 'function' ? escapeHtml(v) : String(v == null ? '' : v); }
  function mins(hhmm) { const p = String(hhmm || '').split(':'); return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0); }
  function worked(r) { return mins(r.endTime) - mins(r.startTime) - (parseInt(r.breakTime, 10) || 0); }
  function h(m) { return (m / 60).toFixed(2).replace(/\.?0+$/, '') || '0'; }
  function fmtDate(d) { return typeof formatDate === 'function' ? formatDate(d) : d; }
  function projectLabel(pid) {
    const p = (state.projects || {})[pid];
    if (!p) return '?';
    return (p.code ? p.code + ' – ' : '') + (p.name || '');
  }
  function companyOf(pid) { const p = (state.projects || {})[pid]; return p ? p.companyId || '' : ''; }
  function companyName(cid) { const c = (state.companies || {})[cid]; return c ? c.name || '?' : '?'; }
  function sameDay(date, excludeId) {
    const out = [];
    Object.entries(state.records || {}).forEach(([id, r]) => { if (r && r.date === date && id !== excludeId) out.push([id, r]); });
    return out;
  }

  // Returnerar { errors:[], warnings:[], conflictId }
  function validate(rec, excludeId) {
    const res = { errors: [], warnings: [], conflictId: null };
    const start = mins(rec.startTime), end = mins(rec.endTime), brk = parseInt(rec.breakTime, 10) || 0;
    if (end <= start) { res.errors.push(t('v_end_before_start')); return res; }
    if (brk >= end - start) { res.errors.push(t('v_break_too_long')); return res; }

    const others = sameDay(rec.date, excludeId);
    const time = rec.startTime + '–' + rec.endTime;

    // 2. Samma dag + samma projekt
    const dup = others.find(([, r]) => r.projectId === rec.projectId);
    if (dup) {
      res.conflictId = dup[0];
      res.errors.push(t('v_duplicate', { date: fmtDate(rec.date), project: projectLabel(rec.projectId), time: dup[1].startTime + '–' + dup[1].endTime }));
    }
    // 3. Överlappande tider (alla projekt)
    others.forEach(([id, r]) => {
      if (dup && id === dup[0]) return;
      if (start < mins(r.endTime) && mins(r.startTime) < end) {
        if (!res.conflictId) res.conflictId = id;
        res.errors.push(t('v_overlap', { time: time, project: projectLabel(r.projectId), other: r.startTime + '–' + r.endTime }));
      }
    });
    if (res.errors.length) return res;

    // 4. Samma kund/leverantör i annat projekt samma dag
    const cid = companyOf(rec.projectId);
    if (cid) {
      const sameClient = others.filter(([, r]) => r.projectId !== rec.projectId && companyOf(r.projectId) === cid);
      if (sameClient.length) {
        const m = sameClient.reduce((s, [, r]) => s + worked(r), 0);
        res.warnings.push(t('v_same_client', { hours: h(m), client: companyName(cid), project: sameClient.map(([, r]) => projectLabel(r.projectId)).join(', '), total: h(m + worked(rec)) }));
      }
    }
    // 5. Dagsgräns
    const total = others.reduce((s, [, r]) => s + worked(r), 0) + worked(rec);
    if (total > MAX_DAY_HOURS * 60) res.warnings.push(t('v_day_limit', { total: h(total), date: fmtDate(rec.date), max: MAX_DAY_HOURS }));
    return res;
  }

  // ---------- Dialog ----------
  function dialog(title, items, buttons) {
    return new Promise(resolve => {
      const wrap = document.createElement('div');
      wrap.className = 'tb-overlay tb-validation';
      wrap.innerHTML = '<div class="tb-dialog">' +
        '<div class="p-4 border-b"><h3 class="text-lg font-semibold">' + esc(title) + '</h3></div>' +
        '<div class="p-4"><ul class="tb-v-list">' + items.map(i => '<li>' + esc(i) + '</li>').join('') + '</ul></div>' +
        '<div class="p-4 border-t flex flex-wrap gap-2 justify-end">' +
        buttons.map((b, i) => '<button type="button" data-i="' + i + '" class="' + (b.primary ? 'btn-primary' : 'btn-outline') + '">' + esc(b.label) + '</button>').join('') +
        '</div></div>';
      function close(v) { document.removeEventListener('keydown', onKey); wrap.remove(); resolve(v); }
      function onKey(e) { if (e.key === 'Escape') close(null); }
      wrap.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b) close(buttons[+b.dataset.i].value); else if (e.target === wrap) close(null); });
      document.addEventListener('keydown', onKey);
      document.body.appendChild(wrap);
      const first = wrap.querySelector('.btn-primary'); if (first) first.focus();
    });
  }

  // Körs före sparning. Returnerar true om posten får sparas.
  async function check(rec, excludeId) {
    const res = validate(rec, excludeId);
    if (res.errors.length) {
      const buttons = [{ label: t('v_close'), value: 'close', primary: !res.conflictId }];
      if (res.conflictId) buttons.unshift({ label: t('v_edit_existing'), value: 'edit', primary: true });
      const v = await dialog(t('v_title_error'), res.errors, buttons);
      if (v === 'edit' && typeof openEditRecordModal === 'function') openEditRecordModal(res.conflictId);
      return false;
    }
    if (res.warnings.length) {
      const v = await dialog(t('v_title_warn'), res.warnings, [{ label: t('v_cancel'), value: 'no' }, { label: t('v_save_anyway'), value: 'yes', primary: true }]);
      return v === 'yes';
    }
    return true;
  }

  // ---------- Kontroll av befintliga poster ----------
  function scan() {
    const byDate = {};
    Object.entries(state.records || {}).forEach(([id, r]) => { if (r && r.date) (byDate[r.date] = byDate[r.date] || []).push([id, r]); });
    const days = [];
    Object.keys(byDate).sort().reverse().forEach(date => {
      const list = byDate[date].sort((a, b) => mins(a[1].startTime) - mins(b[1].startTime));
      if (list.length < 2) return;
      const bad = new Set(), kinds = new Set();
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i][1], b = list[j][1];
        if (a.projectId === b.projectId) { bad.add(list[i][0]); bad.add(list[j][0]); kinds.add('dup'); }
        if (mins(a.startTime) < mins(b.endTime) && mins(b.startTime) < mins(a.endTime)) { bad.add(list[i][0]); bad.add(list[j][0]); kinds.add('ovl'); }
      }
      if (bad.size) days.push({ date, kinds: [...kinds], entries: list.filter(([id]) => bad.has(id)) });
    });
    return days;
  }

  function renderBanner() {
    const container = document.getElementById('entries-container');
    if (!container) return;
    let banner = document.getElementById('tb-conflict-banner');
    const days = scan();
    if (!days.length) { if (banner) banner.remove(); return; }
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'tb-conflict-banner';
      banner.className = 'tb-conflict-banner';
      container.parentNode.insertBefore(banner, container);
      banner.addEventListener('click', e => { if (e.target.closest('button')) openAudit(); });
    }
    banner.innerHTML = '<i class="fas fa-exclamation-triangle"></i><span>' + esc(t('v_audit_banner', { n: days.length })) + '</span><button type="button" class="btn-outline">' + esc(t('v_audit_review')) + '</button>';
  }

  function openAudit() {
    const days = scan();
    const wrap = document.createElement('div');
    wrap.className = 'tb-overlay tb-audit';
    let body = days.length ? '' : '<p>' + esc(t('v_none')) + '</p>';
    days.forEach(d => {
      body += '<div class="tb-audit-day"><div class="tb-audit-head"><strong>' + esc(fmtDate(d.date)) + '</strong> ' +
        d.kinds.map(k => '<span class="tb-tag">' + esc(t(k === 'dup' ? 'v_audit_dup' : 'v_audit_ovl')) + '</span>').join(' ') + '</div>';
      d.entries.forEach(([id, r]) => {
        body += '<div class="tb-audit-row"><span>' + esc(r.startTime + '–' + r.endTime) + '</span><span class="tb-audit-proj">' + esc(companyName(companyOf(r.projectId)) + ' · ' + projectLabel(r.projectId)) + '</span><span>' + h(worked(r)) + ' h</span><button type="button" class="btn-outline" data-edit="' + esc(id) + '">' + esc(t('v_edit')) + '</button></div>';
      });
      body += '</div>';
    });
    wrap.innerHTML = '<div class="tb-dialog wide">' +
      '<div class="p-4 border-b flex justify-between items-center"><h3 class="text-lg font-semibold">' + esc(t('v_audit_title')) + '</h3><button type="button" data-close class="text-gray-500"><i class="fas fa-times"></i></button></div>' +
      '<div class="p-4"><p class="text-sm text-gray-500 mb-3">' + esc(t('v_audit_hint')) + '</p>' + body + '</div></div>';
    wrap.addEventListener('click', e => {
      const ed = e.target.closest('[data-edit]');
      if (ed) { wrap.remove(); if (typeof openEditRecordModal === 'function') openEditRecordModal(ed.dataset.edit); return; }
      if (e.target === wrap || e.target.closest('[data-close]')) wrap.remove();
    });
    document.body.appendChild(wrap);
  }

  window.TimeValidation = { validate, check, scan, openAudit, renderBanner, MAX_DAY_HOURS };
})();
