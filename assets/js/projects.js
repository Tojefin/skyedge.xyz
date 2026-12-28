// Укажите url сайта, repo (владелец/репозиторий) или оба поля.
const projects = [
  {
    name: 'HalupaGuessr',
    description: 'Игра по угадыванию цены аренды реальных квартир',
    url: 'https://halupaguessr.skyedge.xyz/',
    icon: 'house'
  },
  {
    name: 'Kinofree',
    description: 'Поисковик фильмов и сериалов',
    url: 'https://kinofree.su/',
    repo: 'Tojefin/kinofree',
    icon: 'film'
  },
  {
    name: 'Gandalf Sax Online',
    description: 'Синхронная трансляция танцующего Гендальфа',
    url: 'https://gandalf.skyedge.xyz/',
    repo: 'Tojefin/GandalfSaxOnline',
    icon: 'music'
  },
  {
    name: 'New Tab Redirect',
    description: 'Расширение для замены стартовой страницы на свою',
    repo: 'Tojefin/NewTabRedirect',
    icon: 'tab'
  },
  {
    name: 'utab',
    description: 'Стартовый экран для браузера',
    repo: 'Tojefin/utab',
    icon: 'grid'
  }
];

// Пустой url показывает «Скоро».
const contacts = [
  { name: 'Discord', url: 'https://dis.skyedge.xyz' },
  { name: 'Telegram', url: 'https://t.me/+NM9JFKQKtttjY2Ni' },
  { name: 'GitHub', url: 'https://github.com/Tojefin' }
];
const support = [
  { name: 'DonationAlerts', url: 'https://www.donationalerts.com/r/tojefin' },
  { name: 'ЮMoney', url: 'https://yoomoney.ru/to/410013827652475' }
];

const icons = {
  film: 'M1 2h14v12H1z M2 3v2h2V3z M2 7v2h2V7z M2 11v2h2v-2z M12 3v2h2V3z M12 7v2h2V7z M12 11v2h2v-2z M6 5v6h1v-1h2V9h1V7H9V6H7V5z',
  house: 'M7 1h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v6H9v-5H7v5H3V9H1V7h1V6h1V5h1V4h1V3h1V2h1z',
  music: 'M5 3h4V2h5v10h-1v1h-3v-1H9v-2h1V9h2V5H9v1H7v8H6v1H3v-1H2v-2h1v-1h2z',
  tab: 'M1 2h14v12H1z M3 6v6h10V6z M3 3v1h2V3z M6 3v1h2V3z',
  grid: 'M2 2h5v5H2z M9 2h5v5H9z M2 9h5v5H2z M9 9h5v5H9z',
  default: 'M1 3h6v2h8v9H1z'
};

function render(id, items) {
  const list = document.querySelector(`#${id} ul`);
  for (const item of items) {
    const row = document.querySelector('#row').content.cloneNode(true);
    const link = row.querySelector('a');
    const copy = row.querySelector('.copy');
    copy.textContent = item.name;
    if (id === 'projects') {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 16 16');
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = `<path fill="currentColor" fill-rule="evenodd" d="${icons[item.icon] || icons.default}"/>`;
      link.prepend(icon);
      const description = document.createElement('small');
      description.textContent = item.description;
      copy.append(description);
      if (item.repo) {
        const badge = document.createElement(item.url ? 'a' : 'span');
        badge.className = 'repo';
        badge.textContent = 'GitHub';
        badge.dataset.repo = item.repo;
        const github = `https://github.com/${item.repo}`;
        if (item.url) {
          badge.href = github;
          badge.setAttribute('target', '_blank');
          badge.title = `${item.name} на GitHub`;
          link.after(badge);
        } else {
          link.href = github;
          link.lastElementChild.before(badge);
        }
      }
    }
    if (item.url) {
      link.href = item.url;
    } else if (!item.repo) {
      link.setAttribute('aria-disabled', 'true');
      const status = document.createElement('small');
      status.textContent = 'Скоро';
      link.lastElementChild.replaceWith(status);
    }
    link.setAttribute('target', '_blank');
    list.append(row);
  }
}

document.querySelector('sup').textContent = String(projects.length).padStart(2, '0');
render('projects', projects);
render('contacts', contacts);
render('support', support);

async function loadStars() {
  const badges = document.querySelectorAll('[data-repo]');
  const owners = new Set(Array.from(badges, badge => badge.dataset.repo.split('/')[0]));
  for (const owner of owners) {
    try {
      const response = await fetch(`https://api.github.com/users/${owner}/repos?per_page=100`, {
        signal: AbortSignal.timeout(10000)
      });
      if (!response.ok) continue;
      const repos = await response.json();
      for (const badge of badges) {
        const repo = repos.find(entry => entry.full_name === badge.dataset.repo);
        if (!Number.isInteger(repo?.stargazers_count)) continue;
        const stars = document.createElement('span');
        stars.textContent = `★ ${repo.stargazers_count.toLocaleString('ru-RU')}`;
        badge.append(stars);
      }
    } catch (error) {
      console.warn('Не удалось загрузить звёзды GitHub:', error.message);
    }
  }
}

loadStars();
