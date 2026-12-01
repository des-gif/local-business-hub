(function () {
  'use strict';

  var MAP = {
    'childrens-homes':                       { noun: "children’s home",            Noun: "Children’s Home",            reg: 'Ofsted',          aReg: 'an Ofsted',           place: 'home'    },
    'adult-residential-care-homes':          { noun: 'care home',                       Noun: 'Care Home',                       reg: 'CQC',             aReg: 'a CQC',               place: 'home'    },
    'nursing-homes':                         { noun: 'nursing home',                    Noun: 'Nursing Home',                    reg: 'CQC',             aReg: 'a CQC',               place: 'home'    },
    'dementia-care-homes':                   { noun: 'dementia care home',              Noun: 'Dementia Care Home',              reg: 'CQC',             aReg: 'a CQC',               place: 'home'    },
    'domiciliary-care':                      { noun: 'home care service',               Noun: 'Home Care Service',               reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'live-in-care':                          { noun: 'live-in care service',            Noun: 'Live-in Care Service',            reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'supported-living':                      { noun: 'supported living service',        Noun: 'Supported Living Service',        reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'supported-accommodation-young-people':  { noun: 'supported accommodation service', Noun: 'Supported Accommodation Service', reg: 'Ofsted',          aReg: 'an Ofsted',           place: 'service' },
    'learning-disability-services':          { noun: 'learning disability service',     Noun: 'Learning Disability Service',     reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'autism-support-services':               { noun: 'autism service',                  Noun: 'Autism Service',                  reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'mental-health-support-services':        { noun: 'mental health service',           Noun: 'Mental Health Service',           reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'respite-short-break-services':          { noun: 'respite service',                 Noun: 'Respite Service',                 reg: 'CQC or Ofsted',   aReg: 'a CQC or Ofsted',     place: 'service' },
    'extra-care-housing':                    { noun: 'extra-care service',              Noun: 'Extra-Care Service',              reg: 'CQC',             aReg: 'a CQC',               place: 'service' },
    'day-care-community-support':            { noun: 'day service',                     Noun: 'Day Service',                     reg: 'the regulator',   aReg: 'the regulator',       place: 'service' },
    'complex-care-services':                 { noun: 'complex care service',            Noun: 'Complex Care Service',            reg: 'CQC',             aReg: 'a CQC',               place: 'service' }
  };

  var DEFAULT = { noun: 'care service', Noun: 'Care Service', reg: 'Ofsted or CQC', aReg: 'an Ofsted or CQC', place: 'service' };

  function parseFrom() {
    try { return (new URLSearchParams(location.search)).get('from') || ''; } catch (e) { return ''; }
  }

  function article(s) { return /^[aeiou]/i.test(s) ? 'an' : 'a'; }

  var from = parseFrom();
  var w = MAP[from] || DEFAULT;

  var VALUES = {
    'noun':         w.noun,
    'Noun':         w.Noun,
    'reg':          w.reg,
    'a-reg':        w.aReg,
    'place':        w.place,
    'Place':        w.place.charAt(0).toUpperCase() + w.place.slice(1),
    'place-plural': w.place + 's',
    'a-noun':       article(w.noun) + ' ' + w.noun,
    'A-noun':       (article(w.noun) === 'an' ? 'An' : 'A') + ' ' + w.noun,
    'a-place':      article(w.place) + ' ' + w.place
  };

  var CHILDRENS_CONTEXT = { 'childrens-homes': 1, 'supported-accommodation-young-people': 1, 'starter-pack': 1, '': 1 };

  function apply() {
    try {
      var nodes = document.querySelectorAll('[data-svc]');
      for (var i = 0; i < nodes.length; i++) {
        var k = nodes[i].getAttribute('data-svc');
        if (VALUES[k] != null) nodes[i].textContent = VALUES[k];
      }
      var showChildrens = !!CHILDRENS_CONTEXT[from];
      var hideList = document.querySelectorAll('[data-sh-childrens-only]');
      for (var j = 0; j < hideList.length; j++) {
        hideList[j].style.display = showChildrens ? '' : 'none';
      }
      var h1 = document.querySelector('h1[data-svc-h1]');
      if (h1) {
        var mode = h1.getAttribute('data-svc-h1');
        if (mode === 'setup-registration') {
          h1.textContent = 'Your AI ' + w.Noun + ' Setup & Registration Planner';
        } else if (mode === 'finance-hub') {
          h1.textContent = (w.place === 'home') ? 'Your AI Care Home Finance Hub' : 'Your AI Finance Hub';
        }
      }
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', apply);
  } else {
    apply();
  }
})();
