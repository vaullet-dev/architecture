function drawDesign() {
  const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
  const FILL = { gray: '#c4c4c4', green: '#57c957', orange: '#f28c5c', blue: '#7fb2f0', purple: '#a99bf0', yellow: '#f5d04c', teal: '#2fb5b0' };
  const LID = { gray: '#a3a3a3', green: '#45a745', orange: '#c9744c', blue: '#5f93d3', purple: '#8678cf', yellow: '#cfa92b', teal: '#238f8b' };
  const THEMES = { light: { ink: '#1f2328', muted: '#59636e', line: '#818b98' }, dark: { ink: '#f0f6fc', muted: '#9198a1', line: '#656c76' } };
  const ON_FILL = '#1f2328';
  const files = {};

  function picture(name, w, h, label, paint, zoom = 1) {
    for (const [theme, t] of Object.entries(THEMES)) {
      const out = [];
      const text = (x, y, s, size = 16, anchor = 'middle', fill = t.ink, weight = 400) =>
        out.push(`<text x="${x}" y="${Math.round(y * 10) / 10}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${s}</text>`);
      const rows = (cx, cy, list, fill) => list.forEach(([s, size, weight], i) =>
        text(cx, cy - 11 * (list.length - 1) + 22 * i + size * 0.35, s, size, 'middle', fill, weight));
      const words = (bold, [first, ...rest]) => [[first, bold ? 18 : 17, bold ? 600 : 400], ...rest.map(r => [r, 17, 400])];
      const outline = `fill="none" stroke="${t.ink}" stroke-width="2"`;
      const p = {
        text,
        title: (x, y, s) => text(x, y, s, 20, 'start', t.muted),
        section(x, y, w, h, s) {
          p.title(x + 4, y - 10, s);
          out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${t.line}" stroke-width="2"/>`);
        },
        pill(x, y, w, h, s) {
          out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${h / 2}" ${outline}/>`);
          rows(x + w / 2, y + h / 2, words(true, [s]), t.ink);
        },
        action(x, y, w, h, ...s) {
          out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" ${outline}/>`);
          rows(x + w / 2, y + h / 2, words(false, s), t.ink);
        },
        step(x, y, w, h, color, ...s) {
          out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${FILL[color]}"/>`);
          rows(x + w / 2, y + h / 2, words(false, s), ON_FILL);
        },
        box(x, y, w, h, color, ...s) {
          out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${FILL[color]}"/>`);
          rows(x + w / 2, y + h / 2, words(true, s), ON_FILL);
        },
        diamond(x, y, w, h, color, ...s) {
          out.push(`<path d="M${x + w / 2} ${y}L${x + w} ${y + h / 2}L${x + w / 2} ${y + h}L${x} ${y + h / 2}z" fill="${FILL[color]}"/>`);
          rows(x + w / 2, y + h / 2, words(false, s), ON_FILL);
        },
        database(x, y, w, h, color, s) {
          out.push(`<path d="M${x} ${y + 13}V${y + h - 13}a${w / 2} 13 0 0 0 ${w} 0V${y + 13}z" fill="${FILL[color]}"/>`);
          out.push(`<ellipse cx="${x + w / 2}" cy="${y + 13}" rx="${w / 2}" ry="13" fill="${LID[color]}"/>`);
          rows(x + w / 2, y + h / 2 + 6.5, words(false, [s]), ON_FILL);
        },
        server(right, bottom, color, n) {
          const x = right - 26, y = bottom - 12, edge = `stroke="${ON_FILL}" stroke-width="1.5"`;
          out.push(`<path d="M${x} ${y + 6}V${y + 34}a17 6 0 0 0 34 0V${y + 6}z" fill="${FILL[color]}" ${edge}/>`);
          out.push(`<ellipse cx="${x + 17}" cy="${y + 6}" rx="17" ry="6" fill="${LID[color]}" ${edge}/>`);
          text(x + 17, y + 31.5, n, 16, 'middle', ON_FILL, 600);
        },
        key(x, cy, color, s) {
          out.push(`<rect x="${x}" y="${cy - 8}" width="26" height="16" rx="4" ${color ? `fill="${FILL[color]}"` : outline}/>`);
          text(x + 34, cy + 5, s, 16, 'start');
        },
        rule: (x1, y, x2) => out.push(`<path d="M${x1} ${y}H${x2}" stroke="${t.line}" stroke-width="1" stroke-opacity="0.6"/>`),
        arrow(...pts) {
          const end = pts.pop();
          let d = `M${pts[0][0]} ${pts[0][1]}`;
          for (let i = 1; i < pts.length; i++) {
            const [ax, ay] = pts[i - 1], [bx, by] = pts[i], [cx, cy] = pts[i + 1] || end;
            d += `L${bx - 10 * Math.sign(bx - ax)} ${by - 10 * Math.sign(by - ay)}Q${bx} ${by} ${bx + 10 * Math.sign(cx - bx)} ${by + 10 * Math.sign(cy - by)}`;
          }
          out.push(`<path d="${d}L${end[0]} ${end[1]}" ${outline} marker-end="url(#head)"/>`);
        },
        later(...pts) {
          p.arrow(...pts);
          out.push(out.pop().replace(' marker-end', ' stroke-dasharray="7 6" marker-end'));
        },
      };
      paint(p);
      files[`${name}-${theme}.svg`] = [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w * zoom)}" height="${Math.round(h * zoom)}" role="img" aria-label="${label}" font-family="${FONT}">`,
        `<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="${t.ink}" stroke-width="1.8"/></marker></defs>`,
        ...out, '</svg>', ''].join('\n');
    }
  }

  // The whole system, drawn twice: system-design fits on a page, and system-board has more room, for the whiteboard in
  // docs/index.html. A change to the system goes into both.
  const SYSTEM = 'The whole system, from left to right. The user app, a tenant’s own system, the back office, game providers and banks come in through Traefik, the HTTPS entry. Behind it, Keycloak signs in users, staff and our services. The API gateway serves the user app and the tenant’s system: it checks tokens and calls the services in the core. The office backend serves the back office. The adapter translates between the transaction service and the game providers and banks. Our own staff use a command line tool, which calls the tenant manager. It creates each tenant’s realm in Keycloak and its schemas in the core, and every service copies the tenant’s basics. In the core, the user and transaction services call each other and the wallet service, and send news to the message relay. Notifications, Referral, Fidelity and Promo read the news. Notifications asks the user service for the address and language, and sends emails through an email provider. The other three send news too, and start transactions to give promo money or points. The databases are on three PostgreSQL servers: 1 for money, 2 for accounts and 3 for the rest, with backups on Hetzner storage. Everything we run uses Kubernetes, Argo CD, Linkerd, OpenBao, and Grafana with Prometheus, Loki and Tempo.';
  const outlined = (p, x, y, w, name, does) => {
    p.action(x, y, w, 64, '');
    p.text(x + w / 2, y + 27.3, name, 18, 'middle', undefined, 600);
    p.text(x + w / 2, y + 49, does, 17);
  };
  const relay = (p, x, y, w, h) => {
    p.box(x, y, w, h, 'gray', '');
    [['Message', 18, 600], ['relay', 18, 600], ['Kafka', 17, 400], ['later', 17, 400]]
      .forEach(([s, size, weight], i) => p.text(x + w / 2, y + h / 2 - 33 + 22 * i + size * 0.35, s, size, 'middle', ON_FILL, weight));
  };
  const servers = (p, y, w, each, step) => {
    p.section(10, y, w, 150, 'PostgreSQL, three servers. The number on a box shows which one it uses');
    [['1. Money', 'wallets, transactions'], ['2. Accounts', 'users, logins, tenants'], ['3. The rest', 'promos, points, referrals,', 'messages, news, reports']]
      .forEach((list, n) => {
        const x = 30 + step * n;
        p.database(x, y + 20, each, 110, 'gray', '');
        list.forEach((s, i) => p.text(x + each / 2, y + 81.5 - 11 * (list.length - 1) + 22 * i + (i ? 6 : 6.3), s, i ? 17 : 18, 'middle', ON_FILL, i ? 400 : 600));
      });
  };
  const tools = (p, y, w, step) => {
    p.title(14, y - 14, 'Everything we run uses these');
    [['Kubernetes', 'three virtual servers'], ['Argo CD', 'installs all from Git'], ['Linkerd', 'encrypts the calls', 'between services'],
      ['OpenBao', 'passwords and keys'], ['Monitoring', 'Grafana, Prometheus,', 'Loki, Tempo']]
      .forEach((list, i) => p.box(10 + step * i, y, w, 88, 'gray', ...list));
  };
  const legend = (p, y) => {
    [[10, 'blue', 'accounts', 'green', 'wallets'], [240, 'orange', 'transactions', 'yellow', 'rewards'],
      [470, 'purple', 'administration', 'teal', 'talks to the outside'], [700, 'gray', 'shared tools', null, 'outer world']]
      .forEach(([x, c1, s1, c2, s2]) => { p.key(x, y, c1, s1); p.key(x, y + 30, c2, s2); });
    p.arrow([990, y], [1050, y]);
    p.text(1062, y + 5, 'waits for the answer', 16, 'start');
    p.later([990, y + 30], [1050, y + 30]);
    p.text(1062, y + 35, 'news, nobody waits', 16, 'start');
  };

  picture('system-design', 1300, 1426,
    SYSTEM,
    p => {
      // Each group on the left sits in the row of the box that it calls behind Traefik.
      p.title(14, 36, 'Apps and outside systems');
      p.box(10, 58, 186, 64, 'purple', 'Command line tool', 'for our own staff');
      p.box(10, 388, 186, 64, 'teal', 'User app', 'React, for end users');
      outlined(p, 10, 476, 186, 'Tenant’s system', 'uses our API');
      p.box(10, 596, 186, 64, 'purple', 'Back office', 'Angular, for tenants');
      outlined(p, 10, 716, 186, 'Game providers', 'bets and wins');
      outlined(p, 10, 804, 186, 'Banks', 'deposits, payouts');

      p.box(248, 256, 76, 612, 'gray', 'Traefik', 'HTTPS', 'way in');
      for (const y of [420, 508, 628, 748, 836]) p.arrow([196, y], [246, y]);
      for (const y of [300, 464, 628, 792]) p.arrow([324, y], [376, y]);

      p.box(378, 56, 522, 68, 'purple', 'Tenant manager', 'creates tenants, and every service copies their basics');
      p.server(900, 124, 'purple', 2);
      p.arrow([196, 90], [376, 90]);
      p.arrow([481, 124], [481, 254]);
      p.text(493, 194, 'new realm', 16, 'start');
      p.arrow([796, 124], [796, 214]);
      p.text(808, 184, 'new schemas', 16, 'start');

      p.box(378, 256, 206, 88, 'gray', 'Keycloak', 'signs in users, staff', 'and our services');
      p.server(584, 344, 'gray', 2);
      p.box(378, 420, 206, 88, 'teal', 'API gateway', 'Spring Cloud Gateway', 'checks tokens');
      p.box(378, 584, 206, 88, 'purple', 'Office backend', 'roles, staff log,', 'reports, settings');
      p.server(584, 672, 'purple', 3);
      p.box(378, 748, 206, 88, 'teal', 'Adapter', 'translates both ways');
      p.arrow([481, 420], [481, 346]);
      p.arrow([584, 464], [634, 464]);
      p.arrow([584, 628], [634, 628]);
      p.arrow([584, 790], [690, 790]);
      p.arrow([692, 814], [586, 814]);
      p.arrow([481, 836], [481, 908], [103, 908], [103, 870]);
      p.text(292, 930, 'payouts', 16);

      p.section(636, 216, 654, 734, 'The core');
      p.box(692, 256, 208, 88, 'blue', 'User service', 'accounts');
      p.server(900, 344, 'blue', 2);
      p.box(692, 502, 208, 88, 'green', 'Wallet service', 'holds and balances');
      p.server(900, 590, 'green', 1);
      p.box(692, 748, 208, 88, 'orange', 'Transaction service', 'state machine');
      p.server(900, 836, 'orange', 1);
      p.arrow([796, 344], [796, 500]);
      p.text(808, 414, 'open and', 16, 'start');
      p.text(808, 434, 'close wallets', 16, 'start');
      p.arrow([796, 748], [796, 592]);
      p.text(808, 654, 'hold, take,', 16, 'start');
      p.text(808, 674, 'release or', 16, 'start');
      p.text(808, 694, 'add money', 16, 'start');
      p.arrow([692, 312], [664, 312], [664, 766], [690, 766]);
      p.arrow([676, 312], [690, 312]);
      p.arrow([692, 274], [586, 274]);

      relay(p, 948, 293, 96, 543);
      p.server(1044, 836, 'gray', 3);
      p.later([900, 312], [946, 312]);
      p.later([900, 792], [946, 792]);
      p.later([1044, 312], [1102, 312]);
      p.later([1044, 632], [1088, 632]);
      p.later([1090, 652], [1046, 652]);

      p.box(1104, 256, 158, 88, 'teal', 'Notifications', 'app and email');
      p.server(1262, 344, 'teal', 3);
      p.arrow([1104, 274], [902, 274]);
      p.text(1002, 263, 'address, language', 16);
      p.section(1090, 430, 188, 448, 'Rewards');
      [[448, 'Referral', 'pays referrers'], [598, 'Fidelity', 'points and gifts'], [748, 'Promo', 'promo rules']].forEach(([y, name, does]) => {
        p.box(1104, y, 158, 88, 'yellow', name, does);
        p.server(1262, y + 88, 'yellow', 3);
      });
      p.arrow([1184, 878], [1184, 908], [796, 908], [796, 838]);
      p.text(990, 930, 'to give promo money or points, they start a transaction', 16);

      outlined(p, 1094, 58, 178, 'Email provider', 'sends our emails');
      p.arrow([1183, 256], [1183, 124]);

      servers(p, 1014, 990, 300, 325);
      p.box(1080, 1052, 210, 74, 'gray', 'Backups', 'on Hetzner storage');
      p.arrow([1000, 1089], [1078, 1089]);

      tools(p, 1236, 236, 261);
      legend(p, 1372);
    });

  picture('system-board', 2196, 1710,
    SYSTEM,
    p => {
      const above = (x, y, ...list) => list.forEach((s, i) => p.text(x, y - 10 - 20 * (list.length - 1 - i), s));
      const beside = (x, y, ...list) => list.forEach((s, i) => p.text(x + 13, y + 20 * i, s, 16, 'start'));
      // Each group on the left sits in the row of the box that it calls behind Traefik.
      p.title(14, 36, 'Apps and outside systems');
      p.box(10, 65, 190, 64, 'purple', 'Command line tool', 'for our own staff');
      p.box(10, 499, 190, 64, 'teal', 'User app', 'React, for end users');
      outlined(p, 10, 593, 190, 'Tenant’s system', 'uses our API');
      p.box(10, 734, 190, 64, 'purple', 'Back office', 'Angular, for tenants');
      outlined(p, 10, 875, 190, 'Game providers', 'bets and wins');
      outlined(p, 10, 969, 190, 'Banks', 'deposits, payouts');
      p.box(305, 337, 82, 713, 'gray', 'Traefik', 'HTTPS', 'way in');
      for (const y of [531, 625, 766, 907, 1001]) p.arrow([200, y], [303, y]);
      for (const [y, s] of [[405, 'sign-in'], [578, 'requests, with a token'], [766, 'what staff do'], [954, 'bets, wins, deposits']]) {
        p.arrow([387, y], [573, y]);
        above(480, y, s);
      }

      p.box(575, 48, 210, 98, 'purple', 'Tenant manager', 'creates tenants and', 'shares their basics');
      p.server(785, 146, 'purple', 2);
      p.arrow([200, 97], [573, 97]);
      p.arrow([680, 146], [680, 335]);
      beside(680, 246, 'new realm');
      p.arrow([785, 82], [1375, 82], [1375, 284]);
      above(1080, 82, 'new schemas');
      p.box(575, 337, 210, 106, 'gray', 'Keycloak', 'signs in users, staff', 'and our services');
      p.server(785, 443, 'gray', 2);
      p.box(575, 529, 210, 98, 'teal', 'API gateway', 'Spring Cloud Gateway', 'checks tokens');
      p.arrow([680, 529], [680, 445]);
      beside(680, 492, 'keys');
      p.arrow([785, 578], [978, 578]);
      above(882, 578, 'requests, with', 'the user’s ID');
      p.box(575, 717, 210, 98, 'purple', 'Office backend', 'roles, staff log,', 'reports, settings');
      p.server(785, 815, 'purple', 3);
      p.arrow([785, 766], [978, 766]);
      above(882, 766, 'what staff do,', 'with their name');
      p.box(575, 894, 210, 120, 'teal', 'Adapter', 'translates both ways');
      p.arrow([785, 959], [1263, 959]);
      above(882, 959, 'start or change', 'a transaction');
      p.arrow([1265, 989], [787, 989]);
      p.text(882, 1009, 'payouts');
      p.arrow([680, 1014], [680, 1088], [105, 1088], [105, 1035]);
      p.text(392, 1111, 'payouts');

      p.section(980, 286, 1206, 856, 'The core');
      p.box(1265, 337, 220, 106, 'blue', 'User service', 'accounts');
      p.server(1485, 443, 'blue', 2);
      p.box(1265, 623, 220, 98, 'green', 'Wallet service', 'holds and balances');
      p.server(1485, 721, 'green', 1);
      p.box(1265, 894, 220, 120, 'orange', 'Transaction service', 'state machine');
      p.server(1485, 1014, 'orange', 1);
      p.arrow([1265, 358], [787, 358]);
      above(882, 358, 'logins');
      p.arrow([1265, 390], [1022, 390], [1022, 934], [1263, 934]);
      beside(1022, 665, 'account state,', 'payout');
      p.arrow([1265, 910], [1158, 910], [1158, 420], [1263, 420]);
      beside(1158, 665, 'create a', 'new user');
      p.arrow([1375, 443], [1375, 621]);
      beside(1375, 528, 'open and', 'close wallets');
      p.arrow([1375, 894], [1375, 723]);
      beside(1375, 804, 'hold, take, release', 'or add money');

      relay(p, 1688, 384, 98, 630);
      p.server(1786, 1014, 'gray', 3);
      p.later([1485, 409], [1686, 409]);
      ['new user, referrer,', 'sign-in, birthday,', 'account change'].forEach((s, i) => p.text(1590, 433 + 20 * i, s));
      p.later([1485, 954], [1686, 954]);
      above(1587, 954, 'each transition');
      p.box(1958, 337, 176, 106, 'teal', 'Notifications', 'app and email');
      p.server(2134, 443, 'teal', 3);
      p.later([1786, 409], [1956, 409]);
      p.arrow([1958, 358], [1487, 358]);
      above(1737, 358, 'address, language');
      p.section(1936, 510, 220, 528, 'Rewards');
      [[578, 'Referral', 'pays referrers'], [766, 'Fidelity', 'points and gifts'], [954, 'Promo', 'promo rules']].forEach(([y, name, does]) => {
        p.box(1958, y - 42, 176, 84, 'yellow', name, does);
        p.server(2134, y + 42, 'yellow', 3);
        p.later([1786, y - 13], [1956, y - 13]);
        p.later([1958, y + 13], [1788, y + 13]);
      });
      p.arrow([2046, 1038], [2046, 1088], [1375, 1088], [1375, 1016]);
      p.text(1710, 1111, 'to give promo money or points, they start a transaction');
      outlined(p, 1958, 65, 176, 'Email provider', 'sends our emails');
      p.arrow([2046, 337], [2046, 131]);

      servers(p, 1250, 1650, 500, 555);
      p.box(1916, 1281, 270, 88, 'gray', 'Backups', 'on Hetzner storage');
      p.arrow([1660, 1325], [1914, 1325]);
      tools(p, 1514, 404, 443);
      legend(p, 1660);
    });

  picture('features-per-service', 1300, 822,
    'Register: Keycloak creates the login and confirms the email, the user service creates the user, the wallet service opens the wallet. Sign in: Keycloak checks the login, the user service finds or creates the user, the wallet service reads the wallet. Reset password or change login: Keycloak confirms the identity and saves the change. Close account: the user service sets it to closing, the transaction service settles bets and pays out, the wallet service closes the wallet if it is empty, Keycloak disables the login. Top up: the transaction service checks the request, the wallet service adds the money, the transaction service saves the result. Pay: the transaction service checks the request, the wallet service holds the money or refuses, then takes it, and the transaction service saves the result. See balance and history: the wallet service reads the balance, the transaction service lists the transactions.',
    p => {
      const KC = '(Keycloak)';
      const table = [
        [['Register'], ['gray', 'Create login', KC], ['gray', 'Confirm email', KC], ['blue', 'Create user'], ['green', 'Open wallet']],
        [['Sign in'], ['gray', 'Check login', KC], ['blue', 'Find user,', 'or create it'], ['green', 'Read wallet']],
        [['Reset password,', 'change login'], ['gray', 'Confirm identity', KC], ['gray', 'Save change', KC]],
        [['Close account'], ['blue', 'Set to closing'], ['orange', 'Settle bets,', 'pay out'], ['green', 'Close wallet,', 'if empty'], ['gray', 'Disable login', KC]],
        [['Create transaction:', 'top up'], ['orange', 'Check request'], ['green', 'Add money'], ['orange', 'Save result']],
        [['Create transaction:', 'pay'], ['orange', 'Check request'], ['green', 'Hold money,', 'or refuse'], ['green', 'Take money'], ['orange', 'Save result']],
        [['See balance', 'and history'], ['green', 'Read balance'], ['orange', 'List transactions']],
      ];
      p.section(196, 34, 218, 640, 'Actions');
      p.section(462, 34, 836, 640, 'Action paths');
      p.pill(2, 318, 130, 72, 'End user');
      table.forEach(([action, ...path], row) => {
        const y = 58 + 88 * row, mid = y + 32;
        if (mid === 354) p.arrow([132, mid], [218, mid]);
        else p.arrow([132, 354], [164, 354], [164, mid], [218, mid]);
        p.action(220, y, 170, 64, ...action);
        p.arrow([390, mid], [484, mid]);
        path.forEach((step, i) => {
          p.step(486 + 206 * i, y, 170, 64, ...step);
          if (i) p.arrow([450 + 206 * i, mid], [484 + 206 * i, mid]);
        });
      });
      p.title(6, 716, 'Microservices these paths give us');
      p.box(2, 732, 416, 88, 'blue', 'User service', 'Opens and closes accounts');
      p.box(442, 732, 416, 88, 'orange', 'Transaction service', 'Requests and their results');
      p.box(882, 732, 416, 88, 'green', 'Wallet service', 'Wallets, holds and balances');
    });

  picture('tenant-creation', 1300, 260,
    'Our staff ask the tenant manager for a new tenant. It saves the tenant as setting up, creates its realm in Keycloak, and asks the user, transaction and wallet services to prepare their data. Then it saves the basics as version 1, creates API keys in OpenBao, checks the tenant and sets it active. Last, it invites the tenant\'s first super admin by email.',
    p => {
      p.pill(2, 98, 112, 64, 'Our staff');
      p.step(150, 98, 158, 64, 'purple', '1. Save tenant', 'as "setting up"');
      p.step(344, 98, 150, 64, 'gray', '2. Create realm', '(Keycloak)');
      p.step(530, 2, 180, 64, 'blue', '3. Prepare data', '(User service)');
      p.step(530, 98, 180, 64, 'orange', '3. Prepare data', '(Transaction service)');
      p.step(530, 194, 180, 64, 'green', '3. Prepare data', '(Wallet service)');
      p.step(746, 98, 168, 64, 'purple', '4. Save the basics,', 'version 1');
      p.step(950, 98, 158, 64, 'gray', '5. Create API keys', '(OpenBao)');
      p.step(1144, 98, 154, 64, 'purple', '6. Check, then', 'set "active"');
      p.arrow([114, 130], [148, 130]);
      p.arrow([308, 130], [342, 130]);
      p.arrow([494, 130], [528, 130]);
      p.arrow([710, 130], [744, 130]);
      for (const y of [34, 226]) {
        p.arrow([494, 130], [511, 130], [511, y], [528, y]);
        p.arrow([710, y], [727, y], [727, 130], [744, 130]);
      }
      p.arrow([914, 130], [948, 130]);
      p.arrow([1108, 130], [1142, 130]);
      p.step(1144, 194, 154, 64, 'purple', '7. Invite first', 'super admin');
      p.arrow([1221, 162], [1221, 192]);
    });

  picture('wallet-creation', 1300, 206,
    'After registering or signing in through Keycloak, the user app asks for the account and the gateway checks the token. If the account is open, the user service returns it. If not, the user service creates the user, the wallet service opens an empty wallet, and the user service returns the account.',
    p => {
      p.action(2, 10, 120, 64, 'Register');
      p.action(2, 130, 120, 64, 'Sign in');
      p.step(154, 2, 154, 80, 'gray', 'Create login,', 'confirm email', '(Keycloak)');
      p.step(154, 122, 154, 80, 'gray', 'Check login', '(Keycloak)');
      p.step(354, 62, 164, 80, 'teal', 'Ask for', 'my account', '(User app)');
      p.step(548, 62, 142, 80, 'teal', 'Check the token', '(API gateway)');
      p.diamond(722, 37, 166, 130, 'blue', 'Account', 'open?');
      p.step(948, 122, 138, 80, 'blue', 'Create the user');
      p.step(1126, 122, 172, 80, 'green', 'Open an empty', 'wallet');
      p.step(1126, 2, 172, 80, 'blue', 'Return the account');
      p.arrow([122, 42], [152, 42]);
      p.arrow([122, 162], [152, 162]);
      p.arrow([308, 42], [328, 42], [328, 102], [352, 102]);
      p.arrow([308, 162], [328, 162], [328, 102], [352, 102]);
      p.arrow([518, 102], [546, 102]);
      p.arrow([690, 102], [720, 102]);
      p.arrow([888, 102], [916, 102], [916, 42], [1124, 42]);
      p.text(926, 78, 'yes', 16, 'start');
      p.arrow([888, 102], [916, 102], [916, 162], [946, 162]);
      p.text(926, 138, 'no', 16, 'start');
      p.arrow([1086, 162], [1124, 162]);
      p.arrow([1212, 122], [1212, 84]);
    });

  picture('wallet', 1000, 414,
    'A user has one wallet row for each currency and type. The example shows euro cash, dinar cash and a euro promo wallet that is made of two promos with their own end dates.',
    p => {
      p.box(20, 130, 220, 96, 'blue', 'User', 'ID from the', 'user service');
      p.box(380, 2, 240, 96, 'green', 'EUR cash', 'Balance 30, held 10');
      p.box(380, 130, 240, 96, 'green', 'RSD cash', 'Balance 1,000, held 0');
      p.box(380, 258, 240, 96, 'green', 'EUR promo', 'Balance 30, held 0');
      p.box(760, 200, 220, 96, 'green', 'Promo 1', '10 left, ends first');
      p.box(760, 316, 220, 96, 'green', 'Promo 2', '20 left, ends later');
      p.arrow([240, 178], [310, 178], [310, 50], [378, 50]);
      p.arrow([240, 178], [378, 178]);
      p.arrow([240, 178], [310, 178], [310, 306], [378, 306]);
      p.arrow([620, 306], [690, 306], [690, 248], [758, 248]);
      p.arrow([620, 306], [690, 306], [690, 364], [758, 364]);
    });

  picture('user-path', 1300, 772,
    'Seven user paths. Register: Keycloak creates the login and confirms the email, the user service creates the user, the wallet service opens the wallet. Sign in: Keycloak checks the login, the user service finds or creates the user, the wallet service reads the wallet. Add details: the user service saves the name and birth date. Reset password or change login: Keycloak confirms the identity, then saves the change. Close account: Keycloak asks for a new sign-in, the user service sets the account to closing, the transaction service stops new bets and settles open ones, then pays out the cash and ends promos and points, the wallet service closes the wallet if it is empty, Keycloak disables the login, the user service sets the account to closed. Reopen account, by staff: the user service checks that records still exist, the wallet service reopens the wallet, the transaction service allows new transactions, Keycloak enables the login. Block account, by staff: the user service sets the account to blocked, the transaction service refuses new transactions.',
    p => {
      const x = i => 252 + 260 * i;
      const row = (y, steps) => steps.forEach(([color, ...words], i) => {
        p.step(x(i), y, 220, 64, color, ...words);
        if (i) p.arrow([x(i) - 40, y + 32], [x(i) - 2, y + 32]);
      });
      const path = (y, action, ...steps) => {
        p.action(2, y, 200, 64, ...action);
        p.arrow([202, y + 32], [x(0) - 2, y + 32]);
        row(y, steps);
      };
      path(2, ['Register'], ['gray', '1. Create login,', 'confirm email'], ['blue', '2. Create user'], ['green', '3. Open wallet']);
      path(90, ['Sign in'], ['gray', '1. Check login'], ['blue', '2. Find user,', 'or create it'], ['green', '3. Read wallet']);
      path(178, ['Add details'], ['blue', '1. Save name', 'and birth date']);
      path(266, ['Reset password,', 'change login'], ['gray', '1. Confirm identity'], ['gray', '2. Save change']);
      path(354, ['Close account'], ['gray', '1. Sign in again'], ['blue', '2. Set to closing'], ['orange', '3. Stop new bets,', 'settle open ones'], ['orange', '4. Pay out cash,', 'end promos, points']);
      row(458, [['green', '5. Close wallet,', 'if empty'], ['gray', '6. Disable login'], ['blue', '7. Set to closed']]);
      p.arrow([x(3) + 110, 418], [x(3) + 110, 438], [x(0) + 110, 438], [x(0) + 110, 456]);
      path(546, ['Reopen account', '(by staff)'], ['blue', '1. Check records', 'still exist'], ['green', '2. Reopen wallet'], ['orange', '3. Allow new', 'transactions'], ['gray', '4. Enable login']);
      path(634, ['Block account', '(by staff)'], ['blue', '1. Set to blocked'], ['orange', '2. Refuse new', 'transactions']);
      [['gray', 'Keycloak'], ['blue', 'User service'], ['orange', 'Transaction service'], ['green', 'Wallet service']]
        .forEach(([color, name], i) => p.step(2 + 220 * i, 730, 200, 40, color, name));
    });

  picture('account-states', 1000, 418,
    'An account is open, closing, closed, blocked or deleted. Open goes to closing when the user asks to close, and back if they cancel; closing becomes closed at zero balance; staff can reopen a closed account, block and unblock an open one, or block a closing one, so its payout waits until they unblock it; a closed account is deleted when records expire.',
    p => {
      p.box(20, 80, 220, 96, 'blue', 'Open', 'Normal use');
      p.box(390, 80, 220, 96, 'blue', 'Closing', 'No new bets or deposits');
      p.box(760, 80, 220, 96, 'blue', 'Closed', 'Login disabled');
      p.box(20, 320, 220, 96, 'blue', 'Blocked', 'Can only look');
      p.box(760, 320, 220, 96, 'gray', 'Deleted', 'Only the user ID stays');
      p.arrow([240, 104], [388, 104]);
      p.text(315, 94, 'asks to close');
      p.arrow([390, 152], [242, 152]);
      p.text(315, 174, 'cancels');
      p.arrow([610, 128], [758, 128]);
      p.text(685, 116, 'balance is zero');
      p.arrow([870, 80], [870, 36], [130, 36], [130, 78]);
      p.text(500, 24, 'staff reopen it');
      p.arrow([100, 176], [100, 318]);
      p.text(90, 254, 'staff block', 16, 'end');
      p.arrow([160, 320], [160, 178]);
      p.text(170, 254, 'staff unblock', 16, 'start');
      p.arrow([470, 176], [470, 344], [242, 344]);
      p.text(355, 332, 'staff block, payout waits');
      p.arrow([240, 392], [540, 392], [540, 178]);
      p.text(390, 412, 'staff unblock, closing continues');
      p.arrow([870, 176], [870, 318]);
      p.text(882, 254, 'records expire', 16, 'start');
    });

  function actionPaths(p, legendY, legend, paths) {
    const x = i => 252 + 260 * i;
    paths.forEach(([action, ...steps], row) => {
      const y = 2 + 88 * row;
      p.action(2, y, 200, 64, ...action);
      p.arrow([202, y + 32], [x(0) - 2, y + 32]);
      steps.forEach(([color, ...words], i) => {
        p.step(x(i), y, 220, 64, color, ...words);
        if (i) p.arrow([x(i) - 40, y + 32], [x(i) - 2, y + 32]);
      });
    });
    legend.forEach(([color, name], i) => p.step(2 + 220 * i, legendY, 200, 40, color, name));
  }

  const PROMO_LEGEND = [['orange', 'Transaction service'], ['green', 'Wallet service'], ['yellow', 'Promo']];

  picture('wallet-path', 1300, 756,
    'Eight wallet paths. Deposit: the transaction service saves the request, the wallet service adds the money to cash from the bank, the transaction service sets it to completed. Bet: the transaction service saves the bet, the wallet service holds cash then promo money, the transaction service waits for the result, the wallet service takes it all to the house. Cancelled bet: the transaction service saves the cancel, the wallet service releases each part back. Win: the transaction service links it to its bet, the wallet service adds it, split like the bet, the transaction service sets it to completed. Withdrawal: the transaction service saves the request, the wallet service holds cash only, the transaction service gets approval and pays the bank, the wallet service takes it all to the bank. Reversed deposit: the transaction service links it to its deposit, the wallet service takes it all from cash or refuses, the transaction service sets it to completed or failed. Correction, by staff: the transaction service saves the reason, then asks a second person above a limit, the wallet service adds to cash or takes from it. Promo, later: Promo gives a promo, the transaction service saves it, the wallet service creates the promo wallet if it is missing, then adds the promo and its end date.',
    p => actionPaths(p, 714, PROMO_LEGEND, [
      [['Deposit'], ['orange', '1. Save request'], ['green', '2. Add to cash,', 'from the bank'], ['orange', '3. Set to completed']],
      [['Bet'], ['orange', '1. Save bet'], ['green', '2. Hold cash,', 'then promo'], ['orange', '3. Wait for', 'the result'], ['green', '4. Take it all,', 'to the house']],
      [['Cancelled bet'], ['orange', '1. Save the cancel'], ['green', '2. Release each', 'part back']],
      [['Win'], ['orange', '1. Link it to', 'its bet'], ['green', '2. Add it, split', 'like the bet'], ['orange', '3. Set to completed']],
      [['Withdrawal'], ['orange', '1. Save request'], ['green', '2. Hold cash only'], ['orange', '3. Get approval,', 'pay the bank'], ['green', '4. Take it all,', 'to the bank']],
      [['Reversed', 'deposit'], ['orange', '1. Link it to', 'its deposit'], ['green', '2. Take it all from', 'cash, or refuse'], ['orange', '3. Set to completed', 'or failed']],
      [['Correction', '(by staff)'], ['orange', '1. Save the reason'], ['orange', '2. Ask a second', 'person, above limit'], ['green', '3. Add to cash', 'or take from it']],
      [['Promo', '(later)'], ['yellow', '1. Give a promo'], ['orange', '2. Save it'], ['green', '3. Create wallet,', 'if missing'], ['green', '4. Add the promo', 'and its end date']],
    ]));

  picture('promo-path', 1300, 404,
    'Four promo paths. Something happens, such as a birthday: Promo finds the rules that match and checks their limits, the transaction service starts a transaction, the wallet service adds the money to the promo wallet. A user places a bet: the transaction service saves it, the wallet service takes cash, then promo money, and Promo counts the bet. The user has bet it often enough: Promo checks how much can become cash, the transaction service starts a transaction, the wallet service moves the money to cash. A promo runs out or is cancelled: Promo ends it, the transaction service starts a transaction, the wallet service returns the rest to the tenant.',
    p => actionPaths(p, 362, PROMO_LEGEND, [
      [['Something', 'happens'], ['yellow', '1. Find the rules', 'that match'], ['yellow', '2. Check the limits'], ['orange', '3. Start a', 'transaction'], ['green', '4. Add to the', 'promo wallet']],
      [['User places', 'a bet'], ['orange', '1. Save bet'], ['green', '2. Take cash,', 'then promo money'], ['yellow', '3. Count the bet']],
      [['Bet often', 'enough'], ['yellow', '1. Check how much', 'can become cash'], ['orange', '2. Start a', 'transaction'], ['green', '3. Move it', 'to cash']],
      [['Runs out or', 'is cancelled'], ['yellow', '1. End the promo'], ['orange', '2. Start a', 'transaction'], ['green', '3. Return the rest', 'to the tenant']],
    ]));

  picture('referral-path', 1300, 404,
    'Four referral paths. A user meets the tenant\'s condition: Referral makes a referral link, and we tell the user in the app and by email. A referred user signs up with the link: the user service saves who referred them, and Referral starts counting. The referred user makes a transaction: the transaction service closes it as done, and Referral adds it to the period. The period ends: Referral works out the percentage, the transaction service starts a transaction, and the wallet service adds the money to the referrer\'s promo wallet.',
    p => actionPaths(p, 362, [['blue', 'User service'], ['orange', 'Transaction service'], ['green', 'Wallet service'], ['yellow', 'Referral'], ['teal', 'Notification service']], [
      [['User meets', 'the condition'], ['yellow', '1. Make a', 'referral link'], ['teal', '2. Tell the user', 'in app and email']],
      [['Referred user', 'signs up'], ['blue', '1. Save who', 'referred them'], ['yellow', '2. Start counting']],
      [['Referred user’s', 'transaction'], ['orange', '1. Close it', 'as done'], ['yellow', '2. Add it', 'to the period']],
      [['The period', 'ends'], ['yellow', '1. Work out', 'the percentage'], ['orange', '2. Start a', 'transaction'], ['green', '3. Add it to the', 'promo wallet']],
    ]));

  picture('fidelity-path', 1300, 580,
    'Six fidelity paths. A user makes a transaction: the transaction service closes it as done, and Fidelity adds its points to the period. The period ends: Fidelity adds up the points, the transaction service starts a transaction, and the wallet service adds them to the points wallet. A user wants promo money: Fidelity checks the price, the transaction service starts a transaction, and the wallet service takes the points and adds the promo money. A user wants a gift: Fidelity checks the price, the transaction service starts a transaction, and the wallet service holds the points. Staff send the gift: the transaction service sets it to sent, and the wallet service takes the points. Points expire or are taken back: Fidelity works out how many, the transaction service starts a transaction, and the wallet service takes what is left.',
    p => actionPaths(p, 538, [['orange', 'Transaction service'], ['green', 'Wallet service'], ['yellow', 'Fidelity']], [
      [['User’s', 'transaction'], ['orange', '1. Close it', 'as done'], ['yellow', '2. Add its points', 'to the period']],
      [['The period', 'ends'], ['yellow', '1. Add up', 'the points'], ['orange', '2. Start a', 'transaction'], ['green', '3. Add them to the', 'points wallet']],
      [['User wants', 'promo money'], ['yellow', '1. Check the price'], ['orange', '2. Start a', 'transaction'], ['green', '3. Take points,', 'add promo money']],
      [['User wants', 'a gift'], ['yellow', '1. Check the price'], ['orange', '2. Start a', 'transaction'], ['green', '3. Hold the points']],
      [['Staff send', 'the gift'], ['orange', '1. Set to sent'], ['green', '2. Take the points']],
      [['Points expire or', 'are taken back'], ['yellow', '1. Work out', 'how many'], ['orange', '2. Start a', 'transaction'], ['green', '3. Take what’s left']],
    ]));

  picture('notification-path', 1300, 316,
    'What happens for each message. Money moved or an account changed: the notification service reads the news, checks the tenant’s switch and shows the message in the app, the user service gives the address and the language, and the email goes out right away. An offer: the same, but the user service also says whether the user agreed to offers, and the email goes out in the hours the tenant set. Staff change a text: the notification service checks it, emails a test and saves it as a new version.',
    p => actionPaths(p, 274, [['blue', 'User service'], ['teal', 'Notification service']], [
      [['Money moved,', 'account changed'], ['teal', '1. Read news,', 'check the switch'], ['teal', '2. Show it', 'in the app'], ['blue', '3. Get address', 'and language'], ['teal', '4. Email it', 'right away']],
      [['User gets', 'an offer'], ['teal', '1. Read news,', 'check the switch'], ['teal', '2. Show it', 'in the app'], ['blue', '3. Get address,', 'check agreement'], ['teal', '4. Email it in', 'the set hours']],
      [['Staff change', 'a text'], ['teal', '1. Check', 'the text'], ['teal', '2. Email', 'a test'], ['teal', '3. Save it as', 'a new version']],
    ]));

  picture('money-routes', 1000, 560,
    'Every way money can move between a user\'s two wallets and the tenant\'s side. From the start, cash goes to and from the bank, the house and corrections. Later, with promos, promo money goes to and from the house, corrections and the promo budget, and a promo becomes cash once the user has bet it often enough. Promo money never reaches the bank.',
    p => {
      const cx = i => 116 + 192 * i;
      p.box(20, 2, 960, 84, 'green', 'Cash wallet', 'real money, can be withdrawn');
      p.box(222, 402, 758, 84, 'green', 'Promo wallet', 'can be spent, not withdrawn');
      ['Bank', 'House', 'Corrections', 'Promo budget'].forEach((name, i) => p.box(cx(i) - 86, 206, 172, 76, 'gray', name));
      const label = (x, y, anchor, ...rows) => rows.forEach((s, i) => p.text(x, y - 11 * (rows.length - 1) + 22 * i + 5, s, 16, anchor));
      const down = (i, top, line, ...rows) => { p[line]([cx(i) - 12, top], [cx(i) - 12, top + 116]); label(cx(i) - 24, top + 58, 'end', ...rows); };
      const up = (i, top, line, ...rows) => { p[line]([cx(i) + 12, top + 118], [cx(i) + 12, top + 2]); label(cx(i) + 24, top + 58, 'start', ...rows); };
      down(0, 88, 'arrow', 'withdraw');
      up(0, 86, 'arrow', 'deposit');
      down(1, 88, 'arrow', 'bet,', 'purchase');
      up(1, 86, 'arrow', 'win,', 'prize');
      down(2, 88, 'arrow', 'staff', 'take');
      up(2, 86, 'arrow', 'staff', 'add');
      down(1, 284, 'later', 'win');
      up(1, 282, 'later', 'bet,', 'purchase');
      down(2, 284, 'later', 'staff', 'add');
      up(2, 282, 'later', 'staff', 'take');
      down(3, 284, 'later', 'promo', 'given');
      up(3, 282, 'later', 'promo', 'ended');
      p.later([cx(4), 402], [cx(4), 88]);
      label(cx(4) + 12, 244, 'start', 'bet often', 'enough');
      label(cx(0), 444, 'middle', 'Promo money never', 'reaches the bank');
      p.arrow([222, 532], [282, 532]);
      p.text(294, 537, 'from the start', 16, 'start');
      p.later([462, 532], [522, 532]);
      p.text(534, 537, 'later, with promos', 16, 'start');
    });

  picture('example-workflow', 1000, 414,
    'An example workflow that a tenant could make for a withdrawal. Ana starts it, and the wallet holds the money. If she does not have enough, it is refused. While it is in review, staff send it to the bank, Ana or staff can cancel it, and it expires after 7 days. Cancelling and expiring release the money. Once it is at the bank, the bank decides: the wallet takes the money and it is completed, or releases it and it has failed.',
    p => {
      const x = i => 20 + 266 * i;
      const tag = (cx, cy, w, s) => p.step(cx - w / 2, cy - 15, w, 30, 'green', s);
      [['Created', 'Ana starts it'], ['In review', 'staff decide'], ['Sent to bank', 'the bank decides'], ['Completed', 'closes as done']]
        .forEach((words, i) => { p.box(x(i), 2, 162, 84, 'orange', ...words); if (i) p.arrow([x(i - 1) + 162, 44], [x(i) - 2, 44]); });
      tag(x(1) - 54, 44, 56, 'hold');
      tag(x(3) - 54, 44, 56, 'take');
      [[20, 'Refused', 'not enough money'], [196, 'Cancelled', 'by Ana or staff'], [374, 'Expired', 'after 7 days'], [552, 'Failed', 'the bank said no']]
        .forEach(([left, ...words]) => p.box(left, 232, 162, 84, 'gray', ...words));
      [[101, 'says no', 80], [318, 'release', 80], [416, 'release', 80], [633, 'release', 80]]
        .forEach(([cx, s, w]) => { p.arrow([cx, 86], [cx, 230]); tag(cx, 152, w, s); });
      [['orange', 'Open or done', 150], ['gray', 'Stopped', 110], ['green', 'The wallet', 120]]
        .reduce((left, [color, s, w]) => { p.step(left, 372, w, 40, color, s); return left + w + 16; }, 20);
      p.text(980, 398, 'Only Created is ours. The tenant defines the rest.', 17, 'end');
    });

  picture('first-transaction', 1000, 292,
    'A tenant sends a transaction. If we know the user, the transaction service creates the transaction straight away. If not, the user service creates the user, then the wallet service opens the wallet, and only then the transaction service creates the transaction. The tenant gets one answer, when all of it is done.',
    p => {
      p.action(2, 84, 160, 80, 'Tenant sends', 'a transaction');
      p.diamond(212, 54, 180, 140, 'orange', 'Do we know', 'the user?');
      p.step(470, 84, 150, 80, 'blue', '1. Create', 'the user');
      p.step(660, 84, 150, 80, 'green', '2. Open', 'the wallet');
      p.step(850, 84, 148, 80, 'orange', '3. Create', 'the transaction');
      p.arrow([162, 124], [210, 124]);
      p.arrow([392, 124], [468, 124]);
      p.text(428, 112, 'no');
      p.arrow([620, 124], [658, 124]);
      p.arrow([810, 124], [848, 124]);
      p.arrow([302, 54], [302, 22], [924, 22], [924, 82]);
      p.text(316, 46, 'yes, straight to step 3', 16, 'start');
      p.arrow([924, 164], [924, 222], [82, 222], [82, 166]);
      p.text(503, 212, 'one answer, when all of it is done');
      p.step(2, 252, 150, 38, 'blue', 'User service');
      p.step(166, 252, 150, 38, 'green', 'Wallet service');
      p.step(330, 252, 180, 38, 'orange', 'Transaction service');
    });

  picture('service-calls', 1000, 900,
    'How the services talk. Game providers and banks are in the outer world and talk to the adapter, which sits just outside the core. The adapter translates both ways: it starts or changes transactions in the transaction service, and passes payouts on to the banks. The office backend calls the services for what a tenant’s staff do and for reports, and changes the settings in the tenant manager. The tenant manager prepares new tenants in every service and passes on each tenant’s basics. The user, transaction and wallet services work together, and each call waits for the answer. The transaction service asks the user service to create a new user, the user service tells it each account state and asks for the payout, the user service opens and closes wallets, and the transaction service has the wallet service hold, take, release or add money. The transaction service sends each transition to the message relay, and the user service sends new users with their referrer, sign-ins, birthdays and account changes. Referral, Fidelity and Promo read from the relay and send their own news to it, and nobody waits for them. The notification service reads from the relay and asks the user service for a user’s address and language. To give promo money or points, Promo, Referral and Fidelity start a transaction.',
    p => {
      p.title(544, 20, 'The outer world');
      [[540, 'Game providers', 'bets and wins'], [770, 'Banks', 'deposits and payouts']].forEach(([x, name, does]) => {
        p.action(x, 34, 210, 64, '');
        p.text(x + 105, 61.3, name, 18, 'middle', undefined, 600);
        p.text(x + 105, 83, does, 17);
      });
      p.box(20, 144, 190, 64, 'purple', 'Office backend', 'for the tenant’s staff');
      p.box(290, 144, 170, 64, 'purple', 'Tenant manager', 'creates tenants');
      p.box(540, 144, 440, 64, 'teal', 'Adapter', 'translates both ways');
      p.arrow([210, 176], [288, 176]);
      p.text(250, 166, 'settings');
      p.arrow([460, 176], [538, 176]);
      p.text(500, 166, 'basics');
      p.arrow([645, 98], [645, 142]);
      p.arrow([861, 98], [861, 142]);
      p.arrow([889, 144], [889, 100]);
      p.section(4, 274, 992, 552, 'The core');
      p.arrow([115, 208], [115, 272]);
      p.text(127, 242, 'what staff do, reports', 16, 'start');
      p.arrow([375, 208], [375, 272]);
      p.text(387, 242, 'new tenants, their basics', 16, 'start');
      p.arrow([880, 208], [880, 370]);
      p.text(868, 242, 'start or change a transaction', 16, 'end');
      p.arrow([915, 372], [915, 210]);
      p.text(927, 242, 'payouts', 16, 'start');
      p.box(20, 372, 190, 84, 'blue', 'User service', 'accounts');
      p.box(405, 372, 190, 84, 'green', 'Wallet service', 'holds and balances');
      p.box(780, 372, 200, 84, 'orange', 'Transaction service', 'state machine');
      p.arrow([70, 372], [70, 302], [850, 302], [850, 370]);
      p.text(500, 324, 'account state, payout');
      p.arrow([815, 372], [815, 336], [105, 336], [105, 370]);
      p.text(500, 358, 'create a new user');
      p.arrow([210, 414], [403, 414]);
      p.text(307, 404, 'open and close wallets');
      p.arrow([780, 414], [597, 414]);
      p.text(688, 404, 'hold, take, release');
      p.text(688, 436, 'or add money');
      p.box(240, 564, 530, 72, 'gray', 'Message relay', 'one list for each tenant, Kafka later');
      p.later([150, 456], [150, 582], [238, 582]);
      ['new user, referrer,', 'sign-in, birthday,', 'account change'].forEach((row, i) => p.text(162, 498 + i * 20, row, 16, 'start'));
      p.later([820, 456], [820, 582], [772, 582]);
      p.text(808, 510, 'each transition', 16, 'end');
      p.later([240, 618], [180, 618], [180, 714]);
      p.box(20, 716, 190, 64, 'teal', 'Notifications', 'app and email');
      p.arrow([50, 716], [50, 458]);
      p.text(62, 642, 'address,', 16, 'start');
      p.text(62, 662, 'language', 16, 'start');
      [['Referral', 'pays referrers'], ['Fidelity', 'points and gifts'], ['Promo', 'promo rules']].forEach(([n, does], i) => {
        p.box(240 + i * 185, 716, 160, 64, 'yellow', n, does);
        p.later([306 + i * 185, 636], [306 + i * 185, 714]);
        p.later([334 + i * 185, 716], [334 + i * 185, 638]);
      });
      p.arrow([770, 748], [930, 748], [930, 458]);
      p.arrow([320, 780], [320, 802], [930, 802], [930, 458]);
      p.arrow([505, 780], [505, 802], [930, 802], [930, 458]);
      ['to give points or', 'promo money, all', 'three start', 'a transaction'].forEach((row, i) => p.text(790, 630 + i * 21, row, 16, 'start'));
      [[20, 'blue', 'accounts', 'orange', 'transactions'], [180, 'green', 'wallets', 'yellow', 'rewards'],
        [310, 'purple', 'administration', 'teal', 'talks to the outside'], [520, 'gray', 'shared tools', null, 'outer world']]
        .forEach(([x, c1, s1, c2, s2]) => { p.key(x, 852, c1, s1); p.key(x, 882, c2, s2); });
      p.arrow([690, 852], [750, 852]);
      p.text(762, 857, 'waits for the answer', 16, 'start');
      p.later([690, 882], [750, 882]);
      p.text(762, 887, 'news, nobody waits', 16, 'start');
    });

  picture('service-checks', 1000, 342,
    'A call between two services passes three checks. The transaction service calls the wallet service: the network rules check whether it may call there, Linkerd proves who is calling, and the Keycloak token says whether it may do this. Below, who signs in where: services and our own staff in our own realm, and users and the tenant’s staff in one realm for each tenant.',
    p => {
      p.title(4, 24, 'One call, checked three times');
      [[2, 190, 'orange', 'Transaction service'], [218, 176, 'gray', '1. Network rules', 'may it call here?'], [420, 176, 'gray', '2. Linkerd', 'who is calling?'],
        [622, 176, 'gray', '3. Keycloak token', 'may it do this?'], [824, 174, 'green', 'Wallet service']]
        .forEach(([x, w, color, ...words], i) => {
          p.box(x, 40, w, 76, color, ...words);
          if (i) p.arrow([x - 26, 78], [x - 2, 78]);
        });
      p.title(4, 170, 'Who signs in where');
      p.section(2, 220, 488, 120, 'Our own realm');
      p.box(18, 242, 220, 76, 'gray', 'Services');
      p.action(254, 242, 220, 76, 'Our own staff');
      p.section(510, 220, 488, 120, 'One realm for each tenant');
      p.action(526, 242, 220, 76, 'Users');
      p.action(762, 242, 220, 76, 'The tenant’s staff');
    });

  picture('message-relay', 1000, 392,
    'The transaction service sends each transition to the message relay, and the user service sends each new user, sign-in, birthday and account change. Promo, Fidelity and Referral send news too, for example when something ends soon or a user can invite friends. The relay keeps one list of news for each tenant. Each piece of news carries a number for its user, such as Ana 1 and Ana 2. Promo, Fidelity, Referral and the notification service each ask the relay what is new, and remember the last number they handled for each user.',
    p => {
      p.box(2, 46, 190, 76, 'orange', 'Transaction service');
      p.box(2, 152, 190, 76, 'blue', 'User service');
      p.box(2, 258, 190, 76, 'yellow', '');
      p.text(97, 291, 'Promo, Fidelity,', 18, 'middle', '#1f2328', 600);
      p.text(97, 313, 'Referral', 18, 'middle', '#1f2328', 600);
      for (const y of [84, 190, 296]) p.later([192, y], [334, y]);
      p.text(263, 72, 'transitions');
      ['new users,', 'sign-ins,'].forEach((row, i) => p.text(263, 158 + i * 20, row));
      ['birthdays,', 'account changes'].forEach((row, i) => p.text(263, 210 + i * 20, row));
      p.text(263, 284, 'ends soon,');
      p.text(263, 316, 'invitations');
      p.section(336, 34, 400, 312, 'Message relay');
      [['One tenant’s list', [['blue', 'Ana 1'], ['orange', 'Ana 1'], ['orange', 'Marko 8'], ['orange', 'Ana 2']]],
        ['Another tenant’s list', [['orange', 'Iva 3'], ['blue', 'Luka 1'], ['orange', 'Iva 4'], ['yellow', 'Iva 1']]]].forEach(([name, news], r) => {
        p.text(352, 105 + 127 * r, name, 16, 'start');
        news.forEach(([color, s], i) => p.step(352 + 94 * i, 117 + 127 * r, 86, 44, color, s));
      });
      ['Promo', 'Fidelity', 'Referral', 'Notifications'].forEach((n, i) => {
        const y = [34, 117, 199, 282][i];
        p.box(850, y, 148, 64, n === 'Notifications' ? 'teal' : 'yellow', n);
        p.arrow([850, y + 32], [738, y + 32]);
      });
      p.text(794, 54, 'what’s new?');
      p.text(500, 382, 'Each of the four remembers the last number it handled for each user.');
    });

  picture('office', 1000, 674,
    'One back office, and the pages each role opens. Support and the fraud reviewer open users and transactions. Finance opens users, transactions, fidelity and reports. The config admin opens workflows, settings, promo, fidelity, referral, messages and reports. The super admin opens staff and users. All of them go through one office backend, which answers 401 to someone who is not signed in and 403 to someone whose role does not allow the action. It calls the user, transaction, wallet, Promo, Fidelity, Referral and notification services and the tenant manager, and each of them keeps its own settings and rules.',
    p => {
      const colors = { Users: 'blue', Transactions: 'orange', Workflows: 'orange', Settings: 'purple', Promo: 'yellow', Fidelity: 'yellow', Referral: 'yellow', Reports: 'gray', Messages: 'teal', Staff: 'blue' };
      p.title(4, 24, 'One back office, and the pages each role opens');
      [['Support', ['Users', 'Transactions']], ['Fraud reviewer', ['Users', 'Transactions']], ['Finance', ['Users', 'Transactions', 'Fidelity', 'Reports']],
        ['Config admin', ['Workflows', 'Settings', 'Promo', 'Fidelity', 'Referral', 'Messages', 'Reports']], ['Super admin', ['Staff', 'Users']]].forEach(([who, menu], w) => {
        const x = 2 + w * 201.5;
        p.action(x, 40, 190, 354, '');
        p.text(x + 95, 68, who, 18, 'middle', undefined, 600);
        menu.forEach((name, i) => p.step(x + 12, 82 + i * 42, 166, 36, colors[name], name));
        p.arrow([x + 95, 394], [x + 95, 442]);
      });
      p.box(2, 444, 996, 74, 'purple', 'One office backend', 'not signed in: 401, your role does not allow it: 403');
      [['blue', 'User'], ['orange', 'Transaction'], ['green', 'Wallet'], ['purple', 'Tenant', 'manager'], ['yellow', 'Promo'], ['yellow', 'Fidelity'], ['yellow', 'Referral'], ['teal', 'Notification']].forEach(([color, ...name], i) => {
        p.arrow([59 + i * 126, 518], [59 + i * 126, 566]);
        p.step(2 + i * 126, 568, 114, 58, color, ...name);
      });
      p.text(500, 662, 'Each service keeps its own settings and rules.');
    });

  picture('reports', 1000, 340,
    'Staff open a report in the back office. The office backend uses the answers it has cached and asks the services for the rest. Each service calculates its own part: the transaction service each type and status, the wallet service what users hold, the user service new users, Promo the cost of each rule, Fidelity the points owed, and Referral the numbers for each referrer. The office backend keeps finished days for good and today for a minute.',
    p => {
      p.box(2, 142, 150, 76, 'gray', 'Reports page');
      p.arrow([152, 180], [284, 180]);
      p.text(217, 168, 'opens a report');
      p.box(286, 142, 176, 76, 'purple', 'Office backend');
      p.arrow([374, 218], [374, 246]);
      p.database(286, 248, 176, 88, 'purple', 'Cached answers');
      p.text(274, 288, 'finished days for good,', 16, 'end');
      p.text(274, 310, 'today for a minute', 16, 'end');
      p.arrow([462, 180], [652, 180]);
      p.text(556, 168, 'asks for what’s missing');
      p.section(654, 34, 344, 292, 'Each service calculates its part');
      [['Transaction', 'orange', 'each type and status'], ['Wallet', 'green', 'what users hold'], ['User', 'blue', 'new users'], ['Promo', 'yellow', 'cost of each rule'], ['Fidelity', 'yellow', 'points owed'], ['Referral', 'yellow', 'each referrer’s users']].forEach(([n, c, what], i) => {
        p.step(668, 47 + 46 * i, 126, 38, c, n);
        p.text(810, 72 + 46 * i, what, 16, 'start');
      });
    });

  return files;
}
if (typeof module !== 'undefined') module.exports = drawDesign;
