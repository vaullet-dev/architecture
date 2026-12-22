function drawDesign() {
  const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
  const FILL = { gray: '#c4c4c4', green: '#57c957', orange: '#f28c5c', blue: '#7fb2f0', purple: '#a99bf0' };
  const LID = { green: '#45a745', orange: '#c9744c', blue: '#5f93d3', purple: '#8678cf' };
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
      };
      paint(p);
      files[`${name}-${theme}.svg`] = [
        `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${Math.round(w * zoom)}" height="${Math.round(h * zoom)}" role="img" aria-label="${label}" font-family="${FONT}">`,
        `<defs><marker id="head" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M1 1L9 5L1 9" fill="none" stroke="${t.ink}" stroke-width="1.8"/></marker></defs>`,
        ...out, '</svg>', ''].join('\n');
    }
  }

  picture('system-design', 1300, 528,
    'The end user opens the web app. The web app signs in through Keycloak, gets a token and sends it with each request to the API gateway, which gets public keys from Keycloak. The gateway calls the user service to open or close an account, the ledger service to read a wallet, and the transaction service to top up, pay or list. The user service asks the ledger to open or close the wallet. The transaction service asks the ledger to hold, take or add money. The tenant manager creates tenants. Each service has its own database.',
    p => {
      p.section(262, 34, 1036, 492, 'Vaullet');
      p.pill(2, 244, 130, 72, 'End user');
      p.box(286, 232, 160, 96, 'gray', 'Web app', 'Holds the token');
      p.box(586, 58, 170, 96, 'gray', 'Keycloak (IAM)', 'Logins, roles,', 'tokens');
      p.box(586, 232, 170, 96, 'gray', 'API gateway', 'Checks the token,', 'picks the service');
      p.box(906, 58, 204, 96, 'blue', 'User service', 'Opens and closes', 'accounts');
      p.box(906, 232, 204, 96, 'green', 'Ledger service', 'Owners, wallets,', 'holds, balances');
      p.box(906, 406, 204, 96, 'orange', 'Transaction service', 'Requests and results');
      p.box(586, 406, 170, 96, 'purple', 'Tenant manager', 'Creates tenants');
      p.database(316, 406, 130, 96, 'purple', 'Tenants');
      p.arrow([586, 454], [448, 454]);
      p.database(1146, 58, 130, 96, 'blue', 'Users');
      p.database(1146, 232, 130, 96, 'green', 'Ledger');
      p.database(1146, 406, 130, 96, 'orange', 'Transactions');
      p.arrow([132, 280], [284, 280]);
      p.text(196, 268, 'opens the app');
      p.arrow([366, 232], [366, 106], [584, 106]);
      p.text(478, 94, 'signs in, gets a token');
      p.arrow([446, 280], [584, 280]);
      p.text(515, 268, 'request + token');
      p.arrow([671, 232], [671, 156]);
      p.text(660, 200, 'gets public keys', 16, 'end');
      p.arrow([756, 280], [904, 280]);
      p.text(853, 268, 'read wallet');
      p.arrow([756, 280], [800, 280], [800, 106], [904, 106]);
      p.text(811, 188, 'open, close', 16, 'start');
      p.text(811, 208, 'account', 16, 'start');
      p.arrow([756, 280], [800, 280], [800, 454], [904, 454]);
      p.text(811, 362, 'top up,', 16, 'start');
      p.text(811, 382, 'pay, list', 16, 'start');
      p.arrow([1008, 154], [1008, 230]);
      p.text(1019, 198, 'open, close wallet', 16, 'start');
      p.arrow([1008, 406], [1008, 330]);
      p.text(1019, 373, 'hold, take or add money', 16, 'start');
      for (const y of [106, 280, 454]) p.arrow([1110, y], [1144, y]);
    });

  picture('features-per-service', 1300, 822,
    'Register: Keycloak creates the login and confirms the email, the user service creates the user, the ledger opens the wallet. Sign in: Keycloak checks the login, the user service finds or creates the user, the ledger reads the wallet. Reset password or change details: Keycloak confirms the identity and saves the change. Close account: the user service checks the request, the ledger closes the wallet if it is empty, Keycloak deletes the login. Top up: the transaction service checks the request, the ledger adds the money, the transaction service saves the result. Pay: the transaction service checks the request, the ledger holds the money or refuses, then takes it, and the transaction service saves the result. See balance and history: the ledger reads the balance, the transaction service lists the transactions.',
    p => {
      const KC = '(Keycloak)';
      const table = [
        [['Register'], ['gray', 'Create login', KC], ['gray', 'Confirm email', KC], ['blue', 'Create user'], ['green', 'Open wallet']],
        [['Sign in'], ['gray', 'Check login', KC], ['blue', 'Find user,', 'or create it'], ['green', 'Read wallet']],
        [['Reset password,', 'change details'], ['gray', 'Confirm identity', KC], ['gray', 'Save change', KC]],
        [['Close account'], ['blue', 'Check request'], ['green', 'Close wallet,', 'if empty'], ['gray', 'Delete login', KC]],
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
      p.box(882, 732, 416, 88, 'green', 'Ledger service', 'Owners, wallets, holds and balances');
    });

  picture('tenant-creation', 1300, 244,
    'Our staff ask the tenant manager for a new tenant. It saves the tenant as setting up, creates its realm in Keycloak, and asks the user, transaction and ledger services to prepare their data. Then it saves the rules and workflow as version 1, creates API keys in OpenBao, checks the tenant and sets it active.',
    p => {
      p.pill(2, 90, 112, 64, 'Our staff');
      p.step(150, 90, 158, 64, 'purple', '1. Save tenant', 'as "setting up"');
      p.step(344, 90, 150, 64, 'gray', '2. Create realm', '(Keycloak)');
      p.step(530, 2, 180, 64, 'blue', '3. Prepare data', '(User service)');
      p.step(530, 90, 180, 64, 'orange', '3. Prepare data', '(Transaction service)');
      p.step(530, 178, 180, 64, 'green', '3. Prepare data', '(Ledger service)');
      p.step(746, 90, 168, 64, 'purple', '4. Save rules and', 'workflow, version 1');
      p.step(950, 90, 158, 64, 'gray', '5. Create API keys', '(OpenBao)');
      p.step(1144, 90, 154, 64, 'purple', '6. Check, then', 'set "active"');
      p.arrow([114, 122], [148, 122]);
      p.arrow([308, 122], [342, 122]);
      p.arrow([494, 122], [528, 122]);
      p.arrow([710, 122], [744, 122]);
      for (const y of [34, 210]) {
        p.arrow([494, 122], [511, 122], [511, y], [528, y]);
        p.arrow([710, y], [727, y], [727, 122], [744, 122]);
      }
      p.arrow([914, 122], [948, 122]);
      p.arrow([1108, 122], [1142, 122]);
    });

  picture('wallet-creation', 1300, 206,
    'After registering or signing in through Keycloak, the web app asks for the account and the gateway checks the token. If the account is open, the user service returns it. If not, the user service creates the user, the ledger opens an empty wallet, and the user service returns the account.',
    p => {
      p.action(2, 10, 120, 64, 'Register');
      p.action(2, 130, 120, 64, 'Sign in');
      p.step(154, 2, 154, 80, 'gray', 'Create login,', 'confirm email', '(Keycloak)');
      p.step(154, 122, 154, 80, 'gray', 'Check login', '(Keycloak)');
      p.step(354, 62, 164, 80, 'gray', 'Ask for', 'my account', '(Web app)');
      p.step(548, 62, 142, 80, 'gray', 'Check the token', '(API gateway)');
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

  picture('wallet', 718, 244,
    'An owner has our own ID, linked to the Keycloak user ID. The owner has a wallet with one currency that is open, frozen or closed. The wallet holds cash that is ready to spend, held money kept for a payment, and later a bonus.',
    p => {
      p.box(2, 74, 210, 96, 'green', 'Owner', 'Our own ID, linked to', 'the Keycloak user ID');
      p.box(264, 74, 200, 96, 'green', 'Wallet', 'One currency. Open,', 'frozen or closed');
      p.box(516, 2, 200, 64, 'green', 'Cash', 'Ready to spend');
      p.box(516, 90, 200, 64, 'green', 'Held', 'Kept for a payment');
      p.box(516, 178, 200, 64, 'gray', 'Bonus', 'Later');
      p.arrow([212, 122], [262, 122]);
      p.arrow([464, 122], [490, 122], [490, 34], [514, 34]);
      p.arrow([464, 122], [514, 122]);
      p.arrow([464, 122], [490, 122], [490, 210], [514, 210]);
    }, 0.75);

  picture('user-path', 1300, 372,
    'Register: first Keycloak creates the login and confirms the email, then the user service creates the user, then the ledger opens the wallet. Sign in: first Keycloak checks the login, then the user service finds or creates the user, then the ledger reads the wallet. Reset password or change details: Keycloak confirms the identity and saves the change. Close account: first the user service checks the request, then the ledger closes the wallet if it is empty, then Keycloak deletes the login.',
    p => {
      const lanes = [['The user', 2, 64], ['Keycloak', 98, 76], ['User service', 196, 76], ['Ledger service', 294, 76]];
      for (const [name, y, h] of lanes) p.text(2, y + h / 2 + 6.5, name, 18, 'start', undefined, 600);
      for (const y of [82, 185, 283]) p.rule(2, y, 1298);
      const at = { action: 2, gray: 98, blue: 196, green: 294 };
      const columns = [
        [['Register'], ['gray', '1. Create login,', 'confirm email'], ['blue', '2. Create user'], ['green', '3. Open wallet']],
        [['Sign in'], ['gray', '1. Check login'], ['blue', '2. Find user,', 'or create it'], ['green', '3. Read wallet']],
        [['Reset password,', 'change details'], ['gray', '1. Confirm identity,', 'save change']],
        [['Close account'], ['blue', '1. Check request'], ['green', '2. Close wallet,', 'if empty'], ['gray', '3. Delete login']],
      ];
      columns.forEach(([action, ...steps], i) => {
        const x = 186 + 284 * i;
        p.action(x, at.action, 260, 64, ...action);
        for (const [color, ...words] of steps) p.step(x, at[color], 260, 76, color, ...words);
      });
    });

  return files;
}
if (typeof module !== 'undefined') module.exports = drawDesign;
