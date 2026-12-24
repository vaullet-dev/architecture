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

  picture('system-design', 1300, 528,
    'The end user opens the web app. The web app signs in through Keycloak, gets a token and sends it with each request to the API gateway, which gets public keys from Keycloak. The gateway calls the user service to open or close an account, the wallet service to read a wallet, and the transaction service to top up, pay or list. The user service asks the wallet service to open or close the wallet. It also tells the transaction service each account\'s state and asks it for the payout when an account closes. The transaction service asks the wallet service to hold, take or add money. The tenant manager creates tenants. Each service has its own database.',
    p => {
      p.section(262, 34, 1036, 492, 'Vaullet');
      p.pill(2, 244, 130, 72, 'End user');
      p.box(286, 232, 160, 96, 'gray', 'Web app', 'Holds the token');
      p.box(586, 58, 170, 96, 'gray', 'Keycloak (IAM)', 'Logins, roles,', 'tokens');
      p.box(586, 232, 170, 96, 'gray', 'API gateway', 'Checks the token,', 'picks the service');
      p.box(906, 58, 204, 96, 'blue', 'User service', 'Opens and closes', 'accounts');
      p.box(906, 232, 204, 96, 'green', 'Wallet service', 'Wallets, holds,', 'balances');
      p.box(906, 406, 204, 96, 'orange', 'Transaction service', 'Requests and results');
      p.box(586, 406, 170, 96, 'purple', 'Tenant manager', 'Creates tenants');
      p.database(316, 406, 130, 96, 'purple', 'Tenants');
      p.arrow([586, 454], [448, 454]);
      p.database(1146, 58, 130, 96, 'blue', 'Users');
      p.database(1146, 232, 130, 96, 'green', 'Wallets');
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
      p.text(1019, 188, 'open, close', 16, 'start');
      p.text(1019, 208, 'wallet', 16, 'start');
      p.arrow([1008, 406], [1008, 330]);
      p.text(1019, 363, 'hold, take or', 16, 'start');
      p.text(1019, 383, 'add money', 16, 'start');
      p.arrow([1110, 134], [1132, 134], [1132, 430], [1112, 430]);
      p.text(1142, 188, 'account state,', 16, 'start');
      p.text(1142, 208, 'payout', 16, 'start');
      for (const y of [106, 280, 454]) p.arrow([1110, y], [1144, y]);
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

  picture('tenant-creation', 1300, 244,
    'Our staff ask the tenant manager for a new tenant. It saves the tenant as setting up, creates its realm in Keycloak, and asks the user, transaction and wallet services to prepare their data. Then it saves the rules and workflow as version 1, creates API keys in OpenBao, checks the tenant and sets it active.',
    p => {
      p.pill(2, 90, 112, 64, 'Our staff');
      p.step(150, 90, 158, 64, 'purple', '1. Save tenant', 'as "setting up"');
      p.step(344, 90, 150, 64, 'gray', '2. Create realm', '(Keycloak)');
      p.step(530, 2, 180, 64, 'blue', '3. Prepare data', '(User service)');
      p.step(530, 90, 180, 64, 'orange', '3. Prepare data', '(Transaction service)');
      p.step(530, 178, 180, 64, 'green', '3. Prepare data', '(Wallet service)');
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
    'After registering or signing in through Keycloak, the web app asks for the account and the gateway checks the token. If the account is open, the user service returns it. If not, the user service creates the user, the wallet service opens an empty wallet, and the user service returns the account.',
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

  picture('wallet', 1000, 414,
    'A user has one wallet row for each currency and type. The example shows euro cash, dinar cash and a euro bonus wallet that is made of two bonuses with their own end dates.',
    p => {
      p.box(20, 130, 220, 96, 'blue', 'User', 'ID from the', 'user service');
      p.box(380, 2, 240, 96, 'green', 'EUR cash', 'Balance 30, held 10');
      p.box(380, 130, 240, 96, 'green', 'RSD cash', 'Balance 1,000, held 0');
      p.box(380, 258, 240, 96, 'green', 'EUR bonus', 'Balance 30, held 0');
      p.box(760, 200, 220, 96, 'green', 'Bonus 1', '10 left, ends first');
      p.box(760, 316, 220, 96, 'green', 'Bonus 2', '20 left, ends later');
      p.arrow([240, 178], [310, 178], [310, 50], [378, 50]);
      p.arrow([240, 178], [378, 178]);
      p.arrow([240, 178], [310, 178], [310, 306], [378, 306]);
      p.arrow([620, 306], [690, 306], [690, 248], [758, 248]);
      p.arrow([620, 306], [690, 306], [690, 364], [758, 364]);
    });

  picture('user-path', 1300, 772,
    'Seven user paths. Register: Keycloak creates the login and confirms the email, the user service creates the user, the wallet service opens the wallet. Sign in: Keycloak checks the login, the user service finds or creates the user, the wallet service reads the wallet. Add details: the user service saves the name and birth date. Reset password or change login: Keycloak confirms the identity, then saves the change. Close account: Keycloak asks for a new sign-in, the user service sets the account to closing, the transaction service stops new bets and settles open ones, then pays the money out, the wallet service closes the wallet if it is empty, Keycloak disables the login, the user service sets the account to closed. Reopen account, by staff: the user service checks that records still exist, the wallet service reopens the wallet, the transaction service allows new transactions, Keycloak enables the login. Block account, by staff: the user service sets the account to blocked, the transaction service refuses new transactions.',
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
      path(354, ['Close account'], ['gray', '1. Sign in again'], ['blue', '2. Set to closing'], ['orange', '3. Stop new bets,', 'settle open ones'], ['orange', '4. Pay the', 'money out']);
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

  picture('wallet-path', 1300, 756,
    'Eight wallet paths. Deposit: the transaction service saves the request, the wallet service adds the money to cash from the bank, the transaction service sets it to completed. Bet: the transaction service saves the bet, the wallet service holds cash then bonus, the transaction service waits for the result, the wallet service takes it all to the house. Cancelled bet: the transaction service saves the cancel, the wallet service releases each part back. Win: the transaction service links it to its bet, the wallet service adds it, split like the bet, the transaction service sets it to completed. Withdrawal: the transaction service saves the request, the wallet service holds cash only, the transaction service gets approval and pays the bank, the wallet service takes it all to the bank. Reversed deposit: the transaction service links it to its deposit, the wallet service takes it all from cash or refuses, the transaction service sets it to completed or failed. Correction, by staff: the transaction service saves the reason, then asks a second person above a limit, the wallet service adds to cash or takes from it. Bonus, later: Promo grants the bonus, the wallet service creates the bonus wallet if it is missing, then adds the bonus and its end date.',
    p => {
      const x = i => 252 + 260 * i;
      const path = (y, action, ...steps) => {
        p.action(2, y, 200, 64, ...action);
        p.arrow([202, y + 32], [x(0) - 2, y + 32]);
        steps.forEach(([color, ...words], i) => {
          p.step(x(i), y, 220, 64, color, ...words);
          if (i) p.arrow([x(i) - 40, y + 32], [x(i) - 2, y + 32]);
        });
      };
      path(2, ['Deposit'], ['orange', '1. Save request'], ['green', '2. Add to cash,', 'from the bank'], ['orange', '3. Set to completed']);
      path(90, ['Bet'], ['orange', '1. Save bet'], ['green', '2. Hold cash,', 'then bonus'], ['orange', '3. Wait for', 'the result'], ['green', '4. Take it all,', 'to the house']);
      path(178, ['Cancelled bet'], ['orange', '1. Save the cancel'], ['green', '2. Release each', 'part back']);
      path(266, ['Win'], ['orange', '1. Link it to', 'its bet'], ['green', '2. Add it, split', 'like the bet'], ['orange', '3. Set to completed']);
      path(354, ['Withdrawal'], ['orange', '1. Save request'], ['green', '2. Hold cash only'], ['orange', '3. Get approval,', 'pay the bank'], ['green', '4. Take it all,', 'to the bank']);
      path(442, ['Reversed', 'deposit'], ['orange', '1. Link it to', 'its deposit'], ['green', '2. Take it all from', 'cash, or refuse'], ['orange', '3. Set to completed', 'or failed']);
      path(530, ['Correction', '(by staff)'], ['orange', '1. Save the reason'], ['orange', '2. Ask a second', 'person, above limit'], ['green', '3. Add to cash', 'or take from it']);
      path(618, ['Bonus', '(later)'], ['gray', '1. Grant bonus'], ['green', '2. Create wallet,', 'if missing'], ['green', '3. Add the bonus', 'and its end date']);
      [['orange', 'Transaction service'], ['green', 'Wallet service'], ['gray', 'Promo']]
        .forEach(([color, name], i) => p.step(2 + 220 * i, 714, 200, 40, color, name));
    });

  picture('money-routes', 1000, 560,
    'Every way money can move between a user\'s two wallets and the tenant\'s side. From the start, cash goes to and from the bank, the house and corrections. Later, with bonuses, bonus money goes to and from the house, corrections and the bonus budget, the budget can pay a reward in cash, and a bonus becomes cash when its target is met. Bonus money never reaches the bank.',
    p => {
      const cx = i => 116 + 192 * i;
      p.box(20, 2, 960, 84, 'green', 'Cash wallet', 'real money, can be withdrawn');
      p.box(222, 402, 758, 84, 'green', 'Bonus wallet', 'can be played, not withdrawn');
      ['Bank', 'House', 'Corrections', 'Bonus budget'].forEach((name, i) => p.box(cx(i) - 86, 206, 172, 76, 'gray', name));
      const label = (x, y, anchor, ...rows) => rows.forEach((s, i) => p.text(x, y - 11 * (rows.length - 1) + 22 * i + 5, s, 16, anchor));
      const down = (i, top, line, ...rows) => { p[line]([cx(i) - 12, top], [cx(i) - 12, top + 116]); label(cx(i) - 24, top + 58, 'end', ...rows); };
      const up = (i, top, line, ...rows) => { p[line]([cx(i) + 12, top + 118], [cx(i) + 12, top + 2]); label(cx(i) + 24, top + 58, 'start', ...rows); };
      down(0, 88, 'arrow', 'withdraw');
      up(0, 86, 'arrow', 'deposit');
      down(1, 88, 'arrow', 'bet,', 'purchase');
      up(1, 86, 'arrow', 'win,', 'prize');
      down(2, 88, 'arrow', 'staff', 'take');
      up(2, 86, 'arrow', 'staff', 'add');
      up(3, 86, 'later', 'reward', 'in cash');
      down(1, 284, 'later', 'win');
      up(1, 282, 'later', 'free bet');
      down(2, 284, 'later', 'staff', 'add');
      up(2, 282, 'later', 'staff', 'take');
      down(3, 284, 'later', 'bonus', 'given');
      up(3, 282, 'later', 'bonus', 'ended');
      p.later([cx(4), 402], [cx(4), 88]);
      label(cx(4) + 12, 244, 'start', 'target', 'met');
      label(cx(0), 444, 'middle', 'Bonus money never', 'reaches the bank');
      p.arrow([222, 532], [282, 532]);
      p.text(294, 537, 'from the start', 16, 'start');
      p.later([462, 532], [522, 532]);
      p.text(534, 537, 'later, with bonuses', 16, 'start');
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

  return files;
}
if (typeof module !== 'undefined') module.exports = drawDesign;
