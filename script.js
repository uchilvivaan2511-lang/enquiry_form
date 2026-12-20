const $ = id => document.getElementById(id);
const form = $('enquiry');
const steps = document.querySelectorAll('.step');
const dots = document.querySelectorAll('.dots span');
let current = 1;

/* ---------- reading answers ---------- */
const val = id => $(id).value.trim();
const checked = name =>
  [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);

function answers() {
  return [
    ['Student', val('student-name')],
    ['Class', val('class')],
    ['School', val('school')],
    ['Subjects', checked('subjects').join(', ')],
    ['Batch', checked('batch')[0] || ''],
    ['Heard about us', val('heard')],
    ['Parent', val('parent-name')],
    ['Mobile', val('mobile')],
    ['Email', val('email')],
  ];
}

function fillList(dl) {
  dl.replaceChildren();
  answers().forEach(([label, value]) => {
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value || 'Not entered';
    dl.append(dt, dd);
  });
}

/* ---------- validation: each rule returns a message, or '' if fine ---------- */
const rules = {
  1: [
    ['student-name', () => val('student-name') ? '' : "Enter the student's name"],
    ['class', () => val('class') ? '' : 'Choose the class the student is going into'],
    ['school', () => val('school') ? '' : "Enter the student's school"],
  ],
  2: [
    ['subjects', () => checked('subjects').length ? '' : 'Tick at least one subject'],
    ['batch', () => checked('batch').length ? '' : 'Choose morning or evening'],
    ['heard', () => val('heard') ? '' : 'Choose how you heard about us'],
  ],
  3: [
    ['parent-name', () => val('parent-name') ? '' : "Enter the parent's name"],
    ['mobile', () => {
      const raw = val('mobile');
      if (!raw) return 'Enter a mobile number';
      const digits = raw.replace(/[\s-]/g, '');
      if (!/^\d+$/.test(digits)) return 'Mobile number can only have digits, spaces or dashes';
      if (digits.length !== 10) return `Mobile number needs 10 digits, you have entered ${digits.length}`;
      return '';
    }],
    ['email', () => {
      const v = val('email');
      if (!v) return 'Enter an email address';
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'Email needs to look like name@example.com';
    }],
  ],
};

function setError(id, message) {
  const control = $(id);
  const field = control.closest('.field');
  field.querySelector('.error').textContent = message;
  field.classList.toggle('invalid', Boolean(message));
  if (control.tagName !== 'FIELDSET') control.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validateStep(n) {
  let firstBad = null;
  rules[n].forEach(([id, test]) => {
    const message = test();
    setError(id, message);
    if (message && !firstBad) firstBad = id;
  });
  if (firstBad) {
    const el = $(firstBad);
    (el.tagName === 'FIELDSET' ? el.querySelector('input') : el).focus();
  }
  return !firstBad;
}

function clearAllErrors() {
  document.querySelectorAll('.error').forEach(e => { e.textContent = ''; });
  document.querySelectorAll('.invalid').forEach(f => f.classList.remove('invalid'));
  document.querySelectorAll('[aria-invalid]').forEach(c => c.removeAttribute('aria-invalid'));
}

/* ---------- showing one step ---------- */
function showStep(moveFocus) {
  steps.forEach((s, i) => s.classList.toggle('active', i + 1 === current));
  dots.forEach((d, i) => {
    d.className = i + 1 === current ? 'current' : i + 1 < current ? 'done' : '';
  });
  $('counter').textContent = `Step ${current} of 3`;
  $('back').hidden = current === 1;
  $('next').hidden = current === 3;
  $('submit').hidden = current !== 3;
  if (current === 3) fillList($('review'));
  if (moveFocus) steps[current - 1].querySelector('h2').focus();
}

/* ---------- events ---------- */
$('next').addEventListener('click', () => {
  if (!validateStep(current)) return;
  current++;
  showStep(true);
});

$('back').addEventListener('click', () => {
  current--;
  showStep(true);
});

// Typing in a field clears that field's error; the review stays live on step 3.
form.addEventListener('input', e => {
  const field = e.target.closest('.field');
  if (field) {
    field.querySelector('.error').textContent = '';
    field.classList.remove('invalid');
    const control = field.querySelector('[aria-invalid]');
    if (control) control.removeAttribute('aria-invalid');
  }
  if (current === 3) fillList($('review'));
});

form.addEventListener('submit', e => {
  e.preventDefault(); // stop the page reloading
  if (current < 3) { $('next').click(); return; } // Enter key on steps 1 and 2
  if (!validateStep(3)) return;

  $('who').textContent = `Thank you, ${val('parent-name')}. We will call you on ${val('mobile')}.`;
  fillList($('summary'));
  form.hidden = true;
  $('progress').hidden = true;
  $('done').hidden = false;
  $('done').focus();
});

$('again').addEventListener('click', () => {
  form.reset();
  clearAllErrors();
  current = 1;
  $('done').hidden = true;
  form.hidden = false;
  $('progress').hidden = false;
  showStep(true);
});

showStep(false);
