import { useEffect, useRef, useState } from "react";

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = Array.from({ length: 60 }, (_, i) => i);
const PERIODS = ["AM", "PM"];
const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const STEP = 60000;

const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const toValue = (d) => `${dayKey(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const to24 = (hour, period) => (hour % 12) + (period === "PM" ? 12 : 0);

// Same day of the month, n months away (31 Jan + 1 gives the last day of February)
function addMonths(d, n) {
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}

// The first whole minute that is safely in the future
const earliestSlot = () => new Date(Math.ceil((Date.now() + 60000) / STEP) * STEP);

/* Replaces <input type="datetime-local">: value is "YYYY-MM-DDTHH:mm" in local time */
function DateTimePicker({ id, labelId, value, onChange }) {
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(null); // the day the keyboard is on
  const [min, setMin] = useState(earliestSlot);
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const moveFocus = useRef(false);

  const selected = value ? new Date(value) : null;
  const period = selected ? (selected.getHours() < 12 ? "AM" : "PM") : null;
  const hour = selected ? selected.getHours() % 12 || 12 : null;
  const minute = selected ? selected.getMinutes() : null;

  function openPanel() {
    const earliest = earliestSlot();
    setMin(earliest);
    setCursor(selected && selected >= earliest ? selected : earliest);
    moveFocus.current = true;
    setOpen(true);
  }

  function close() {
    setOpen(false);
    triggerRef.current.focus();
  }

  useEffect(() => {
    if (!open) return;
    // Close on a click elsewhere, or when Tab moves focus out
    const closeIfOutside = (e) => {
      if (e.type === "keyup" && e.key !== "Tab") return;
      if (!rootRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("click", closeIfOutside);
    document.addEventListener("keyup", closeIfOutside);

    // Bring the panel on screen and the chosen time into view in each column
    panelRef.current.scrollIntoView({ block: "nearest" });
    panelRef.current.querySelectorAll(".dtp-column").forEach((column) => {
      const chosen = column.querySelector("[aria-pressed='true']");
      if (chosen) column.scrollTop = chosen.offsetTop - column.clientHeight / 2 + chosen.clientHeight / 2;
    });

    return () => {
      document.removeEventListener("click", closeIfOutside);
      document.removeEventListener("keyup", closeIfOutside);
    };
  }, [open]);

  useEffect(() => {
    if (!open || !moveFocus.current) return;
    moveFocus.current = false;
    panelRef.current.querySelector(".dtp-day[tabindex='0']")?.focus({ preventScroll: true });
  }, [open, cursor]);

  // Never hand back a time that has already passed
  function commit(date) {
    onChange(toValue(date < min ? min : date));
  }

  function pickDay(day) {
    const h = selected ? selected.getHours() : 10;
    const m = selected ? selected.getMinutes() : 0;
    setCursor(day);
    commit(new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, m));
  }

  function pickTime(newHour, newMinute, newPeriod) {
    const day = selected && selected >= min ? selected : min;
    setCursor(day);
    commit(new Date(day.getFullYear(), day.getMonth(), day.getDate(), to24(newHour, newPeriod), newMinute));
  }

  function moveCursor(next) {
    const earliestDay = new Date(min.getFullYear(), min.getMonth(), min.getDate());
    moveFocus.current = true;
    setCursor(next < earliestDay ? earliestDay : next);
  }

  function handleGridKey(e) {
    const days = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const months = { PageUp: -1, PageDown: 1 }[e.key];
    if (!days && !months) return;
    e.preventDefault();
    moveCursor(days ? addDays(cursor, days) : addMonths(cursor, months));
  }

  function handleKeyDown(e) {
    if (e.key === "Escape" && open) {
      e.preventDefault();
      close();
    }
  }

  // Is every time in this part of the chosen day already over?
  const baseDay = selected && selected >= min ? selected : min;
  const isPast = (h24, m) =>
    new Date(baseDay.getFullYear(), baseDay.getMonth(), baseDay.getDate(), h24, m) < min;
  const activePeriod = period ?? (min.getHours() < 12 ? "AM" : "PM");

  let month = null;
  let cells = [];
  if (open) {
    month = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const lead = (month.getDay() + 6) % 7; // weeks start on Monday
    cells = Array.from({ length: 42 }, (_, i) => addDays(month, i - lead));
  }

  const columns = open
    ? [
        {
          name: "Hour",
          options: HOURS,
          current: hour,
          disabled: (h) => isPast(to24(h, activePeriod), 59),
          pick: (h) => pickTime(h, minute ?? 0, activePeriod),
        },
        {
          name: "Minute",
          options: MINUTES,
          current: minute,
          disabled: (m) => hour !== null && isPast(to24(hour, activePeriod), m),
          pick: (m) => pickTime(hour ?? 10, m, activePeriod),
        },
        {
          name: "AM or PM",
          options: PERIODS,
          current: period,
          disabled: (p) => isPast(to24(11, p), 59),
          pick: (p) => pickTime(hour ?? 10, minute ?? 0, p),
        },
      ]
    : [];

  return (
    <div className="dtp" ref={rootRef} onKeyDown={handleKeyDown}>
      <button
        type="button"
        id={id}
        ref={triggerRef}
        className="dtp-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${labelId} ${id}`}
        onClick={() => (open ? setOpen(false) : openPanel())}
      >
        <span className={selected ? "" : "muted"}>
          {selected
            ? selected.toLocaleString(undefined, {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit",
              })
            : "Pick a date and time"}
        </span>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </button>

      {open && (
        <div className="dtp-panel" ref={panelRef} role="dialog" aria-label="Choose date and time">
          <div className="dtp-calendar">
            <div className="dtp-head">
              <button
                type="button"
                className="dtp-nav"
                aria-label="Previous month"
                disabled={month <= min}
                onClick={() => setCursor(addMonths(cursor, -1) < min ? min : addMonths(cursor, -1))}
              >
                ‹
              </button>
              <span className="dtp-month" aria-live="polite">
                {month.toLocaleString(undefined, { month: "long", year: "numeric" })}
              </span>
              <button
                type="button"
                className="dtp-nav"
                aria-label="Next month"
                onClick={() => setCursor(addMonths(cursor, 1))}
              >
                ›
              </button>
            </div>

            <div className="dtp-grid" onKeyDown={handleGridKey}>
              {WEEKDAYS.map((w) => (
                <span key={w} className="dtp-weekday" aria-hidden="true">{w}</span>
              ))}
              {cells.map((day) => {
                const key = dayKey(day);
                if (day.getMonth() !== month.getMonth()) return <span key={key} />;
                return (
                  <button
                    key={key}
                    type="button"
                    className={`dtp-day${key === dayKey(new Date()) ? " is-today" : ""}`}
                    aria-label={day.toLocaleDateString(undefined, { dateStyle: "full" })}
                    aria-pressed={selected !== null && key === dayKey(selected)}
                    tabIndex={key === dayKey(cursor) ? 0 : -1}
                    disabled={key < dayKey(min)}
                    onClick={() => pickDay(day)}
                  >
                    {day.getDate()}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="dtp-time">
            <span className="dtp-time-title">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              Time
            </span>
            <div className="dtp-columns">
              {columns.map((column) => (
                <div key={column.name} className="dtp-column" role="group" aria-label={column.name}>
                  {column.options.map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="dtp-option"
                      aria-pressed={option === column.current}
                      disabled={column.disabled(option)}
                      onClick={() => column.pick(option)}
                    >
                      {column.name === "Minute" ? pad(option) : option}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="dtp-foot">
            <button type="button" className="dtp-link" onClick={() => onChange("")}>Clear</button>
            <button type="button" className="dtp-done" onClick={close}>Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DateTimePicker;
